import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Check vite.config.ts to add /__ecmd_canvas_blueprint POST endpoint (writes public/canvas-blueprint.json + scripts/_latest_canvas_blueprint.json)
const vitePath = path.join(hub, "vite.config.ts");
let viteCode = fs.readFileSync(vitePath, "utf8");

if (!viteCode.includes("/__ecmd_canvas_blueprint")) {
  // Find configureServer(server) { in vite.config.ts
  const hookTarget = /configureServer\s*\(\s*server\s*\)\s*\{/;
  const middlewareSnippet = `configureServer(server) {
        server.middlewares.use("/__ecmd_canvas_blueprint", (req, res) => {
          res.setHeader("Access-Control-Allow-Origin", "*");
          res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
          res.setHeader("Access-Control-Allow-Headers", "Content-Type");
          if (req.method === "OPTIONS") {
            res.statusCode = 204;
            res.end();
            return;
          }
          if (req.method === "GET") {
            const p = path.resolve(__dirname, "public/canvas-blueprint.json");
            res.setHeader("Content-Type", "application/json");
            res.end(fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "{}");
            return;
          }
          let body = "";
          req.on("data", (chunk) => { body += chunk; });
          req.on("end", () => {
            try {
              const parsed = JSON.parse(body || "{}");
              const pretty = JSON.stringify(parsed, null, 2);
              fs.writeFileSync(path.resolve(__dirname, "public/canvas-blueprint.json"), pretty, "utf8");
              fs.writeFileSync(path.resolve(__dirname, "scripts/_latest_canvas_blueprint.json"), pretty, "utf8");
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ ok: true, savedAt: new Date().toISOString() }));
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: String(e) }));
            }
          });
        });`;
  if (hookTarget.test(viteCode)) {
    viteCode = viteCode.replace(hookTarget, middlewareSnippet);
    fs.writeFileSync(vitePath, viteCode, "utf8");
    console.log("Added /__ecmd_canvas_blueprint receiver to vite.config.ts");
  } else {
    console.log("Note: configureServer pattern in vite.config.ts differed; printing vite.config.ts:");
    console.log(viteCode);
  }
}

// 2. Create src/lib/ecmdCanvasBlueprintCapture.ts
//    Captures exact DOM tree, attributes, positions, and computed CSS of Auth Modal (or any clicked/targeted component)
//    when Alt+Shift+B is pressed or window.__ecmdCaptureBlueprint(selector) is triggered!
const captureLines = [
  'export interface BlueprintNode {',
  '  tag: string;',
  '  id?: string;',
  '  className?: string;',
  '  plasmicName?: string;',
  '  text?: string;',
  '  attrs?: Record<string, string>;',
  '  rect: { width: number; height: number; x: number; y: number };',
  '  styles: Record<string, string>;',
  '  children: BlueprintNode[];',
  '}',
  '',
  'const STYLE_KEYS = [',
  '  "display", "flexDirection", "alignItems", "justifyContent", "gap", "rowGap", "columnGap",',
  '  "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight",',
  '  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",',
  '  "marginTop", "marginRight", "marginBottom", "marginLeft",',
  '  "backgroundColor", "backgroundImage", "color", "fontSize", "fontWeight", "fontFamily",',
  '  "lineHeight", "letterSpacing", "textAlign",',
  '  "borderTopWidth", "borderTopStyle", "borderTopColor", "borderRadius",',
  '  "boxShadow", "opacity", "position", "top", "right", "bottom", "left", "zIndex"',
  '] as const;',
  '',
  'export function serializeDomSubtree(el: Element, depth = 0): BlueprintNode {',
  '  const htmlEl = el as HTMLElement;',
  '  const cs = window.getComputedStyle(htmlEl);',
  '  const r = htmlEl.getBoundingClientRect();',
  '  const styles: Record<string, string> = {};',
  '  for (const k of STYLE_KEYS) {',
  '    const v = (cs as any)[k];',
  '    if (v && v !== "none" && v !== "normal" && v !== "0px" && v !== "auto" && v !== "rgba(0, 0, 0, 0)") {',
  '      styles[k] = String(v);',
  '    }',
  '  }',
  '  const attrs: Record<string, string> = {};',
  '  for (const a of Array.from(el.attributes)) {',
  '    if (a.name === "class" || a.name === "style" || a.name === "id") continue;',
  '    if (a.name.startsWith("data-") || ["type", "placeholder", "src", "alt", "role", "aria-label"].includes(a.name)) {',
  '      attrs[a.name] = a.value;',
  '    }',
  '  }',
  '  const directText = el.children.length === 0 ? (el.textContent || "").trim() : undefined;',
  '  return {',
  '    tag: el.tagName.toLowerCase(),',
  '    ...(htmlEl.id ? { id: htmlEl.id } : {}),',
  '    ...(typeof htmlEl.className === "string" && htmlEl.className.trim() ? { className: htmlEl.className.trim() } : {}),',
  '    ...(el.getAttribute("data-plasmic-name") ? { plasmicName: el.getAttribute("data-plasmic-name") || undefined } : {}),',
  '    ...(directText ? { text: directText } : {}),',
  '    ...(Object.keys(attrs).length > 0 ? { attrs } : {}),',
  '    rect: {',
  '      width: Math.round(r.width * 100) / 100,',
  '      height: Math.round(r.height * 100) / 100,',
  '      x: Math.round(r.x * 100) / 100,',
  '      y: Math.round(r.y * 100) / 100,',
  '    },',
  '    styles,',
  '    children: depth < 12 ? Array.from(el.children).map((c) => serializeDomSubtree(c, depth + 1)) : [],',
  '  };',
  '}',
  '',
  'export async function captureCanvasBlueprints(targetHint?: Element | null): Promise<any> {',
  '  if (typeof document === "undefined") return null;',
  '  const authTargets = Array.from(',
  '    document.querySelectorAll(',
  '      \'[data-plasmic-name*="Auth" i], [class*="AuthModel" i], .ecmd-auth-modal-root, #ecmd-auth-trigger-row, #ecmd-auth-inputs-stack, [id^="ecmd-auth-"]\'',
  '    )',
  '  );',
  '  // Deduplicate to top-most roots so we get the full wrapper + interior',
  '  const topRoots = authTargets.filter(',
  '    (node) => !authTargets.some((other) => other !== node && other.contains(node))',
  '  );',
  '  const payload = {',
  '    capturedAt: new Date().toISOString(),',
  '    url: window.location.href,',
  '    viewport: { width: window.innerWidth, height: window.innerHeight },',
  '    focusedTarget: targetHint ? serializeDomSubtree(targetHint) : null,',
  '    authRoots: topRoots.map((r) => serializeDomSubtree(r)),',
  '  };',
  '  try {',
  '    await fetch("http://localhost:8080/__ecmd_canvas_blueprint", {',
  '      method: "POST",',
  '      headers: { "Content-Type": "application/json" },',
  '      body: JSON.stringify(payload),',
  '    });',
  '  } catch {',
  '    // fallback relative fetch if already on localhost:8080',
  '    try {',
  '      await fetch("/__ecmd_canvas_blueprint", {',
  '        method: "POST",',
  '        headers: { "Content-Type": "application/json" },',
  '        body: JSON.stringify(payload),',
  '      });',
  '    } catch {',
  '      // ignore',
  '    }',
  '  }',
  '  return payload;',
  '}',
  ''
];

fs.writeFileSync(path.join(hub, "src", "lib", "ecmdCanvasBlueprintCapture.ts"), captureLines.join("\n"), "utf8");
console.log("Created src/lib/ecmdCanvasBlueprintCapture.ts");

// 3. Wire auto-capture + Alt+Shift+B shortcut into EcmdDeviceGlobalContext.tsx so whenever Auth Model renders or opens in Studio,
//    its exact DOM + CSS blueprint automatically streams to scripts/_latest_canvas_blueprint.json!
const ctxPath = path.join(hub, "src", "components", "EcmdDeviceGlobalContext.tsx");
let ctx = fs.readFileSync(ctxPath, "utf8");
if (!ctx.includes("captureCanvasBlueprints")) {
  ctx = ctx.replace(
    'import { useEcmdPackagesEngineDom } from "../lib/ecmdPackagesEngineDom";',
    'import { useEcmdPackagesEngineDom } from "../lib/ecmdPackagesEngineDom";\nimport { captureCanvasBlueprints } from "../lib/ecmdCanvasBlueprintCapture";'
  );
  const autoHook = `
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as any).__ecmdCaptureBlueprint = captureCanvasBlueprints;
    // Auto-snapshot desktop frame (width >= 1100) after mount & whenever Auth modal opens
    const runSnap = () => {
      if (window.innerWidth >= 1100) {
        captureCanvasBlueprints(null).catch(() => {});
      }
    };
    const t = window.setTimeout(runSnap, 1800);
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "b") {
        captureCanvasBlueprints(document.activeElement).catch(() => {});
      }
    };
    const onClick = () => {
      if (window.innerWidth >= 1100) {
        window.setTimeout(runSnap, 350);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);
`;
  ctx = ctx.replace("  const modal = pkgEngine.whatsIncludedModal;", `${autoHook}\n  const modal = pkgEngine.whatsIncludedModal;`);
  fs.writeFileSync(ctxPath, ctx, "utf8");
  console.log("Wired live Canvas Blueprint auto-sync into EcmdDeviceGlobalContext.tsx");
}

console.log("Running npx tsc --noEmit...");
execSync("npx tsc --noEmit", { cwd: hub, stdio: "inherit" });
console.log("TSC clean (0 errors)! Syncing AI mirror...");
execSync("node C:\\ECMD\\scripts\\sync-ai-mirror.mjs --push", { cwd: hub, stdio: "inherit" });
console.log("ALL DONE!");
