import fs from "node:fs";
import path from "node:path";

const steelBtnPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "components",
  "EcmdBrushedSteelButton.tsx"
);

let src = fs.readFileSync(steelBtnPath, "utf8");

const badLine =
  "const resolvedLineHeight = lblCfg.lineHeight ?? props.fontWeight && props.lineHeight ? props.lineHeight : (props.lineHeight ?? grpCfg?.lineHeight);";
const cleanLine =
  "const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight ?? grpCfg?.lineHeight;";

if (!src.includes(badLine)) {
  src = src.replace(/const resolvedLineHeight\s*=\s*[^\n]+/, cleanLine);
} else {
  src = src.replace(badLine, cleanLine);
}

fs.writeFileSync(steelBtnPath, src, "utf8");
console.log("Fixed TS5076 resolvedLineHeight expression in EcmdBrushedSteelButton.tsx!");
