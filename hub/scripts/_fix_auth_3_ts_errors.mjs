import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const authPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "components",
  "EcmdAuthModalController.tsx"
);

let src = fs.readFileSync(authPath, "utf8");

// 1. Fix carbonQuery("SELECT 1", { ... }) -> single SQL string argument
src = src.replace(
  /await carbonQuery\("SELECT 1",\s*\{[^}]*\}\)\.catch\(\(\) => null\);/,
  'await carbonQuery("SELECT 1").catch(() => null);'
);

// 2. Replace leftover `data.user` references in signup block with `createdUser`
src = src.replace(
  /setSessionUser\(data\.user \?\? null\);\s*setStatusKind\("success"\);\s*setStatusMessage\("Account created! Welcome to Emerald Coast Mobile Detailing."\);\s*onAuthSuccess\?\.\(data\.user\);/,
  [
    "setSessionUser(createdUser);",
    'setStatusKind("success");',
    'setStatusMessage("Account created! Welcome to Emerald Coast Mobile Detailing.");',
    "onAuthSuccess?.(createdUser);"
  ].join("\n        ")
);

fs.writeFileSync(authPath, src, "utf8");
console.log("Patched TS2554 and TS2304 in EcmdAuthModalController.tsx");

execSync("npx tsc --noEmit", {
  cwd: "C:\\ECMD\\emerald-coast-detailing-hub",
  stdio: "inherit",
});
console.log("TSC clean (0 errors)!");
