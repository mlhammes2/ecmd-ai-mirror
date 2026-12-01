import fs from "node:fs";
import path from "node:path";

const surfPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAutomotivePaintSurface.tsx");
let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

// 1. Replace broken lines 837..845 with clean useMemo using baseRgb + grpCfg
const brokenBlockRe = /const effTextOverride = [\s\S]*?\}, \[textColor, autoContrastText, baseRgb\]\);/;
const cleanBlock = `const resolvedTextColor = useMemo(() => {
    const effTextOverride = (grpCfg?.textColor && grpCfg.textColor.trim()) || (textColor && textColor.trim()) || "";
    if (effTextOverride) return effTextOverride;
    const effAutoContrast = grpCfg?.autoContrastText ?? autoContrastText;
    if (effAutoContrast) {
      const luma = (baseRgb.r * 299 + baseRgb.g * 587 + baseRgb.b * 114) / 1000;
      return luma > 150 ? "#0F172A" : "#F8FAFC";
    }
    return "#F8FAFC";
  }, [grpCfg?.textColor, grpCfg?.autoContrastText, textColor, autoContrastText, baseRgb]);`;

if (!brokenBlockRe.test(surf)) {
  throw new Error("Could not locate broken resolvedTextColor block in EcmdAutomotivePaintSurface.tsx");
}
surf = surf.replace(brokenBlockRe, cleanBlock);

// 2. Wire cascadeTextToChildren, fontSize, fontWeight, and lineHeight from grpCfg
surf = surf.replace(
  /const resolvedCascadeText = props\.cascadeTextToChildren !== false;/,
  "const resolvedCascadeText = (grpCfg?.cascadeTextToChildren ?? props.cascadeTextToChildren) !== false;"
);
surf = surf.replace(
  /const resolvedFontSizeCss =\s*\n\s*fontSize !== undefined && String\(fontSize\)\.trim\(\) !== ""\s*\n\s*\? toCssMeasure\(fontSize, ""\)\s*\n\s*: "";/,
  `const effFontSize = grpCfg?.fontSize || fontSize;\n  const resolvedFontSizeCss = effFontSize !== undefined && String(effFontSize).trim() !== "" ? toCssMeasure(effFontSize, "") : "";`
);
surf = surf.replace(
  /const resolvedFontWeightVal =\s*\n\s*fontWeight !== undefined && String\(fontWeight\)\.trim\(\) !== "" \? fontWeight : undefined;/,
  `const effFontWeight = grpCfg?.fontWeight || fontWeight;\n  const resolvedFontWeightVal = effFontWeight !== undefined && String(effFontWeight).trim() !== "" ? effFontWeight : undefined;`
);
surf = surf.replace(
  /const resolvedLineHeightVal =\s*\n\s*lineHeight !== undefined && String\(lineHeight\)\.trim\(\) !== "" \? lineHeight : undefined;/,
  `const effLineHeight = grpCfg?.lineHeight || lineHeight;\n  const resolvedLineHeightVal = effLineHeight !== undefined && String(effLineHeight).trim() !== "" ? effLineHeight : undefined;`
);

fs.writeFileSync(surfPath, surf, "utf8");
console.log("Repaired resolvedTextColor useMemo & wired text/cascade group props in EcmdAutomotivePaintSurface.tsx");
