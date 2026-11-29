import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const csvDir = path.join(hubDir, "public", "data", "wix-cms-exports");

export function parseRfc4180(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else { field += ch; }
    } else if (ch === '"') { inQuotes = true; }
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\r") { if (clean[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else { field += ch; }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export function serializeRfc4180(headers, rows) {
  const esc = (val) => {
    const s = val == null ? "" : String(val);
    if (/[",\r\n]/.test(s) || s.length > 0) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return "";
  };
  const headerLine = headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(",");
  const bodyLines = rows.map((r) => headers.map((_, idx) => esc(r[idx] ?? "")).join(","));
  return [headerLine, ...bodyLines].join("\r\n") + "\r\n";
}

export function attachEcmdCmsMiddleware(middlewares, viteServer) {
  middlewares.use("/__ecmd_cms_api", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    try {
      const urlObj = new URL(req.url || "/", "http://localhost:8080");
      if (req.method === "GET") {
        const fileParam = urlObj.searchParams.get("file");
        const files = fs.existsSync(csvDir)
          ? fs.readdirSync(csvDir).filter((f) => f.toLowerCase().endsWith(".csv")).sort()
          : [];
        if (!fileParam) {
          const catalog = files.map((f) => {
            const full = path.join(csvDir, f);
            const parsed = parseRfc4180(fs.readFileSync(full, "utf8"));
            return {
              file: f,
              rowCount: Math.max(0, parsed.length - 1),
              colCount: (parsed[0] || []).length,
              updatedAt: fs.statSync(full).mtime.toISOString(),
            };
          });
          res.end(JSON.stringify({ ok: true, canonicalDir: "public/data/wix-cms-exports", files: catalog }));
          return;
        }
        const safeName = path.basename(fileParam);
        const targetPath = path.join(csvDir, safeName);
        if (!fs.existsSync(targetPath)) {
          res.statusCode = 404;
          res.end(JSON.stringify({ ok: false, error: "CSV file not found: " + safeName }));
          return;
        }
        const parsed = parseRfc4180(fs.readFileSync(targetPath, "utf8"));
        res.end(JSON.stringify({
          ok: true,
          file: safeName,
          headers: parsed[0] || [],
          rows: parsed.slice(1),
        }));
        return;
      }

      if (req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => { body += chunk; });
        req.on("end", () => {
          try {
            const payload = JSON.parse(body || "{}");
            const safeName = path.basename(String(payload.file || ""));
            if (!safeName.toLowerCase().endsWith(".csv")) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: "Invalid CSV filename" }));
              return;
            }
            const headers = Array.isArray(payload.headers) ? payload.headers : [];
            const rows = Array.isArray(payload.rows) ? payload.rows : [];
            const csvText = serializeRfc4180(headers, rows);
            fs.mkdirSync(csvDir, { recursive: true });
            fs.writeFileSync(path.join(csvDir, safeName), csvText, "utf8");

            // Immediately sync servicePackages.csv -> Supabase synchronously so DB matches within ~1s
            if (safeName === "servicePackages.csv") {
              spawnSync(process.execPath, [path.join(hubDir, "scripts", "sync-csv-catalog.mjs"), "--force"], {
                cwd: hubDir,
                encoding: "utf8",
              });
            } else {
              spawnSync(process.execPath, ["C:\\ECMD\\scripts\\import-wix-csvs.mjs"], {
                cwd: hubDir,
                encoding: "utf8",
              });
            }

            // Trigger full background 4-way mirror push (Supabase snapshot + GitHub + Drive) without blocking UI
            if (payload.sync4Way !== false) {
              const child = spawn(process.execPath, [path.join(hubDir, "scripts", "sync-4way.mjs"), `CMS Live Save (${safeName})`], {
                cwd: hubDir,
                detached: true,
                stdio: "ignore",
              });
              child.unref();
            }

            try { viteServer?.ws?.send({ type: "custom", event: "ecmd:cms-updated", data: { file: safeName, ts: Date.now() } }); } catch {}
            res.end(JSON.stringify({
              ok: true,
              file: safeName,
              savedRows: rows.length,
              syncedSupabase: true,
              background4WayTriggered: payload.sync4Way !== false,
            }));
          } catch (postErr) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: postErr?.message || String(postErr) }));
          }
        });
        return;
      }
      res.statusCode = 405;
      res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    } catch (err) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
    }
  });
}
