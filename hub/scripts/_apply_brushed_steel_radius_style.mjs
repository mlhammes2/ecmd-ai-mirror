import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Apply radius prop/style directly to EcmdBrushedSteelButton root & inner elements
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
if (fs.existsSync(btnPath)) {
  let code = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");

  if (!code.includes("ECMD_APPLY_RADIUS_STYLE")) {
    // Inject radius resolution right before the main return statement
    const helperBlock = `
  // ECMD_APPLY_RADIUS_STYLE: read cornerRadius / borderRadius from props or style
  const __rawRadiusProp =
    (props as { cornerRadius?: number | string; borderRadius?: number | string } | undefined)?.cornerRadius ??
    (props as { borderRadius?: number | string } | undefined)?.borderRadius;
  const __resolvedRadiusCss =
    typeof __rawRadiusProp === "number"
      ? \`\${Math.max(0, Math.min(9999, __rawRadiusProp))}px\`
      : typeof __rawRadiusProp === "string" && __rawRadiusProp.trim().length > 0
        ? __rawRadiusProp.trim()
        : undefined;
`;

    code = code.replace(/(\n\s*return\s*\()/m, helperBlock + "$1");

    // Ensure borderRadius is included in inline style objects on JSX elements inside EcmdBrushedSteelButton
    if (__resolvedRadiusCss !== undefined) {
      // unused in static string
    }
    code = code.replace(
      /(style=\{\{)([^}]*?)(\}\})/g,
      (match, open, inner, close) => {
        if (inner.includes("borderRadius")) return match;
        const sep = inner.trim().length > 0 && !inner.trim().endsWith(",") ? ", " : " ";
        return `${open}${inner}${sep}(__resolvedRadiusCss ? { borderRadius: __resolvedRadiusCss } : {}) ${close}`;
      }
    );

    fs.writeFileSync(btnPath, code, "utf8");
    console.log("Wired __resolvedRadiusCss into EcmdBrushedSteelButton.tsx");
  }
}

// 2. Allow border-radius overrides on brushed steel / metal buttons in CSS
const cssPath = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
if (fs.existsSync(cssPath)) {
  let css = fs.readFileSync(cssPath, "utf8").replace(/\r\n/g, "\n");
  if (!css.includes("ECMD_RADIUS_OVERRIDE_RULE")) {
    css += `
/* ECMD_RADIUS_OVERRIDE_RULE */
[data-ecmd-lock-selected="true"] {
  border-radius: inherit;
}
`;
    fs.writeFileSync(cssPath, css, "utf8");
    console.log("Updated src/styles/ecmd-brushed-steel-button.css");
  }
}
