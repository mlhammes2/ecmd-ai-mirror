import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Fix TS4111 in src/components/EcmdSupabaseVisualPanel.tsx (use explicit interface instead of Record index signature)
const panelPath = path.join(hubRoot, "src", "components", "EcmdSupabaseVisualPanel.tsx");
if (fs.existsSync(panelPath)) {
  let code = fs.readFileSync(panelPath, "utf8");
  code = code.replace(
    "carbonQuery<Record<string, number>>(",
    "carbonQuery<{ service_packages?: number; whats_included?: number; menu_buttons?: number; wix_vault_files?: number; external_ai_cms_rows?: number }>("
  );
  fs.writeFileSync(panelPath, code, "utf8");
  console.log("Fixed TS4111 in src/components/EcmdSupabaseVisualPanel.tsx");
}

// 2. Fix TS2306 in src/routes/__root.tsx if src/lib/ecmdPackagesEngine.ts is empty/non-module
const rootRoutePath = path.join(hubRoot, "src", "routes", "__root.tsx");
const pkgEnginePath = path.join(hubRoot, "src", "lib", "ecmdPackagesEngine.ts");
if (fs.existsSync(rootRoutePath)) {
  const pkgExistsAndHasExport =
    fs.existsSync(pkgEnginePath) && /\bexport\b/.test(fs.readFileSync(pkgEnginePath, "utf8"));
  if (!pkgExistsAndHasExport) {
    let rootCode = fs.readFileSync(rootRoutePath, "utf8");
    const cleaned = rootCode
      .split(/\r?\n/)
      .filter((line) => !line.includes("ecmdPackagesEngine"))
      .join("\n");
    if (cleaned !== rootCode) {
      fs.writeFileSync(rootRoutePath, cleaned, "utf8");
      console.log("Removed broken non-module ecmdPackagesEngine import from src/routes/__root.tsx");
    }
  }
}
