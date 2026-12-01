import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const pkgPath = path.join(hubRoot, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

pkg.scripts = pkg.scripts || {};

const auditCmd = "node scripts/ecmd-caution-audit.mjs";

const appendHook = (existing) => {
  if (!existing) return auditCmd;
  if (existing.includes("ecmd-caution-audit.mjs")) return existing;
  return `${existing} && ${auditCmd}`;
};

pkg.scripts.predev = appendHook(pkg.scripts.predev);
pkg.scripts.prebuild = appendHook(pkg.scripts.prebuild);

fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
console.log("Wired Yellow Caution Audit into package.json bootup hooks:");
console.log("  predev:  ", pkg.scripts.predev);
console.log("  prebuild:", pkg.scripts.prebuild);
