import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const enginePath = path.join(hubRoot, "src", "lib", "ecmdThemeEngine.ts");
const ctrlPath = path.join(hubRoot, "src", "components", "EcmdThemeGroupController.tsx");

// ============================================================================
// 1. ecmdThemeEngine.ts: treat literal "unset" as empty so enabled-but-unset
//    fields NEVER emit CSS or overwrite native/custom component attributes.
// ============================================================================
let engineSrc = fs.readFileSync(enginePath, "utf8").replace(/\r\n/g, "\n");

if (!engineSrc.includes('if (/^unset$/i.test(s)) return "";')) {
  engineSrc = engineSrc.replace(
    /function stripCssPropertyWrapper\(raw\?: string \| null\): string \{\n\s*let s = \(raw \|\| ""\)\.trim\(\);\n\s*if \(!s\) return "";/,
    `function stripCssPropertyWrapper(raw?: string | null): string {\n  let s = (raw || "").trim();\n  if (!s || /^unset$/i.test(s)) return "";`
  );
  fs.writeFileSync(enginePath, engineSrc, "utf8");
  console.log("1. Updated stripCssPropertyWrapper in src/lib/ecmdThemeEngine.ts to ignore 'unset'");
}

// ============================================================================
// 2. EcmdThemeGroupController.tsx:
//    - Treat "" and "unset" as empty in normCssVal() so enabled-but-unset
//      attributes emit ZERO CSS.
//    - Boost all group rule selectors with :not(#ecmd_none) so any attribute
//      with a real value + !important overrides native Plasmic & custom
//      component styles cleanly.
// ============================================================================
let ctrlSrc = fs.readFileSync(ctrlPath, "utf8").replace(/\r\n/g, "\n");

// 2a. Harden normCssVal against "unset"
ctrlSrc = ctrlSrc.replace(
  /function normCssVal\(raw\?: string\): string \{\n\s*return \(raw \|\| ""\)\.trim\(\);\n\}/,
  `function normCssVal(raw?: string): string {\n  const s = (raw || "").trim();\n  if (!s || /^unset$/i.test(s)) return "";\n  return s;\n}`
);

// 2b. Boost baseTokens with :not(#ecmd_none) inside makeCssRule so every set !important rule
//     overrides Plasmic multi-class rules and custom component attribute selectors
if (!ctrlSrc.includes("const boostedTokens = baseTokens.map")) {
  ctrlSrc = ctrlSrc.replace(
    /const fullSel = normalizeSelectorList\(groupNum, sel\);\n\s*const baseTokens = fullSel\.split\(","\)\.map\(\(s\) => s\.trim\(\)\)\.filter\(Boolean\);/,
    `const fullSel = normalizeSelectorList(groupNum, sel);\n  const rawBaseTokens = fullSel.split(",").map((s) => s.trim()).filter(Boolean);\n  const boostedTokens = rawBaseTokens.map((s) => (s.includes(":not(#ecmd_none)") ? s : s + ":not(#ecmd_none)"));\n  const baseTokens = boostedTokens;\n  const boostedFullSel = boostedTokens.join(", ");`
  );

  // Use boostedFullSel for main default & fluid declarations
  ctrlSrc = ctrlSrc.replace(
    /if \(decls\.length\) \{\n\s*rules\.push\(fullSel \+ " \{ " \+ decls\.join\(" "\) \+ " \}"\);\n\s*\}/,
    `if (decls.length) {\n    rules.push(boostedFullSel + " { " + decls.join(" ") + " }");\n  }`
  );
  ctrlSrc = ctrlSrc.replace(
    /if \(fluidDecls\.length\) \{\n\s*rules\.push\(fullSel \+ " \{ " \+ fluidDecls\.join\(" "\) \+ " \}"\);\n\s*\}/,
    `if (fluidDecls.length) {\n      rules.push(boostedFullSel + " { " + fluidDecls.join(" ") + " }");\n    }`
  );

  // Avoid double :not(#ecmd_none) in gap/fluid flex selectors
  ctrlSrc = ctrlSrc.replace(/const b = s \+ ":not\(#ecmd_none\)";/g, "const b = s;");

  // Use normCssVal for icon so "unset" also emits nothing
  ctrlSrc = ctrlSrc.replace(
    /const effIcon = \(!isOff\("icon"\) && ico && ico\.trim\(\) && ico\.trim\(\) !== "transparent"\) \? ico\.trim\(\) : "";/,
    `const normIco = normCssVal(ico);\n  const effIcon = (!isOff("icon") && normIco && normIco.toLowerCase() !== "transparent") ? normIco : "";`
  );
}

fs.writeFileSync(ctrlPath, ctrlSrc, "utf8");
console.log("2. Updated EcmdThemeGroupController.tsx (zero-leak unset guard + boosted !important specificity)");
