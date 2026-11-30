import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Raise any radius/corner slider or numeric max (100 or 5) to 300 in Metal Button popup & theme files
const uiFiles = [
  path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx"),
  path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx"),
  path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx"),
];

for (const f of uiFiles) {
  if (!fs.existsSync(f)) continue;
  let txt = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  const orig = txt;

  // Raise max={100} or max={5} or max: 100 / max: 5 on corner/radius controls to 300
  txt = txt.replace(
    /([^\n]*(?:radius|Radius|corner|Corner)[^\n]*\bmax\s*[=:]\s*\{?\s*)(?:100|5)(\s*\}?)/g,
    "$1300$2"
  );
  txt = txt.replace(
    /(\bmax\s*=\s*\{\s*)(?:100|5)(\s*\}[^\n]{0,120}(?:radius|Radius|corner|Corner))/g,
    "$1300$2"
  );

  if (txt !== orig) {
    fs.writeFileSync(f, txt, "utf8");
    console.log("Updated radius max to 300 in:", path.relative(hubRoot, f));
  }
}

// 2. Ensure EcmdBrushedSteelButton applies borderRadius cleanly when radius/cornerRadius prop is passed
const btnFile = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
if (fs.existsSync(btnFile)) {
  let btnTxt = fs.readFileSync(btnFile, "utf8").replace(/\r\n/g, "\n");
  if (!btnTxt.includes("ECMD_RADIUS_SYNC_MARKER")) {
    const marker = `\n  const __ecmdRadiusRaw = (props as { cornerRadius?: number | string; borderRadius?: number | string } | undefined)?.cornerRadius ?? (props as { borderRadius?: number | string } | undefined)?.borderRadius;\n  const __ecmdRadiusCss = typeof __ecmdRadiusRaw === "number" ? \`\${Math.max(0, Math.min(300, __ecmdRadiusRaw))}px\` : (__ecmdRadiusRaw || undefined); // ECMD_RADIUS_SYNC_MARKER\n`;
    btnTxt = btnTxt.replace(
      /(function\s+EcmdBrushedSteelButton\s*\([^)]*\)\s*\{)/,
      "$1" + marker
    );
    fs.writeFileSync(btnFile, btnTxt, "utf8");
    console.log("Added radius normalization helper in EcmdBrushedSteelButton.tsx");
  }
}

// 3. Allow border-radius up to 300px in ecmd-brushed-steel-button.css
const cssFile = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
if (fs.existsSync(cssFile)) {
  let css = fs.readFileSync(cssFile, "utf8").replace(/\r\n/g, "\n");
  const patchedCss = css.replace(
    /(border(?:-top|-right|-bottom|-left)?-radius\s*:\s*clamp\([^,]+,\s*[^,]+,\s*)(?:100px|5px)(\s*\))/gi,
    "$1300px$2"
  );
  if (patchedCss !== css) {
    fs.writeFileSync(cssFile, patchedCss, "utf8");
    console.log("Raised CSS border-radius clamp max to 300px");
  }
}
