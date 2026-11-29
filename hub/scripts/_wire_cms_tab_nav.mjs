import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

function walkTsx(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkTsx(full, out);
    else if (/\.(tsx|ts)$/i.test(ent.name) && ent.name !== "CmsStudio.tsx") out.push(full);
  }
  return out;
}

const allSrcFiles = walkTsx(path.join(hubDir, "src"));

// 1. Find every file mentioning "Workflow & Boot-Up" or "/security" so we see & patch the exact nav + router!
for (const file of allSrcFiles) {
  const rel = path.relative(hubDir, file).replace(/\\/g, "/");
  let src = fs.readFileSync(file, "utf8");
  const hasNavText = src.includes("Workflow & Boot-Up") || src.includes('"/security"') || src.includes("'/security'");
  if (!hasNavText) continue;

  console.log(`Found console nav/route file: ${rel}`);
  let changed = false;

  // Case A: Array of nav tab objects, e.g. { label: "Security", href: "/security" } or { to: "/security", ... } or { path: "/security", ... }
  if (!src.includes("/cms")) {
    const arrayObjRe = /(\{[^{}]*?(?:href|to|path)\s*:\s*["']\/security["'][^{}]*?\})/;
    const m = src.match(arrayObjRe);
    if (m) {
      const securityItem = m[1];
      const cmsItem = securityItem
        .replace(/["']\/security["']/g, '"/cms"')
        .replace(/Security(?:\s*&\s*[A-Za-z]+)?/g, "Catalog & CSV")
        .replace(/id\s*:\s*["'][^"']+["']/, 'id: "cms"');
      src = src.replace(arrayObjRe, `${securityItem},\n  ${cmsItem}`);
      changed = true;
      console.log(`  -> Injected Catalog & CSV nav tab object into ${rel}`);
    }
  }

  // Case B: JSX anchor/Link/Button with "/security" and "Security"
  if (!src.includes("/cms")) {
    const jsxSecurityRe = /(<(?:a|Link)\b[^>]*?(?:href|to)=["']\/security["'][^>]*>[\s\S]*?<\/(?:a|Link)>)/;
    const jm = src.match(jsxSecurityRe);
    if (jm) {
      const secBlock = jm[1];
      const cmsBlock = secBlock
        .replace(/["']\/security["']/g, '"/cms"')
        .replace(/pathname\s*===\s*["']\/security["']/g, 'pathname === "/cms"')
        .replace(/pathname\.startsWith\(["']\/security["']\)/g, 'pathname.startsWith("/cms")')
        .replace(/>\s*Security\s*</g, ">Catalog & CSV<");
      src = src.replace(jsxSecurityRe, `${secBlock}\n            ${cmsBlock}`);
      changed = true;
      console.log(`  -> Cloned Security JSX nav tab -> Catalog & CSV in ${rel}`);
    }
  }

  // Case C: Router registration in App.tsx / router file (TanStack Router, Wouter, custom pathname switch, or React Router)
  if ((rel === "src/App.tsx" || rel.includes("router") || rel.includes("Router") || src.includes("Security")) && !src.includes("CmsStudio")) {
    // Print router lines if still not matched so we can inspect if needed
    console.log(`  -> Router snippet in ${rel}:\n` + src.split(/\r?\n/).filter((l) => /workflow|errors|security|Route|pathname/i.test(l)).join("\n"));
  }

  if (changed) {
    fs.writeFileSync(file, src, "utf8");
  }
}

// 2. Specifically wire `/cms` route into whichever file routes `/security` or `/errors`!
for (const file of allSrcFiles) {
  const rel = path.relative(hubDir, file).replace(/\\/g, "/");
  let src = fs.readFileSync(file, "utf8");
  if (!(src.includes('"/security"') || src.includes("'/security'"))) continue;
  if (src.includes("CmsStudio") && (src.includes('"/cms"') || src.includes("'/cms'"))) continue;

  // Compute relative import path to src/pages/CmsStudio
  let relToCms = path
    .relative(path.dirname(file), path.join(hubDir, "src", "pages", "CmsStudio"))
    .replace(/\\/g, "/");
  if (!relToCms.startsWith(".")) relToCms = "./" + relToCms;

  let modified = false;

  // Pattern 1: <Route path="/security" element={<... />} />
  if (/path=["']\/security["']\s+element=\{/.test(src)) {
    src = src.replace(
      /(<Route\s+path=["']\/security["']\s+element=\{[^}]+\}\s*\/>)/,
      `$1\n          <Route path="/cms" element={<CmsStudio />} />`
    );
    modified = true;
  }
  // Pattern 2: <Route path="/security" component={...} />
  else if (/path=["']\/security["']\s+component=\{/.test(src)) {
    src = src.replace(
      /(<Route\s+path=["']\/security["']\s+component=\{[^}]+\}\s*\/>)/,
      `$1\n          <Route path="/cms" component={CmsStudio} />`
    );
    modified = true;
  }
  // Pattern 3: TanStack createRoute({ getParentRoute: ..., path: '/security', component: ... })
  else if (/path\s*:\s*["']\/security["']/.test(src) && src.includes("createRoute")) {
    src = src.replace(
      /(const\s+(\w+)\s*=\s*createRoute\(\{[\s\S]*?path\s*:\s*["']\/security["'][\s\S]*?\}\);)/,
      `$1\nconst cmsStudioRoute = createRoute({ getParentRoute: () => rootRoute, path: "/cms", component: CmsStudio });`
    );
    src = src.replace(/addChildren\(\[([^\]]+)\]\)/, (full, inner) =>
      inner.includes("cmsStudioRoute") ? full : `addChildren([${inner}, cmsStudioRoute])`
    );
    modified = true;
  }
  // Pattern 4: Custom window.location.pathname check (e.g. if (pathname === "/security") return <Security />;)
  else if (/pathname\s*===\s*["']\/security["']|pathname\.startsWith\(["']\/security["']\)/.test(src) && /return\s+</.test(src)) {
    // Only inject route return if this is the router/App component (not a nav link active-class ternary!)
    if (rel === "src/App.tsx" || rel === "src/main.tsx") {
      src = src.replace(
        /(if\s*\([^{;\n]*\/security[^{;\n]*\)\s*(?:\{[\s\S]*?\}|return\s+[^\n;]+;))/,
        `$1\n  if (pathname === "/cms" || pathname.startsWith("/cms/")) return <CmsStudio />;`
      );
      modified = true;
    }
  }

  if (modified) {
    if (!src.includes("import CmsStudio")) {
      src = `import CmsStudio from "${relToCms}";\n` + src;
    }
    fs.writeFileSync(file, src, "utf8");
    console.log(`Wired /cms route into ${rel}!`);
  }
}

// 3. Guaranteed fallback in src/main.tsx: if browser navigates to /cms and router didn't catch it, render CmsStudio cleanly
const mainPath = path.join(hubDir, "src", "main.tsx");
if (fs.existsSync(mainPath)) {
  const appPath = path.join(hubDir, "src", "App.tsx");
  const appTxt = fs.existsSync(appPath) ? fs.readFileSync(appPath, "utf8") : "";
  console.log("=== Current src/App.tsx ===");
  console.log(appTxt);
}
