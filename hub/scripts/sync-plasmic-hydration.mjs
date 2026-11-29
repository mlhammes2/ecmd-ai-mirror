import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const plasmicInitPath = path.join(rootDir, "src", "plasmic-init.ts");
const outputPath = path.join(rootDir, "public", "plasmic-layout-hydration.json");
const ecmdSqlPath = path.join(__dirname, "ecmd-sql.mjs");

function escapeSql(str) {
  return String(str ?? "").replace(/'/g, "''");
}

async function run() {
  const plasmicInitContent = fs.readFileSync(plasmicInitPath, "utf8");
  const projIdMatch = plasmicInitContent.match(/id:\s*["']([^"']+)["']/);
  const projectId = projIdMatch ? projIdMatch[1] : "mrkoQykvpZZfVbEc1yjabw";
  const tokenMatch = plasmicInitContent.match(/token:\s*["']([^"']+)["']/);
  const apiToken = tokenMatch ? tokenMatch[1] : "public_token_placeholder";

  const regCompRegex = /(?:registerEcmdComponent|\(PLASMIC as any\)\.registerComponent)\(\s*([A-Za-z0-9_]+)\s*,\s*({[\s\S]*?\n\s*}\s*\);)/g;
  const registeredComponents = [];
  let match;
  while ((match = regCompRegex.exec(plasmicInitContent)) !== null) {
    const componentSymbol = match[1];
    const configStr = match[2];
    const nameMatch = configStr.match(/name:\s*["']([^"']+)["']/);
    const displayNameMatch = configStr.match(/displayName:\s*["']([^"']+)["']/);
    const importPathMatch = configStr.match(/importPath:\s*["']([^"']+)["']/);
    const slotMatches = [...configStr.matchAll(/([A-Za-z0-9_]+):\s*{\s*type:\s*["']slot["']/g)].map((m) => m[1]);
    registeredComponents.push({
      symbol: componentSymbol,
      name: nameMatch ? nameMatch[1] : componentSymbol,
      displayName: displayNameMatch ? displayNameMatch[1] : componentSymbol,
      importPath: importPathMatch ? importPathMatch[1] : "",
      slots: slotMatches,
    });
  }

  let livePages = [];
  let liveComponents = [];
  if (apiToken && apiToken !== "public_token_placeholder") {
    try {
      const url = `https://codegen.plasmic.app/api/v1/loader/code/preview?platform=react&projectId=${projectId}`;
      const response = await fetch(url, {
        headers: { "x-plasmic-api-project-tokens": `${projectId}:${apiToken}` },
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const data = await response.json();
        const projectData = data.projects?.[0];
        if (projectData) {
          livePages = projectData.components?.filter((c) => c.isPage).map((c) => ({ name: c.name, path: c.path, id: c.id })) || [];
          liveComponents = projectData.components?.filter((c) => !c.isPage).map((c) => ({ name: c.name, id: c.id })) || [];
        }
      }
    } catch {}
  }

  const hydrationData = {
    projectId,
    tokenConfigured: Boolean(apiToken),
    componentsCount: registeredComponents.length,
    registeredComponents,
    imageGroupClassTokens: {
      headerLogo: "ecmd-img-header-logo",
      footerLogo: "ecmd-img-footer-logo",
      cardBanner: "ecmd-img-card-banner",
      heroArtwork: "ecmd-img-hero-artwork",
    },
    livePages,
    liveComponents,
    updatedAt: new Date().toISOString(),
  };

  const jsonStr = JSON.stringify(hydrationData, null, 2);
  fs.writeFileSync(outputPath, jsonStr, "utf8");

  // Upsert into Supabase public.ecmd_plasmic_hydration if table exists
  try {
    const colsOut = execFileSync(process.execPath, [ecmdSqlPath, "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ecmd_plasmic_hydration'"], { cwd: rootDir, encoding: "utf8", timeout: 12000 });
    const colsParsed = JSON.parse(colsOut.trim());
    const colNames = (colsParsed.rows || []).map((r) => r.column_name);
    if (colNames.includes("payload") && colNames.includes("project_id")) {
      execFileSync(process.execPath, [ecmdSqlPath, `UPDATE public.ecmd_plasmic_hydration SET payload = '${escapeSql(jsonStr)}'::jsonb, updated_at = NOW() WHERE project_id = '${escapeSql(projectId)}';`], { cwd: rootDir, encoding: "utf8", timeout: 12000 });
    }
  } catch {}
  console.log(`[sync-plasmic-hydration] Synced ${registeredComponents.length} registered components (${livePages.length} pages, ${liveComponents.length} components).`);
}

run().catch((err) => {
  console.warn("[sync-plasmic-hydration] warning:", err?.message || err);
});
