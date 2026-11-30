import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Create src/components/EcmdArchitectureIndexPanel.tsx
//    Renders live domain cards + filter + <pre id="ecmd-architecture-index-json"> for 0ms Chrome Gemini reading!
const panelPath = path.join(srcDir, "components", "EcmdArchitectureIndexPanel.tsx");
const panelCode = `import React, { useEffect, useMemo, useState } from "react";

interface HubFileEntry {
  path: string;
  lines: number;
  exports?: string[];
  tables?: string[];
  domIds?: string[];
}

interface DomainBrainEntry {
  title: string;
  hubFiles: HubFileEntry[];
  wixLegacyFiles: string[];
  supabaseTables: string[];
}

interface ArchitectureIndexData {
  schemaVersion: string;
  generatedAt: string;
  scoutUsageHint: string;
  summary: {
    totalHubFiles: number;
    registeredPlasmicComponents: number;
    mappedSupabaseTables: number;
    keyScriptsCount: number;
  };
  routes: Array<{ route: string; component: string }>;
  plasmicComponents: Array<{ symbol: string; name: string; displayName: string; importPath: string }>;
  keyScripts: string[];
  domains: Record<string, DomainBrainEntry>;
}

export function EcmdArchitectureIndexPanel() {
  const [data, setData] = useState<ArchitectureIndexData | null>(null);
  const [activeDomain, setActiveDomain] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [showRawJson, setShowRawJson] = useState<boolean>(false);

  const loadIndex = async () => {
    try {
      const res = await fetch("/architecture-index.json?t=" + Date.now());
      if (res.ok) {
        const json = (await res.json()) as ArchitectureIndexData;
        setData(json);
      }
    } catch {}
  };

  useEffect(() => {
    void loadIndex();
  }, []);

  const rawJsonString = useMemo(() => (data ? JSON.stringify(data, null, 2) : "{}"), [data]);

  const filteredDomains = useMemo(() => {
    if (!data?.domains) return [];
    const q = query.trim().toLowerCase();
    return Object.entries(data.domains)
      .filter(([key]) => activeDomain === "all" || key === activeDomain)
      .map(([key, dom]) => {
        if (!q) return { key, ...dom };
        const hubFiles = dom.hubFiles.filter(
          (f) =>
            f.path.toLowerCase().includes(q) ||
            (f.exports || []).some((e) => e.toLowerCase().includes(q)) ||
            (f.tables || []).some((t) => t.toLowerCase().includes(q)) ||
            (f.domIds || []).some((d) => d.toLowerCase().includes(q))
        );
        const wixLegacyFiles = dom.wixLegacyFiles.filter((w) => w.toLowerCase().includes(q));
        const supabaseTables = dom.supabaseTables.filter((t) => t.toLowerCase().includes(q));
        return { key, title: dom.title, hubFiles, wixLegacyFiles, supabaseTables };
      })
      .filter((d) => d.hubFiles.length > 0 || d.wixLegacyFiles.length > 0 || d.supabaseTables.length > 0);
  }, [data, activeDomain, query]);

  const copyJson = () => {
    navigator.clipboard?.writeText(rawJsonString);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <section
      id="ecmd-architecture-index-section"
      data-ecmd-arch-index="live-0ms"
      style={{
        margin: "20px auto",
        maxWidth: "1180px",
        padding: "16px 20px",
        borderRadius: "12px",
        border: "1px solid rgba(56, 189, 248, 0.35)",
        background: "rgba(15, 23, 42, 0.90)",
        color: "#F8FAFC",
        fontFamily: "Inter, system-ui, sans-serif",
        boxShadow: "0 14px 34px rgba(2, 6, 23, 0.45)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "10.5px", fontWeight: 800, padding: "2px 8px", borderRadius: "999px", background: "rgba(56, 189, 248, 0.18)", color: "#7DD3FC", letterSpacing: "0.04em" }}>
            0ms MASTER BRAIN INDEX
          </span>
          <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#F8FAFC" }}>
            Domain &amp; Engine Architecture Map (Zero Permission-Denied Roadblocks)
          </h3>
          {data && (
            <span style={{ fontSize: "11px", color: "#94A3B8" }}>
              {data.summary.totalHubFiles} Hub files · {data.summary.registeredPlasmicComponents} Plasmic components · {data.summary.mappedSupabaseTables} DB tables
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => void loadIndex()}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid #334155",
              background: "#1E293B",
              color: "#CBD5E1",
              fontSize: "11.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ↻ Refresh Index
          </button>
          <button
            type="button"
            onClick={() => setShowRawJson((v) => !v)}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid #334155",
              background: showRawJson ? "rgba(56, 189, 248, 0.18)" : "#1E293B",
              color: "#7DD3FC",
              fontSize: "11.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {showRawJson ? "Hide Full JSON" : "View Full JSON"}
          </button>
          <button
            type="button"
            onClick={copyJson}
            style={{
              padding: "5px 11px",
              borderRadius: "6px",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              background: copiedJson ? "rgba(16, 185, 129, 0.25)" : "rgba(14, 165, 233, 0.18)",
              color: "#7DD3FC",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {copiedJson ? "✓ Copied Architecture JSON" : "📋 Copy Architecture JSON"}
          </button>
        </div>
      </div>

      {/* Search + Brain Filter Pills */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter files, components, functions, #elementIds, or ecmd_* tables (e.g. calendar, checkout, payroll, steel)..."
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "7px 11px",
            borderRadius: "7px",
            border: "1px solid #334155",
            background: "#020617",
            color: "#F8FAFC",
            fontSize: "12px",
            outline: "none",
          }}
        />
        {data?.domains && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
            <button
              type="button"
              onClick={() => setActiveDomain("all")}
              style={{
                padding: "3px 9px",
                borderRadius: "999px",
                border: activeDomain === "all" ? "1px solid #38BDF8" : "1px solid #334155",
                background: activeDomain === "all" ? "rgba(56, 189, 248, 0.18)" : "#0F172A",
                color: activeDomain === "all" ? "#7DD3FC" : "#94A3B8",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              All Brains ({Object.keys(data.domains).length})
            </button>
            {Object.entries(data.domains).map(([k, d]) => {
              const isAct = activeDomain === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveDomain(k)}
                  style={{
                    padding: "3px 9px",
                    borderRadius: "999px",
                    border: isAct ? "1px solid #38BDF8" : "1px solid #334155",
                    background: isAct ? "rgba(56, 189, 248, 0.18)" : "#0F172A",
                    color: isAct ? "#7DD3FC" : "#CBD5E1",
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {k} ({d.hubFiles.length})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Domain Brain Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "10px" }}>
        {filteredDomains.map((dom) => (
          <div
            key={dom.key}
            style={{
              padding: "10px 12px",
              borderRadius: "9px",
              border: "1px solid #1E293B",
              background: "#020617",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
              <span style={{ fontSize: "11.5px", fontWeight: 800, color: "#5EEAD4" }}>{dom.title}</span>
              <code style={{ fontSize: "10px", color: "#64748B" }}>{dom.key}</code>
            </div>
            <div style={{ fontSize: "11px", color: "#CBD5E1", display: "flex", flexDirection: "column", gap: "3px", maxHeight: "155px", overflowY: "auto" }}>
              {dom.hubFiles.map((f) => (
                <div key={f.path} style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "10.5px", lineHeight: 1.35 }}>
                  <span style={{ color: "#E2E8F0" }}>{f.path}</span>{" "}
                  <span style={{ color: "#64748B" }}>({f.lines}L)</span>
                  {f.exports && f.exports.length > 0 && (
                    <span style={{ color: "#38BDF8" }}> [{f.exports.slice(0, 3).join(", ")}]</span>
                  )}
                </div>
              ))}
            </div>
            {dom.supabaseTables.length > 0 && (
              <div style={{ fontSize: "10px", color: "#94A3B8", borderTop: "1px dashed #1E293B", paddingTop: "4px" }}>
                <b style={{ color: "#7DD3FC" }}>DB Tables:</b> {dom.supabaseTables.join(", ")}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Always-present DOM <pre id="ecmd-architecture-index-json"> so Chrome Gemini reads the full map in 0ms! */}
      <pre
        id="ecmd-architecture-index-json"
        style={{
          marginTop: showRawJson ? "12px" : "0px",
          maxHeight: showRawJson ? "420px" : "1px",
          opacity: showRawJson ? 1 : 0.01,
          overflow: showRawJson ? "auto" : "hidden",
          padding: showRawJson ? "12px" : "0px",
          borderRadius: "8px",
          background: "#020617",
          border: showRawJson ? "1px solid #1E293B" : "none",
          color: "#CBD5E1",
          fontSize: "11px",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          whiteSpace: "pre-wrap",
        }}
      >
        {rawJsonString}
      </pre>
    </section>
  );
}

export default EcmdArchitectureIndexPanel;
`;
fs.writeFileSync(panelPath, panelCode, "utf8");
console.log("Step 1: Created src/components/EcmdArchitectureIndexPanel.tsx");

