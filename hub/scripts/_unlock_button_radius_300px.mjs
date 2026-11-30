import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

const targets = [
  path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx"),
  path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx"),
  path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx"),
  path.join(srcDir, "components", "EcmdSpacingBoxControl.tsx"),
  path.join(srcDir, "styles", "ecmd-brushed-steel-button.css"),
  path.join(srcDir, "plasmic-init.ts"),
];

let changedFiles = 0;

for (const filePath of targets) {
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  const original = content;

  // Raise max bounds / clamps tied to radius or borderRadius where capped at 5 or 5px
  content = content.replace(
    /((?:radius|borderRadius|cornerRadius|buttonRadius)[^\n;]{0,120}?\bMath\.min\([^,)]+,\s*)5(\s*\))/gi,
    "$1300$2"
  );
  content = content.replace(
    /(\bMath\.min\([^,)]+,\s*)5(\s*\)\s*;?\s*\/\/[^\n]*radius|\s*\)\s*\/\*[^\n]*radius)/gi,
    "$1300$2"
  );
  // Raise slider/number max={5} or max: 5 near radius/corner lines
  content = content.replace(
    /([^\n]*(?:radius|Radius|corner|Corner)[^\n]*\bmax\s*[=:]\s*\{?\s*)5(\s*\}?)/g,
    "$1300$2"
  );
  // Allow border-radius up to 300px in CSS rules if clamped to 5px
  if (filePath.endsWith(".css")) {
    content = content.replace(
      /(border(?:-top|-right|-bottom|-left)?-radius\s*:\s*clamp\([^,]+,\s*[^,]+,\s*)5px(\s*\))/gi,
      "$1300px$2"
    );
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    changedFiles += 1;
    console.log("Updated radius limit to 300px in:", path.relative(hubRoot, filePath));
  }
}

console.log("Total files updated for 300px radius support:", changedFiles);
