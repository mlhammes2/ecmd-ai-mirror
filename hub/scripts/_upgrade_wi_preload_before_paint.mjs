import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade src/lib/ecmdWhatsIncludedEngine.ts
//    - Preload CSV on boot
//    - Store pending paint payload + export applyPendingWhatsIncludedDom(doc)
// ============================================================================
const engPath = path.join(srcDir, "lib", "ecmdWhatsIncludedEngine.ts");
let engSrc = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

if (!engSrc.includes("applyPendingWhatsIncludedDom")) {
  // Add pending paint state & exported synchronous applier right after paintWhatsIncludedDom
  const paintFnEndRe = /(function paintWhatsIncludedDom\([\s\S]*?\n  return true;\n\})/;
  if (!paintFnEndRe.test(engSrc)) {
    throw new Error("Could not locate paintWhatsIncludedDom in ecmdWhatsIncludedEngine.ts");
  }

  engSrc = engSrc.replace(
    paintFnEndRe,
    `$1

interface PendingWiPaint {
  safeType: "Interior" | "Exterior" | "Full";
  interiorItems: WhatsIncludedRow[];
  exteriorItems: WhatsIncludedRow[];
  combinedNotices: string;
}

let pendingWiPaint: PendingWiPaint | null = null;

/**
 * Synchronously populates #repFullInterior, #repFullExterior, and #noticeWhatsIncluded
 * inside useLayoutEffect right as the modal mounts — before the browser paints.
 */
export function applyPendingWhatsIncludedDom(doc?: Document | null): boolean {
  if (!doc || !pendingWiPaint) return false;
  const { safeType, interiorItems, exteriorItems, combinedNotices } = pendingWiPaint;
  return paintWhatsIncludedDom(doc, safeType, interiorItems, exteriorItems, combinedNotices);
}`
  );

  // Store pendingWiPaint inside openWhatsIncludedModal right before dispatching the open event
  engSrc = engSrc.replace(
    /(\/\/ 1\. Open #whatsIncludedModal first)/,
    `pendingWiPaint = { safeType, interiorItems, exteriorItems, combinedNotices };\n\n  $1`
  );

  // Preload CSV quietly on page boot inside startWhatsIncludedDomEngine
  engSrc = engSrc.replace(
    /(export function startWhatsIncludedDomEngine\(doc\?: Document \| null\): \(\) => void \{\s*\n\s*if \(!doc\) return \(\) => \{\};)/,
    `$1\n\n  // Pre-load What's Included CSV quietly in the background on boot\n  void loadWhatsIncludedData();`
  );

  fs.writeFileSync(engPath, engSrc, "utf8");
  console.log("1. Upgraded ecmdWhatsIncludedEngine.ts with boot CSV pre-load & synchronous applyPendingWhatsIncludedDom()");
}

// ============================================================================
// 2. Wire useLayoutEffect into src/components/EcmdModalShell.tsx
//    so repeaters & notice container populate before the browser paints
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

// Ensure useLayoutEffect is imported from react
if (!/\buseLayoutEffect\b/.test(shellSrc)) {
  shellSrc = shellSrc.replace(
    /import React, \{([^}]+)\} from "react";/,
    (m, imports) => `import React, {${imports}, useLayoutEffect } from "react";`
  );
  // Fallback if React isn't default-imported
  if (!/\buseLayoutEffect\b/.test(shellSrc)) {
    shellSrc = shellSrc.replace(
      /import \{([^}]+)\} from "react";/,
      (m, imports) => `import {${imports}, useLayoutEffect } from "react";`
    );
  }
}

// Import applyPendingWhatsIncludedDom
if (!shellSrc.includes("applyPendingWhatsIncludedDom")) {
  shellSrc =
    `import { applyPendingWhatsIncludedDom } from "../lib/ecmdWhatsIncludedEngine";\n` +
    shellSrc;
}

// Add useLayoutEffect right after `const isOpen = ...;`
if (!shellSrc.includes("applyPendingWhatsIncludedDom(document)")) {
  const isOpenRe = /(const isOpen = [^\n]+;)/;
  if (!isOpenRe.test(shellSrc)) {
    throw new Error("Could not locate `const isOpen = ...` in EcmdModalShell.tsx");
  }
  shellSrc = shellSrc.replace(
    isOpenRe,
    `$1

  useLayoutEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    applyPendingWhatsIncludedDom(document);
  }, [isOpen, triggerPayload]);`
  );
}

fs.writeFileSync(shellPath, shellSrc, "utf8");
console.log("2. Wired populate-before-paint useLayoutEffect into EcmdModalShell.tsx");