// 2. Wire node scripts/generate-architecture-index.mjs into scripts/run-ps-logged.ps1 so it stays fresh automatically!
const runPsPath = path.join(hubRoot, "scripts", "run-ps-logged.ps1");
if (fs.existsSync(runPsPath)) {
  let rps = fs.readFileSync(runPsPath, "utf8").replace(/\r\n/g, "\n");
  if (!rps.includes("generate-architecture-index.mjs")) {
    const tscAnchor = "npx tsc --noEmit";
    if (rps.includes(tscAnchor)) {
      rps = rps.replace(
        tscAnchor,
        `node scripts/generate-architecture-index.mjs | Out-Host\n  ${tscAnchor}`
      );
      fs.writeFileSync(runPsPath, rps, "utf8");
      console.log("Step 2: Hooked generate-architecture-index.mjs into scripts/run-ps-logged.ps1");
    }
  }
}

// 3. Mount <EcmdArchitectureIndexPanel /> on BOTH /workflow and /errors pages!
function walkTsx(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsx(full, acc);
    else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}
const allTsx = walkTsx(srcDir);

function findRoutePageFile(routePath, fallbackRegex) {
  const appPath = path.join(srcDir, "App.tsx");
  if (fs.existsSync(appPath)) {
    const appSrc = fs.readFileSync(appPath, "utf8");
    const rx = new RegExp(`path=["']${routePath}["'][^>]*element=\\{<([A-Za-z0-9_]+)`);
    const m = appSrc.match(rx);
    if (m && m[1]) {
      const imp = appSrc.match(new RegExp(`import\\s+[^;]*${m[1]}[^;]*from\\s+["']([^"']+)["']`));
      if (imp && imp[1]) {
        const rel = imp[1].replace(/^\.\//, "");
        for (const ext of ["", ".tsx", ".ts", "/index.tsx"]) {
          const cand = path.join(srcDir, rel + ext);
          if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
        }
      }
    }
  }
  return allTsx.find((f) => fallbackRegex.test(path.basename(f))) || null;
}

const workflowPage = findRoutePageFile("/workflow", /workflow/i);
const errorsPage = findRoutePageFile("/errors", /error/i);

for (const pageFile of [workflowPage, errorsPage]) {
  if (!pageFile || !fs.existsSync(pageFile)) continue;
  let src = fs.readFileSync(pageFile, "utf8").replace(/\r\n/g, "\n");
  if (!src.includes("EcmdArchitectureIndexPanel")) {
    let relImp = path
      .relative(path.dirname(pageFile), path.join(srcDir, "components", "EcmdArchitectureIndexPanel"))
      .replace(/\\/g, "/");
    if (!relImp.startsWith(".")) relImp = "./" + relImp;
    src = `import { EcmdArchitectureIndexPanel } from "${relImp}";\n` + src;

    // Mount right before closing </main> or last </div>
    const closeMainIdx = src.lastIndexOf("</main>");
    if (closeMainIdx !== -1) {
      src = src.slice(0, closeMainIdx) + "      <EcmdArchitectureIndexPanel />\n    " + src.slice(closeMainIdx);
    } else {
      const firstOpen = src.match(/<(main|div)\b[^>]*>/);
      if (firstOpen && firstOpen.index !== undefined) {
        const pos = firstOpen.index + firstOpen[0].length;
        src = src.slice(0, pos) + "\n      <EcmdArchitectureIndexPanel />" + src.slice(pos);
      }
    }
    fs.writeFileSync(pageFile, src, "utf8");
    console.log("Step 3: Mounted EcmdArchitectureIndexPanel in", path.relative(hubRoot, pageFile));
  }
}

// 4. Follow the 4-Target Boot Prompt Sync Rule: update src/lib/ecmdBootPrompt.ts, AGENTS.md, and GEMINI.md (< 6 KB)
const bootPromptPath = path.join(srcDir, "lib", "ecmdBootPrompt.ts");
if (fs.existsSync(bootPromptPath)) {
  let bp = fs.readFileSync(bootPromptPath, "utf8").replace(/\r\n/g, "\n");
  if (!bp.includes("ecmd-architecture-index-json")) {
    bp = bp.replace(
      "- 0ms Live Supabase Visuals:",
      "- 0ms Master Architecture & Brain Index: On /workflow and /errors, read <pre id=\"ecmd-architecture-index-json\"> automatically (0ms, zero GitHub PERMISSION_DENIED blocks) to see every Hub file, Wix legacy file, Plasmic component, #elementId, and Supabase table grouped by domain brain (calendar-booking, checkout-payments, payroll-contractors, packages-catalog, theme-materials, auth-crm, navigation-layout). To read full file or table contents, instruct Window 1 Scout to run: pwsh -File .\\scripts\\ps-scout.ps1 -Files \"<path>\" or -SupabaseTable \"<table>\".\n- 0ms Live Supabase Visuals:"
    );
    fs.writeFileSync(bootPromptPath, bp, "utf8");
    console.log("Step 4a: Updated src/lib/ecmdBootPrompt.ts with #ecmd-architecture-index-json rule");
  }
}

for (const docName of ["AGENTS.md", "GEMINI.md"]) {
  const docPath = path.join(hubRoot, docName);
  if (fs.existsSync(docPath)) {
    let docTxt = fs.readFileSync(docPath, "utf8").replace(/\r\n/g, "\n");
    if (!docTxt.includes("ecmd-architecture-index-json")) {
      const note = `\n## 0ms Architecture Index & 2-Window Scout\n- Read \`#ecmd-architecture-index-json\` on \`/workflow\` or \`/errors\` in 0ms to map every domain brain, component, and DB table without GitHub raw fetch blocks.\n- Use \`pwsh -File .\\scripts\\ps-scout.ps1 -Files "<path>"\` or \`-SupabaseTable "<table>"\` in Window 1 to stream exact file/table contents to \`/errors\` (\`/powershell-results.json\`) without triggering 4-Way Sync.\n`;
      if (docName === "GEMINI.md" && Buffer.byteLength(docTxt + note, "utf8") >= 5950) {
        console.log("Skipped GEMINI.md append to preserve < 6 KB cap");
      } else {
        fs.writeFileSync(docPath, docTxt.trimEnd() + "\n" + note, "utf8");
        console.log(`Step 4b: Synced ${docName}`);
      }
    }
  }
}
