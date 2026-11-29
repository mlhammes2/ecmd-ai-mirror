import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
const authPath = path.join(hub, "src", "components", "EcmdAuthModalController.tsx");

let src = fs.readFileSync(authPath, "utf8");

// Remove duplicate `setSessionUser(data.user ?? null);` and replace `onAuthSuccess?.(data.user);` with `signedInUser`
src = src.replace(/\r?\n[ \t]*setSessionUser\(data\.user \?\? null\);/, "");
src = src.replace(/onAuthSuccess\?\.\(data\.user\);/g, "onAuthSuccess?.(signedInUser);");

fs.writeFileSync(authPath, src, "utf8");
console.log("Cleaned remaining data.user references on login handler in EcmdAuthModalController.tsx");

execSync("npx tsc --noEmit", { cwd: hub, stdio: "inherit" });
console.log("TSC clean (0 errors)!");
