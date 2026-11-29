import fs from "node:fs";
import path from "node:path";

const ecmdRoot = "C:\\ECMD";
const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Fix C:\ECMD\scripts\sync-ai-mirror.mjs so #!/usr/bin/env node stays strictly on Line 1
const syncMirrorPath = path.join(ecmdRoot, "scripts", "sync-ai-mirror.mjs");
if (fs.existsSync(syncMirrorPath)) {
  let src = fs.readFileSync(syncMirrorPath, "utf8").replace(/^\uFEFF/, "");
  // Strip our earlier hook block wherever it appeared
  src = src.replace(
    /import \{ spawnSync as __ecmdDriveSpawnSync \} from "node:child_process";[\s\S]*?^\}\);\r?\n?/m,
    ""
  );
  // Strip any stray shebangs not on line 1, then place a single shebang on line 1
  const hadShebang = /^#!\/usr\/bin\/env node/m.test(src);
  src = src.replace(/^#!\/usr\/bin\/env node\r?\n?/gm, "").trimStart();

  const hookBlock = [
    'import { spawnSync as __ecmdDriveSpawnSync } from "node:child_process";',
    'process.on("exit", (code) => {',
    '  if (code === 0 && !process.env.ECMD_SKIP_GDRIVE_SYNC) {',
    '    try {',
    '      __ecmdDriveSpawnSync(process.execPath, ["C:\\\\ECMD\\\\scripts\\\\sync-google-drive-ref.mjs"], { stdio: "inherit" });',
    '    } catch {}',
    '  }',
    '});',
    ''
  ].join("\n");

  const rebuilt = (hadShebang ? "#!/usr/bin/env node\n" : "") + hookBlock + src;
  fs.writeFileSync(syncMirrorPath, rebuilt, "utf8");
  console.log("Repaired Line 1 shebang + Google Drive hook in C:\\ECMD\\scripts\\sync-ai-mirror.mjs");
}

// 2. Ensure src/lib/ecmdPackagesEngine.ts is a valid TypeScript module exporting startPackagesDomEngine
const pkgEnginePath = path.join(hubRoot, "src", "lib", "ecmdPackagesEngine.ts");
const existingPkgCode = fs.existsSync(pkgEnginePath) ? fs.readFileSync(pkgEnginePath, "utf8").trim() : "";
if (!existingPkgCode || !/\bexport\s+function\s+startPackagesDomEngine\b/.test(existingPkgCode)) {
  fs.writeFileSync(
    pkgEnginePath,
    `import { autoHealPackageScopeButtons } from "../components/EcmdPackagesRepeater";

/**
 * Lightweight DOM observer that keeps Plasmic package scope/CTA hooks synchronized
 * across document and same-origin artboard iframes. Returns a cleanup disposer.
 */
export function startPackagesDomEngine(doc?: Document | null): () => void {
  if (!doc || typeof doc.querySelectorAll !== "function") {
    return () => {};
  }
  const heal = () => {
    try {
      const cards = doc.querySelectorAll(".ecmd-package-card, .ecmd-packages-repeater-root");
      cards.forEach((el) => {
        if (el instanceof HTMLElement) {
          autoHealPackageScopeButtons(el);
        }
      });
    } catch {
      // Ignore transient DOM mutation states
    }
  };
  heal();
  if (typeof MutationObserver === "undefined" || !doc.body) {
    return () => {};
  }
  const obs = new MutationObserver(() => heal());
  obs.observe(doc.body, { childList: true, subtree: true });
  return () => obs.disconnect();
}
`,
    "utf8"
  );
  console.log("Restored valid module src/lib/ecmdPackagesEngine.ts");
}

// 3. Ensure src/routes/__root.tsx imports startPackagesDomEngine if it calls it
const rootRoutePath = path.join(hubRoot, "src", "routes", "__root.tsx");
if (fs.existsSync(rootRoutePath)) {
  let rootCode = fs.readFileSync(rootRoutePath, "utf8");
  if (
    rootCode.includes("startPackagesDomEngine(") &&
    !rootCode.includes("from \"../lib/ecmdPackagesEngine\"") &&
    !rootCode.includes("from '../lib/ecmdPackagesEngine'")
  ) {
    rootCode = 'import { startPackagesDomEngine } from "../lib/ecmdPackagesEngine";\n' + rootCode;
    fs.writeFileSync(rootRoutePath, rootCode, "utf8");
    console.log("Restored startPackagesDomEngine import in src/routes/__root.tsx");
  }
}
