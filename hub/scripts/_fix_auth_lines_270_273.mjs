import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const authPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "components",
  "EcmdAuthModalController.tsx"
);

const lines = fs.readFileSync(authPath, "utf8").split(/\r?\n/);

// Fix lines 270 and 273 (0-based indices 269 and 272) where `data` remained after replacing supabase.auth.signUp
for (const idx of [269, 272]) {
  if (idx >= 0 && idx < lines.length) {
    lines[idx] = lines[idx]!.replace(/\bdata\b/g, "createdUser");
  }
}

fs.writeFileSync(authPath, lines.join("\n"), "utf8");
console.log("Updated lines 270 and 273 in EcmdAuthModalController.tsx to use createdUser.");

execSync("npx tsc --noEmit", {
  cwd: "C:\\ECMD\\emerald-coast-detailing-hub",
  stdio: "inherit",
});
console.log("TSC clean (0 errors)!");
