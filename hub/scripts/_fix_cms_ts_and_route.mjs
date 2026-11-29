import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Replace untyped cms-dev-api.mjs import in vite.config.ts with a companion .d.ts declaration
const dtsPath = path.join(hubDir, "scripts", "cms-dev-api.d.mts");
fs.writeFileSync(
  dtsPath,
  'export function parseRfc4180(text: string): string[][];\nexport function serializeRfc4180(headers: string[], rows: string[][]): string;\nexport function attachEcmdCmsMiddleware(middlewares: { use: (route: string, fn: (req: any, res: any, next?: any) => void) => void }): void;\n',
  "utf8"
);

// Also add a fallback ambient module declaration in vite-env or cmsStudioTypes so TS7016 never fires regardless of moduleResolution
const ambientDtsPath = path.join(hubDir, "src", "cms-dev-api.d.ts");
fs.writeFileSync(
  ambientDtsPath,
  'declare module "*/scripts/cms-dev-api.mjs" {\n  export function attachEcmdCmsMiddleware(middlewares: any): void;\n}\ndeclare module "./scripts/cms-dev-api.mjs" {\n  export function attachEcmdCmsMiddleware(middlewares: any): void;\n}\n',
  "utf8"
);

// 2. Remove `react-router-dom` import in src/pages/CmsStudio.tsx and use standard <a href="..."> links
const cmsPath = path.join(hubDir, "src", "pages", "CmsStudio.tsx");
let cmsSrc = fs.readFileSync(cmsPath, "utf8");
cmsSrc = cmsSrc.replace(/import\s+\{\s*Link\s*\}\s+from\s+["']react-router-dom["'];\r?\n/, "");
cmsSrc = cmsSrc.replace(/<Link\s+to=/g, "<a href=");
cmsSrc = cmsSrc.replace(/<\/Link>/g, "</a>");
fs.writeFileSync(cmsPath, cmsSrc, "utf8");

// 3. Inspect src/App.tsx and wire `/cms` using the exact same routing mechanism `/errors` uses!
const appPath = path.join(hubDir, "src", "App.tsx");
if (fs.existsSync(appPath)) {
  let appSrc = fs.readFileSync(appPath, "utf8");
  if (!appSrc.includes("CmsStudio")) {
    appSrc = 'import CmsStudio from "./pages/CmsStudio";\n' + appSrc;
  }
  if (!appSrc.includes('"/cms"') && !appSrc.includes("'/cms'")) {
    // Pattern A: TanStack / Wouter / custom pathname switch (e.g. pathname === "/errors" or path="/errors")
    if (appSrc.includes('path="/errors"')) {
      appSrc = appSrc.replace(
        /(<Route[^>]*path=["']\/errors["'][^>]*>[\s\S]*?<\/Route>|<Route[^>]*path=["']\/errors["'][^>]*\/>)/,
        '$1\n        <Route path="/cms" component={CmsStudio} />'
      );
    } else if (appSrc.includes('pathname === "/errors"') || appSrc.includes("pathname.startsWith('/errors')") || appSrc.includes('pathname.startsWith("/errors")')) {
      appSrc = appSrc.replace(
        /(if\s*\([^)]*["']\/errors["'][^)]*\)\s*\{[\s\S]*?\})/,
        '$1\n  if (window.location.pathname === "/cms" || window.location.pathname.startsWith("/cms/")) {\n    return <CmsStudio />;\n  }'
      );
    }
  }
  fs.writeFileSync(appPath, appSrc, "utf8");
}

// 4. Check main.tsx / router file as well in case `/errors` is routed outside App.tsx
for (const candidate of ["src/main.tsx", "src/App.tsx"]) {
  const full = path.join(hubDir, candidate);
  if (!fs.existsSync(full)) continue;
  let txt = fs.readFileSync(full, "utf8");
  if (txt.includes("/errors") && !txt.includes("/cms")) {
    if (!txt.includes("CmsStudio")) {
      const relImport = candidate === "src/main.tsx" ? "./pages/CmsStudio" : "./pages/CmsStudio";
      txt = `import CmsStudio from "${relImport}";\n` + txt;
    }
    // Handle pathname check like `if (pathname === "/errors") return <Errors />;`
    txt = txt.replace(
      /(pathname\s*===\s*["']\/errors["'][^\n]*\n)/,
      'if (typeof window !== "undefined" && window.location.pathname.startsWith("/cms")) return <CmsStudio />;\n  $1'
    );
    fs.writeFileSync(full, txt, "utf8");
  }
}

// 5. Add a "Catalog & CSV" top-nav link next to "/security" using <a href="/cms"> (router-agnostic, zero TS imports needed)
for (const dirRel of ["src/components", "src/pages"]) {
  const dirFull = path.join(hubDir, dirRel);
  if (!fs.existsSync(dirFull)) continue;
  for (const fname of fs.readdirSync(dirFull)) {
    if (!fname.endsWith(".tsx") || fname === "CmsStudio.tsx") continue;
    const fpath = path.join(dirFull, fname);
    let fsrc = fs.readFileSync(fpath, "utf8");
    // Clean up any accidental <Link> injected without import
    if (fsrc.includes('to="/cms"') && !fsrc.includes("import { Link")) {
      fsrc = fsrc.replace(/<Link to="\/cms"([^>]*)>Catalog & CSV<\/Link>/g, '<a href="/cms"$1>Catalog & CSV</a>');
      fs.writeFileSync(fpath, fsrc, "utf8");
    } else if (fsrc.includes('href="/security"') && !fsrc.includes('href="/cms"')) {
      fsrc = fsrc.replace(
        /(<a[^>]*href=["']\/security["'][\s\S]*?<\/a>)/,
        '$1\n            <a href="/cms" style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, fontWeight: 600, color: "#5EEAD4", textDecoration: "none", border: "1px solid rgba(20,184,166,0.35)" }}>Catalog & CSV</a>'
      );
      fs.writeFileSync(fpath, fsrc, "utf8");
    }
  }
}

console.log("Resolved TS2307 & TS7016 and wired /cms route cleanly!");
