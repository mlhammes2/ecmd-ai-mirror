import fs from "node:fs";
import path from "node:path";

const filePath = path.join(process.cwd(), "src/plasmic-init.ts");
let src = fs.readFileSync(filePath, "utf8");

function updateDisplayNameForComponent(compName, nextDisplayName) {
  const re = new RegExp(
    `(registerEcmdComponent\\(\\s*${compName}\\s*,\\s*\\{[\\s\\S]*?displayName:\\s*)(["'\`])[\\s\\S]*?\\2`
  );
  if (re.test(src)) {
    src = src.replace(re, `$1"${nextDisplayName}"`);
  }
}

updateDisplayNameForComponent("EcmdAuthModalController", "Modal: Auth (ECMD Engine)");
updateDisplayNameForComponent("EcmdThemeImage", "Image: Brand Icon");
updateDisplayNameForComponent("EcmdThemeGroupController", "Theme: Site Themes");
updateDisplayNameForComponent("EcmdSideMenuController", "Modal: Side Menu");
updateDisplayNameForComponent("EcmdBrushedSteelButton", "Button: Brushed Steel");

// If EcmdThemeImage is registered a second time for WordMark, give the second one Image: Brand WordMark
let wordMarkSeen = false;
src = src.replace(
  /(registerEcmdComponent\(\s*EcmdThemeImage\s*,\s*\{[\s\S]*?displayName:\s*)(["'])([\s\S]*?)\2/g,
  (match, prefix, quote, currentVal) => {
    if (!wordMarkSeen) {
      wordMarkSeen = true;
      return `${prefix}"Image: Brand Icon"`;
    }
    return `${prefix}"Image: Brand WordMark"`;
  }
);

fs.writeFileSync(filePath, src, "utf8");
console.log("Updated component displayName prefixes in src/plasmic-init.ts");
