import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Fix TS2304 in EcmdModalShell.tsx (replace `props` with destructured `id` / `modalId`)
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

// Ensure `id` is destructured if not already present
const fnHeaderEnd = shellSrc.indexOf("return (");
const fnHeader = shellSrc.slice(0, fnHeaderEnd);
const hasModalId = /\bmodalId\b/.test(fnHeader);
const hasId = /\bid\s*[,=:]/.test(fnHeader);

if (!hasId && !/\(props:\s*EcmdModalShellProps\)/.test(fnHeader)) {
  shellSrc = shellSrc.replace(
    /(className(?:\s*=\s*[^,\n]+)?,)/,
    `$1\n  id,`
  );
}

const myIdExpr = hasModalId
  ? 'String(id || modalId || "").trim()'
  : 'String(id || "").trim()';

shellSrc = shellSrc.replace(
  /const myId = String\(\(props as any\)\?\.id \|\| \(props as any\)\?\.modalId \|\| ""\)\.trim\(\);/,
  `const myId = ${myIdExpr};`
);

fs.writeFileSync(shellPath, shellSrc, "utf8");
console.log("1. Fixed TS2304 in EcmdModalShell.tsx (removed `props` reference)");

// ============================================================================
// 2. Scrap the old hardcoded What's Included popup in EcmdPackagesRepeater.tsx
//    and route its What's Included button straight to openWhatsIncludedModal()
// ============================================================================
const repPath = path.join(srcDir, "components", "EcmdPackagesRepeater.tsx");
if (fs.existsSync(repPath)) {
  let repSrc = fs.readFileSync(repPath, "utf8").replace(/\r\n/g, "\n");
  let repChanged = false;

  // Add openWhatsIncludedModal import if not present
  if (!repSrc.includes("openWhatsIncludedModal")) {
    repSrc = `import { openWhatsIncludedModal } from "../lib/ecmdWhatsIncludedEngine";\n` + repSrc;
    repChanged = true;
  }

  // Intercept any setter like setWhatsIncludedPkg(...) or setActiveWhatsIncluded(...) or setIncludedModal(...)
  const wiSetterRe = /\b(set(?:WhatsIncluded|IncludedModal|ActiveWhatsIncluded|WiModal|OpenWhatsIncluded)\w*)\s*\(([^)]*)\)/g;
  if (wiSetterRe.test(repSrc)) {
    repSrc = repSrc.replace(wiSetterRe, (full, setter, arg) => {
      const trimmedArg = arg.trim();
      if (!trimmedArg || trimmedArg === "null" || trimmedArg === "false" || trimmedArg === "undefined") {
        return full;
      }
      return `(() => { const _p: any = ${trimmedArg}; if (typeof document !== "undefined") void openWhatsIncludedModal(document, { packageLevel: String(_p?.packageLevel || _p?.level || "Classic"), detailType: /interior/i.test(String(_p?.detailType || _p?.scope || "")) ? "Interior" : /exterior/i.test(String(_p?.detailType || _p?.scope || "")) ? "Exterior" : "Full" }); })()`;
    });
    repChanged = true;
    console.log("2a. Rerouted EcmdPackagesRepeater What's Included setter -> openWhatsIncludedModal()");
  }

  if (repChanged) {
    fs.writeFileSync(repPath, repSrc, "utf8");
  }
}

// ============================================================================
// 3. Also check ecmdPackagesEngineDom.ts for any legacy hardcoded popup trigger
// ============================================================================
const domEngPath = path.join(srcDir, "lib", "ecmdPackagesEngineDom.ts");
if (fs.existsSync(domEngPath)) {
  let domSrc = fs.readFileSync(domEngPath, "utf8").replace(/\r\n/g, "\n");
  const matches = domSrc.match(/whatsIncluded|WhatsIncluded|whats-included/g);
  if (matches && matches.length > 0) {
    console.log(`3. Found ${matches.length} whatsIncluded reference(s) in ecmdPackagesEngineDom.ts — printing matching lines:`);
    domSrc.split("\n").forEach((line, idx) => {
      if (/whatsIncluded|WhatsIncluded|whats-included/i.test(line)) {
        console.log(`   L${idx + 1}: ${line.trim()}`);
      }
    });
  } else {
    console.log("3. No legacy whatsIncluded popup found in ecmdPackagesEngineDom.ts");
  }
}
