import fs from "node:fs";
import path from "node:path";

const engPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "lib", "ecmdWhatsIncludedEngine.ts");
let src = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

const oldSyncRe = /export function syncWhatsIncludedFlexAndNotice\([\s\S]*?\n\}/;
if (!oldSyncRe.test(src)) {
  throw new Error("Could not locate syncWhatsIncludedFlexAndNotice in ecmdWhatsIncludedEngine.ts");
}

const newSyncCode = `function resolveSideColumnTargets(
  doc: Document,
  explicitSelector: string,
  repSelector: string,
  otherRepSelector: string
): HTMLElement[] {
  const explicit = Array.from(doc.querySelectorAll<HTMLElement>(explicitSelector));
  const targets = new Set<HTMLElement>();

  // If explicit #interiorFlexItem / #exteriorFlexItem exists, also check if it's wrapped inside a Plasmic Responsive Column cell that doesn't contain the other repeater
  explicit.forEach((el) => {
    targets.add(el);
    const parent = el.parentElement;
    if (parent && !parent.querySelector(otherRepSelector) && parent.parentElement?.querySelector(otherRepSelector)) {
      targets.add(parent);
    }
  });

  if (targets.size > 0) return Array.from(targets);

  // Automatic fallback: walk up from #repInterior / #repFullInterior until right below the shared row container that holds BOTH repeaters!
  const reps = Array.from(doc.querySelectorAll<HTMLElement>(repSelector));
  reps.forEach((rep) => {
    let cur: HTMLElement | null = rep;
    while (cur && cur.parentElement) {
      if (cur.parentElement.querySelector(otherRepSelector)) {
        targets.add(cur);
        break;
      }
      cur = cur.parentElement;
    }
  });

  return Array.from(targets);
}

function applyColumnVisibilityAndStretch(nodes: HTMLElement[], expanded: boolean, stretchFull: boolean): void {
  nodes.forEach((el) => {
    if (expanded) {
      el.style.removeProperty("display");
      el.removeAttribute("hidden");
      el.setAttribute("data-ecmd-collapsed", "false");
      if (stretchFull) {
        el.style.setProperty("flex", "1 1 100%", "important");
        el.style.setProperty("width", "100%", "important");
        el.style.setProperty("max-width", "100%", "important");
      } else {
        el.style.removeProperty("flex");
        el.style.removeProperty("width");
        el.style.removeProperty("max-width");
      }
    } else {
      el.style.setProperty("display", "none", "important");
      el.setAttribute("hidden", "true");
      el.setAttribute("data-ecmd-collapsed", "true");
    }
  });
}

export function syncWhatsIncludedFlexAndNotice(
  doc: Document | null | undefined,
  detailType: "Interior" | "Exterior" | "Full",
  isClassic: boolean
): void {
  if (!doc) return;
  const showInterior = detailType === "Interior" || detailType === "Full";
  const showExterior = detailType === "Exterior" || detailType === "Full";

  const intRepSel = '[id="repInterior"], [id="repFullInterior"], .repInterior, .repFullInterior';
  const extRepSel = '[id="repExterior"], [id="repFullExterior"], .repExterior, .repFullExterior';

  const intCols = resolveSideColumnTargets(
    doc,
    '[id="interiorFlexItem"], .interiorFlexItem',
    intRepSel,
    extRepSel
  );
  const extCols = resolveSideColumnTargets(
    doc,
    '[id="exteriorFlexItem"], .exteriorFlexItem',
    extRepSel,
    intRepSel
  );

  applyColumnVisibilityAndStretch(intCols, showInterior, showInterior && !showExterior);
  applyColumnVisibilityAndStretch(extCols, showExterior, showExterior && !showInterior);

  setNodesExpanded(
    doc,
    '[id="noticeWhatsIncluded"], .noticeWhatsIncluded, [id="noticeWhatsIncluded02"], .noticeWhatsIncluded02',
    isClassic
  );
}`;

src = src.replace(oldSyncRe, newSyncCode);
fs.writeFileSync(engPath, src, "utf8");
console.log("Updated syncWhatsIncludedFlexAndNotice: auto-detects column wrappers + stretches remaining visible column to 100%");
