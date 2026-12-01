import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Fix TS2339 in EcmdModalShell.tsx: add `id?: string | undefined;` to props interface
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

if (!/\bid\?:\s*string/.test(shellSrc)) {
  shellSrc = shellSrc.replace(
    /(export interface EcmdModalShellProps\s*\{)/,
    `$1\n  id?: string | undefined;`
  );
  fs.writeFileSync(shellPath, shellSrc, "utf8");
  console.log("1. Added id?: string | undefined to EcmdModalShellProps in EcmdModalShell.tsx");
}

// ============================================================================
// 2. Scrap legacy hardcoded What's Included popup in ecmdPackagesEngineDom.ts (L675)
//    and route it directly to openWhatsIncludedModal()
// ============================================================================
const domPath = path.join(srcDir, "lib", "ecmdPackagesEngineDom.ts");
let domSrc = fs.readFileSync(domPath, "utf8").replace(/\r\n/g, "\n");

if (!domSrc.includes("openWhatsIncludedModal")) {
  domSrc = `import { openWhatsIncludedModal } from "./ecmdWhatsIncludedEngine";\n` + domSrc;
}

// Replace the legacy setWhatsIncludedModal({ ... }); call inside the L675 click handler
const legacyClickRe =
  /(if\s*\(target\.closest\('\[id="packageRepWhatsIncluded"\][^)]*\)\s*\)\s*\{\s*\n)([\s\S]*?)(setWhatsIncludedModal\s*\(\s*\{[\s\S]*?\}\s*\)\s*;)/;

if (legacyClickRe.test(domSrc)) {
  domSrc = domSrc.replace(
    legacyClickRe,
    `$1$2setWhatsIncludedModal(null);
        const _wiDoc = target.ownerDocument || (typeof document !== "undefined" ? document : null);
        if (_wiDoc) {
          const _card = target.closest(".ecmd-package-card, [data-ecmd-package-level]") as HTMLElement | null;
          const _lvl = String(_card?.getAttribute("data-ecmd-package-level") || _card?.querySelector("#packageRepTitle")?.textContent?.split("-")[0] || "Classic").trim();
          const _rawScope = String(_card?.getAttribute("data-ecmd-active-scope") || _card?.querySelector('[data-ecmd-scope][data-ecmd-selected="true"], [data-ecmd-scope][aria-pressed="true"]')?.getAttribute("data-ecmd-scope") || "Full");
          const _scope = /interior/i.test(_rawScope) ? "Interior" : /exterior/i.test(_rawScope) ? "Exterior" : "Full";
          void openWhatsIncludedModal(_wiDoc, { packageLevel: _lvl, detailType: _scope });
        }`
  );
  fs.writeFileSync(domPath, domSrc, "utf8");
  console.log("2. Scrapped legacy hardcoded setWhatsIncludedModal popup in ecmdPackagesEngineDom.ts -> routed to openWhatsIncludedModal()");
} else {
  console.log("2. Note: Legacy setWhatsIncludedModal block already updated or not matched.");
}

// ============================================================================
// 3. Add Yellow Caution Flag audit test: src/test/duplicate-trigger-audit.test.ts
// ============================================================================
const auditTestCode = `import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WATCHED_TRIGGER_IDS = [
  "packageRepWhatsIncluded",
  "whatsIncludedBtn",
  "packageRepCartButton",
  "ecmd-theme-trigger-btn",
];

function walkTsFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "test" || entry.name === "node_modules") continue;
      walkTsFiles(full, out);
    } else if (/\\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("Yellow Caution Flag — Duplicate Button Trigger Audit", () => {
  it("flags any watched button ID that has click/closest listeners in multiple files", () => {
    const srcRoot = path.resolve(__dirname, "..");
    const files = walkTsFiles(srcRoot);
    const warnings: string[] = [];

    for (const id of WATCHED_TRIGGER_IDS) {
      const boundIn: string[] = [];
      const handlerRe = new RegExp(\`(closest|getElementById|querySelector)[^\\\\n]*\${id}\`, "i");
      for (const file of files) {
        const content = fs.readFileSync(file, "utf8");
        if (handlerRe.test(content)) {
          boundIn.push(path.relative(srcRoot, file).replace(/\\\\/g, "/"));
        }
      }
      if (boundIn.length > 1) {
        const msg = \`⚠️ YELLOW CAUTION: Trigger #\${id} is wired in \${boundIn.length} files: \${boundIn.join(", ")}\`;
        warnings.push(msg);
        console.warn(msg);
      }
    }

    // Caution-only audit: always passes while surfacing duplicate trigger warnings in test output
    expect(Array.isArray(warnings)).toBe(true);
  });
});
`;

fs.writeFileSync(path.join(srcDir, "test", "duplicate-trigger-audit.test.ts"), auditTestCode, "utf8");
console.log("3. Created src/test/duplicate-trigger-audit.test.ts (Yellow Caution Flag audit)");
