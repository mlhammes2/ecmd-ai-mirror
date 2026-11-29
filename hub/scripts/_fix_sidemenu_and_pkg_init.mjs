import fs from "node:fs";
import path from "node:path";

const filePath = path.join(process.cwd(), "src/plasmic-init.ts");
let src = fs.readFileSync(filePath, "utf8");

// Clean garbled displayName on EcmdSideMenuController
src = src.replace(
  /registerEcmdComponent\(EcmdSideMenuController,\s*\{[\s\S]*?displayName:\s*"[^"]*"/,
  (m) => m.replace(/displayName:\s*"[^"]*"/, 'displayName: "Side Menu Modal"')
);

// Remove registerEcmdComponent(EcmdPackagesRepeater, ...) block if present
src = src.replace(
  /\n*registerEcmdComponent\(EcmdPackagesRepeater,\s*\{[\s\S]*?\n\}\);\s*\n*/g,
  "\n\n"
);

// Remove unused EcmdPackagesRepeater import lines if no longer referenced in file
const bodyWithoutImport = src.replace(
  /import\s*\{[\s\S]*?EcmdPackagesRepeater[\s\S]*?\}\s*from\s*["']\.\/components\/EcmdPackagesRepeater["'];?\s*\n?/g,
  ""
);
if (!/\bEcmdPackagesRepeater\b/.test(bodyWithoutImport)) {
  src = bodyWithoutImport;
}

fs.writeFileSync(filePath, src.trimEnd() + "\n", "utf8");
console.log("Updated src/plasmic-init.ts cleanly.");
