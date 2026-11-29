import fs from "node:fs";
import path from "node:path";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Add PowerShell 7.6 LTS MSI (pwsh) environment note to Workflow & Boot-Up (src/pages/Workflow.tsx)
const wfPath = path.join(hub, "src", "pages", "Workflow.tsx");
if (fs.existsSync(wfPath)) {
  let wf = fs.readFileSync(wfPath, "utf8");
  const marker = "pwsh (PowerShell 7.6 LTS MSI)";
  if (!wf.includes(marker)) {
    const noteBanner = `
        {/* PowerShell 7.6 LTS MSI Boot-Up Rule */}
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
          <strong className="text-emerald-400">Shell Environment (Active):</strong> Unrestricted{" "}
          <code className="text-white">pwsh (PowerShell 7.6 LTS MSI)</code> at{" "}
          <code className="text-emerald-300">C:\\Program Files\\PowerShell\\7\\pwsh.exe</code>. Future AI
          sessions MUST emit <code className="text-white">pwsh</code> commands (supports{" "}
          <code className="text-white">&amp;&amp;</code>, <code className="text-white">||</code>,{" "}
          <code className="text-white">??</code>, and UTF-8 defaults) instead of legacy PowerShell 5.1.
        </div>`;
    // Inject right after the header's opening max-w-5xl container or first </p>
    const replaced = wf.replace(
      /(<div className="mx-auto max-w-5xl">)/,
      `$1${noteBanner}`
    );
    if (replaced !== wf) {
      fs.writeFileSync(wfPath, replaced, "utf8");
      console.log("Added PowerShell 7.6 MSI note to src/pages/Workflow.tsx");
    } else {
      console.log("Workflow.tsx header pattern differed; printing lines 1-50 for exact placement");
      console.log(wf.split(/\r?\n/).slice(0, 50).join("\n"));
    }
  } else {
    console.log("Workflow.tsx already contains pwsh boot-up note.");
  }
}

// 2. Remove stray standalone /packages route override so Plasmic Studio owns /packages
for (const rel of ["src/routes/packages.tsx", "src/pages/PackagesPage.tsx"]) {
  const full = path.join(hub, rel);
  if (fs.existsSync(full)) {
    fs.unlinkSync(full);
    console.log("Removed standalone route override:", rel);
  }
}

// 3. Extract public/packagesEngine.js + Page: /packages from mirrored vault / blueprints
for (const tbl of ["ecmd_wix_legacy_vault.json", "ecmd_wix_code_and_blueprints.json"]) {
  const p = path.join("C:\\ECMD\\.ai-mirror\\supabase-mirror\\tables", tbl);
  if (!fs.existsSync(p)) continue;
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  const rows = Array.isArray(raw) ? raw : raw.rows || raw.data || [];
  for (const r of rows) {
    const label = String(r.title || r.file_path || r.name || r.path || r.id || "");
    if (/packagesEngine|\/packages$/i.test(label) || JSON.stringify(r).includes("packagesEngine")) {
      const code = r.velo_source_code || r.veloSourceCode || r.content || r.code || "";
      if (code && (/packagesEngine/i.test(label) || /\/packages/i.test(label))) {
        const safeName = label.replace(/[^a-z0-9_-]/gi, "_");
        const outPath = path.join(hub, "scripts", `_dump_${safeName}.js`);
        fs.writeFileSync(outPath, String(code), "utf8");
        console.log(`\n=== SAVED ${label} -> scripts/_dump_${safeName}.js (${String(code).length} chars) ===`);
        console.log(String(code).slice(0, 4500));
      }
    }
  }
}

// 4. Print plasmic-init.ts, ecmdPackageMatcher.ts, and EcmdPackagesRepeater.tsx
for (const rel of ["src/plasmic-init.ts", "src/lib/ecmdPackageMatcher.ts", "src/components/EcmdPackagesRepeater.tsx"]) {
  const full = path.join(hub, rel);
  if (fs.existsSync(full)) {
    console.log("\n================ " + rel + " ================");
    console.log(fs.readFileSync(full, "utf8").slice(0, 4500));
  }
}
