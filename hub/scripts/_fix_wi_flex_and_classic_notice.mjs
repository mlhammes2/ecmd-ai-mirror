import fs from "node:fs";
import path from "node:path";

const engPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "lib", "ecmdWhatsIncludedEngine.ts");
let src = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

// 1. Add helper to sync #interiorFlexItem, #exteriorFlexItem, and #noticeWhatsIncluded
const helperMarker = "// ECMD_WI_FLEX_AND_CLASSIC_NOTICE_SYNC";
if (!src.includes(helperMarker)) {
  const helperCode = `
${helperMarker}
let lastTrackedDetailType: "Interior" | "Exterior" | "Full" = "Full";
let lastTrackedIsClassic = false;

function setElExpanded(el: HTMLElement | null, expanded: boolean) {
  if (!el) return;
  if (expanded) {
    el.style.removeProperty("display");
    el.removeAttribute("hidden");
    el.setAttribute("data-ecmd-collapsed", "false");
  } else {
    el.style.setProperty("display", "none", "important");
    el.setAttribute("hidden", "true");
    el.setAttribute("data-ecmd-collapsed", "true");
  }
}

export function syncWhatsIncludedFlexAndNotice(
  doc: Document | null | undefined,
  detailType: "Interior" | "Exterior" | "Full",
  isClassic: boolean
) {
  if (!doc) return;
  const intFlex = doc.getElementById("interiorFlexItem");
  const extFlex = doc.getElementById("exteriorFlexItem");
  const noticeEl = doc.getElementById("noticeWhatsIncluded");

  if (detailType === "Exterior") {
    setElExpanded(intFlex, false);
    setElExpanded(extFlex, true);
  } else if (detailType === "Interior") {
    setElExpanded(intFlex, true);
    setElExpanded(extFlex, false);
  } else {
    setElExpanded(intFlex, true);
    setElExpanded(extFlex, true);
  }

  if (noticeEl) {
    setElExpanded(noticeEl, isClassic);
  }
}
`;
  src = src.replace(
    /(function paintWhatsIncludedDom\()/,
    `${helperCode}\n$1`
  );
}

// 2. Call syncWhatsIncludedFlexAndNotice inside paintWhatsIncludedDom
if (!src.includes("syncWhatsIncludedFlexAndNotice(doc, safeType, lastTrackedIsClassic)")) {
  src = src.replace(
    /(function paintWhatsIncludedDom\([\s\S]*?\{)/,
    `$1\n  syncWhatsIncludedFlexAndNotice(doc, safeType, lastTrackedIsClassic);`
  );
}

// 3. Track Classic level & detailType inside openWhatsIncludedModal right before pendingWiPaint
if (!src.includes("lastTrackedIsClassic =")) {
  src = src.replace(
    /(pendingWiPaint\s*=\s*\{)/,
    `lastTrackedDetailType = safeType;\n  lastTrackedIsClassic = String(pkg?.packageLevel || pkg?.title || "").toLowerCase().includes("classic");\n  $1`
  );
}

// 4. Listen for clicks on #packageRepExteriorButton, #packageRepInteriorButton, #packageRepFullButton
//    inside startWhatsIncludedDomEngine so flex items sync immediately
if (!src.includes("packageRepExteriorButton")) {
  src = src.replace(
    /(void loadWhatsIncludedData\(\);)/,
    `$1

  const onTabClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    if (target.closest("#packageRepExteriorButton")) {
      lastTrackedDetailType = "Exterior";
      syncWhatsIncludedFlexAndNotice(doc, "Exterior", lastTrackedIsClassic);
    } else if (target.closest("#packageRepInteriorButton")) {
      lastTrackedDetailType = "Interior";
      syncWhatsIncludedFlexAndNotice(doc, "Interior", lastTrackedIsClassic);
    } else if (target.closest("#packageRepFullButton")) {
      lastTrackedDetailType = "Full";
      syncWhatsIncludedFlexAndNotice(doc, "Full", lastTrackedIsClassic);
    }
  };
  doc.addEventListener("click", onTabClick, true);`
  );
}

fs.writeFileSync(engPath, src, "utf8");
console.log("Updated ecmdWhatsIncludedEngine.ts: Full/Exterior/Interior flex toggling + Classic-only noticeWhatsIncluded");
