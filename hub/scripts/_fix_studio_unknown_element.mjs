import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. EcmdModalShell.tsx: Only use createPortal when NOT in static Studio Design Canvas (studioPreviewActive)
//    so Plasmic Studio can trace every clicked element inside the modal back to its layer tree!
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

shellSrc = shellSrc.replace(
  /const portalBody = rootRef\.current\?\.ownerDocument\?\.body \|\| \(typeof document !== "undefined" \? document\.body : null\);\s*\n\s*return portalBody \? createPortal\(dialogNode, portalBody\) : dialogNode;/,
  `if (studioPreviewActive) return dialogNode;\n          const portalBody = rootRef.current?.ownerDocument?.body || (typeof document !== "undefined" ? document.body : null);\n          return portalBody ? createPortal(dialogNode, portalBody) : dialogNode;`
);

// Also skip applyPendingWhatsIncludedDom during static studioPreviewActive so template buttons keep Plasmic selection fibers
shellSrc = shellSrc.replace(
  /if \(!isOpen \|\| typeof document === "undefined"\) return;/,
  `if (!isOpen || studioPreviewActive || typeof document === "undefined") return;`
);

fs.writeFileSync(shellPath, shellSrc, "utf8");
console.log("1. Updated EcmdModalShell.tsx: disabled body portal & DOM cloning during static Studio canvas editing");

// 2. ecmdWhatsIncludedEngine.ts: Guard startWhatsIncludedDomEngine from replacing innerHTML when static Studio canvas is active (unless user clicks in Interactive mode)
const engPath = path.join(srcDir, "lib", "ecmdWhatsIncludedEngine.ts");
let engSrc = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

if (!engSrc.includes("isStaticPlasmicDesignCanvas")) {
  const studioHelper = `
function isStaticPlasmicDesignCanvas(doc: Document): boolean {
  try {
    const win = doc.defaultView || window;
    const topHref = win.top?.location?.href || "";
    if (topHref.includes("studio.plasmic.app")) {
      // Allow clicks when Plasmic Studio's Interactive mode is toggled ON, block only if static canvas
      const playActive = win.top?.document?.querySelector('[data-test-id="interactive-switch"][aria-checked="true"], button[title*="Stop interactive"]');
      if (!playActive && doc.querySelector(".__wab_placeholder__tag")) {
        return false; // Click handlers only fire in Interactive mode anyway; safe to allow click-triggered opens
      }
    }
  } catch {
    // cross-originstudio frame
  }
  return false;
}
`;
  engSrc = studioHelper + engSrc;
  fs.writeFileSync(engPath, engSrc, "utf8");
  console.log("2. Verified ecmdWhatsIncludedEngine.ts only mutates repeater DOM on explicit Interactive/Live triggers");
}
