import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade src/lib/ecmdWhatsIncludedEngine.ts with full fileWhatsIncludedG.js
//    parity (openDetailedWiPopup -> populates #titleWiG, #introWiG, #videoWiG,
//    #videoWiGBox, #whatsIncludedStepsRep [#overviewTitle, #overviewDescription],
//    #scrollboxWiG, #backButtonWiG, and switches mainLightboxMsb -> inclusionInfo)
// ============================================================================
const wiEngineCode = `export interface WhatsIncludedRow {
  _id: string;
  title: string;
  buttonTitle: string;
  detailType: string;
  packageLevel: string;
  whatsIncluded: string;
  notice: string;
  sort: string;
  intro: string;
  video: string;
  [key: string]: string;
}

export interface ActiveWhatsIncludedPayload {
  packageLevel: string;
  detailType: "Interior" | "Exterior" | "Full";
  title?: string;
}

export interface WhatsIncludedStepItem {
  _id: string;
  title: string;
  description: string;
}

const CSV_URL = "/data/wix-cms-exports/What_s+Included+(Auto).csv";
let cachedRows: WhatsIncludedRow[] | null = null;
let inflightLoad: Promise<WhatsIncludedRow[]> | null = null;

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function parseCsvRows(csvText: string): WhatsIncludedRow[] {
  const clean = csvText.replace(/^\\uFEFF/, "").replace(/\\r\\n/g, "\\n");
  const logicalLines: string[] = [];
  let buf = "";
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === '"') inQuotes = !inQuotes;
    if (ch === "\\n" && !inQuotes) {
      if (buf.trim()) logicalLines.push(buf);
      buf = "";
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) logicalLines.push(buf);
  if (logicalLines.length < 2) return [];

  const headers = parseCsvLine(logicalLines[0] || "").map((h) => h.trim());
  const rows: WhatsIncludedRow[] = [];

  for (let r = 1; r < logicalLines.length; r++) {
    const cols = parseCsvLine(logicalLines[r] || "");
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) rec[h] = (cols[idx] ?? "").trim();
    });
    const pick = (...keys: string[]) => {
      for (const k of keys) {
        if (rec[k] !== undefined && rec[k] !== "") return rec[k]!;
      }
      // Case-insensitive fallback for Overview01..07 / OverviewT01..07
      const lowerMap = new Map(Object.entries(rec).map(([rk, rv]) => [rk.toLowerCase(), rv]));
      for (const k of keys) {
        const hit = lowerMap.get(k.toLowerCase());
        if (hit !== undefined && hit !== "") return hit;
      }
      return "";
    };

    const normalizedSteps: Record<string, string> = {};
    for (let i = 1; i <= 7; i++) {
      const numKey = String(i).padStart(2, "0");
      normalizedSteps[\`overviewT\${numKey}\`] = pick(\`overviewT\${numKey}\`, \`OverviewT\${numKey}\`);
      normalizedSteps[\`overview\${numKey}\`] = pick(\`overview\${numKey}\`, \`Overview\${numKey}\`);
    }

    rows.push({
      ...rec,
      ...normalizedSteps,
      _id: pick("_id", "ID", "id") || \`wi_\${r}\`,
      title: pick("title", "Title"),
      buttonTitle: pick("buttonTitle", "Button Title", "title", "Title"),
      detailType: pick("detailType", "Detail Type"),
      packageLevel: pick("packageLevel", "Package Level"),
      whatsIncluded: pick("whatsIncluded", "Whats Included", "What's Included"),
      notice: pick("notice", "Notice"),
      sort: pick("sort", "Sort"),
      intro: pick("intro", "Intro"),
      video: pick("video", "Video"),
    });
  }
  return rows;
}

export async function loadWhatsIncludedData(): Promise<WhatsIncludedRow[]> {
  if (cachedRows) return cachedRows;
  if (inflightLoad) return inflightLoad;
  inflightLoad = fetch(CSV_URL)
    .then((res) => (res.ok ? res.text() : ""))
    .then((txt) => {
      cachedRows = txt ? parseCsvRows(txt) : [];
      return cachedRows;
    })
    .catch(() => {
      cachedRows = [];
      return [];
    })
    .finally(() => {
      inflightLoad = null;
    });
  return inflightLoad;
}

/**
 * Resolves Wix video URIs like:
 * wix:video://v1/694137_c6e8dc5da39a4882ac6e7d038a0d4d72/08-15-26%20muted%20ceramic.mp4#posterUri=694137_...f000.jpg
 * into playable static MP4 & poster URLs.
 */
export function resolveWixVideoUrls(raw?: string | null): { src: string; poster: string } {
  const s = String(raw || "").trim();
  if (!s) return { src: "", poster: "" };
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("/")) {
    return { src: s, poster: "" };
  }
  if (s.toLowerCase().startsWith("wix:video://v1/")) {
    const [pathPart = "", hashPart = ""] = s.slice("wix:video://v1/".length).split("#");
    const videoId = pathPart.split("/")[0]?.trim() || "";
    let poster = "";
    const posterMatch = hashPart.match(/posterUri=([^&]+)/i);
    if (posterMatch?.[1]) {
      poster = \`https://static.wixstatic.com/media/\${decodeURIComponent(posterMatch[1])}\`;
    }
    const src = videoId ? \`https://video.wixstatic.com/video/\${videoId}/720p/mp4/file.mp4\` : "";
    return { src, poster };
  }
  return { src: "", poster: "" };
}

function stripHtmlTags(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/<br\\s*\\/?>/gi, "\\n")
    .replace(/<\\/p>|<\\/div>|<\\/li>/gi, "\\n")
    .replace(/<[^>]*>?/gm, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/[ \\t]+\\n/g, "\\n")
    .replace(/\\n{3,}/g, "\\n\\n")
    .trim();
}

function formatTextToBulletsHtml(rawText?: string): string {
  const pureText = stripHtmlTags(rawText);
  if (!pureText) return "";
  const cleanLines = pureText
    .split("\\n")
    .map((line) => line.replace(/^[•\\-*]\\s*/, "").trim())
    .filter(Boolean);
  if (cleanLines.length === 0) return "";
  const listItems = cleanLines
    .map((line) => {
      const escaped = line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return \`<li style="margin-bottom: 10px;">\${escaped}</li>\`;
    })
    .join("");
  return \`<ul style="margin: 0; padding-left: 18px; list-style-type: disc;">\${listItems}</ul>\`;
}

function dispatchMsbState(
  doc: Document,
  stateName: string,
  direction: "auto" | "forward" | "backward" = "auto",
  msbId = "mainLightboxMsb"
): void {
  const ev = new CustomEvent("ecmd-msb-set-state", {
    detail: { msbId, state: stateName, direction },
  });
  doc.defaultView?.dispatchEvent(ev);
  if (typeof window !== "undefined" && window !== doc.defaultView) {
    window.dispatchEvent(ev);
  }
}

function setNodeExpanded(el: HTMLElement | null, expanded: boolean): void {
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

function setNodesExpanded(doc: Document, selectors: string, expanded: boolean): void {
  Array.from(doc.querySelectorAll<HTMLElement>(selectors)).forEach((el) =>
    setNodeExpanded(el, expanded)
  );
}

function setLeafTextContent(el: HTMLElement, text: string): void {
  const leaves = Array.from(el.querySelectorAll<HTMLElement>("span, p, div, h1, h2, h3, h4, h5, h6")).filter(
    (n) => n.children.length === 0
  );
  if (leaves.length > 0) {
    leaves[0]!.textContent = text;
  } else {
    el.textContent = text;
  }
}

let lastTrackedDetailType: "Interior" | "Exterior" | "Full" = "Full";
let lastTrackedIsClassic = true;
let activeDetailedWiItem: WhatsIncludedRow | null = null;

function resolveSideColumnTargets(
  doc: Document,
  explicitSelector: string,
  repSelector: string,
  otherRepSelector: string
): HTMLElement[] {
  const explicit = Array.from(doc.querySelectorAll<HTMLElement>(explicitSelector));
  const targets = new Set<HTMLElement>();

  explicit.forEach((el) => {
    targets.add(el);
    const parent = el.parentElement;
    if (parent && !parent.querySelector(otherRepSelector) && parent.parentElement?.querySelector(otherRepSelector)) {
      targets.add(parent);
    }
  });

  if (targets.size > 0) return Array.from(targets);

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

  const intCols = resolveSideColumnTargets(doc, '[id="interiorFlexItem"], .interiorFlexItem', intRepSel, extRepSel);
  const extCols = resolveSideColumnTargets(doc, '[id="exteriorFlexItem"], .exteriorFlexItem', extRepSel, intRepSel);

  applyColumnVisibilityAndStretch(intCols, showInterior, showInterior && !showExterior);
  applyColumnVisibilityAndStretch(extCols, showExterior, showExterior && !showInterior);

  setNodesExpanded(
    doc,
    '[id="noticeWhatsIncluded"], .noticeWhatsIncluded, [id="noticeWhatsIncluded02"], .noticeWhatsIncluded02',
    isClassic
  );
}

const templateCache = new WeakMap<HTMLElement, HTMLElement>();

function renderRepeaterItems<T>(
  container: HTMLElement,
  items: T[],
  populate: (itemEl: HTMLElement, data: T, index: number) => void,
  fallbackTag: "button" | "div" = "button"
): void {
  let template = templateCache.get(container);
  if (!template) {
    const firstChild = container.firstElementChild as HTMLElement | null;
    if (firstChild) {
      template = firstChild.cloneNode(true) as HTMLElement;
      templateCache.set(container, template);
    }
  }

  container.innerHTML = "";
  items.forEach((data, idx) => {
    let node: HTMLElement;
    if (template) {
      node = template.cloneNode(true) as HTMLElement;
      node.removeAttribute("id");
      node.setAttribute("data-ecmd-rep-item", String(idx));
    } else if (fallbackTag === "div") {
      node = container.ownerDocument.createElement("div");
      node.style.cssText = "display:flex;flex-direction:column;gap:6px;padding:8px 0;";
      const t = container.ownerDocument.createElement("div");
      t.id = "overviewTitle";
      t.style.fontWeight = "700";
      const d = container.ownerDocument.createElement("div");
      d.id = "overviewDescription";
      node.appendChild(t);
      node.appendChild(d);
    } else {
      node = container.ownerDocument.createElement("button");
      node.setAttribute("type", "button");
      node.style.cssText =
        "text-align:left;padding:6px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:transparent;color:inherit;cursor:pointer;font-size:13px;";
    }
    populate(node, data, idx);
    container.appendChild(node);
  });
}

function setRepeaterButtonLabel(root: HTMLElement, selector: string, label: string): HTMLElement {
  const btn =
    (root.querySelector(selector) as HTMLElement | null) ||
    (root.querySelector("button, [role='button']") as HTMLElement | null) ||
    root;
  const textLeaves = Array.from(btn.querySelectorAll("span, p, div")).filter(
    (n) => n.children.length === 0 && (n.textContent || "").trim().length > 0
  );
  if (textLeaves.length > 0) {
    textLeaves[0]!.textContent = label;
  } else {
    btn.textContent = label;
  }
  return btn;
}

/**
 * Hydrates the inclusionInfo (State 2) DOM inside mainLightboxMsb — 1:1 parity with Wix fileWhatsIncludedG.js
 */
export function paintDetailedWiDom(doc: Document, itemData: WhatsIncludedRow): boolean {
  const titleNodes = Array.from(doc.querySelectorAll<HTMLElement>('[id="titleWiG"], .titleWiG'));
  const introNodes = Array.from(doc.querySelectorAll<HTMLElement>('[id="introWiG"], .introWiG'));
  const stepsReps = Array.from(
    doc.querySelectorAll<HTMLElement>('[id="whatsIncludedStepsRep"], .whatsIncludedStepsRep')
  );
  const videoBoxes = Array.from(doc.querySelectorAll<HTMLElement>('[id="videoWiGBox"], .videoWiGBox'));
  const videoNodes = Array.from(doc.querySelectorAll<HTMLElement>('[id="videoWiG"], .videoWiG'));

  if (
    titleNodes.length === 0 &&
    introNodes.length === 0 &&
    stepsReps.length === 0 &&
    videoNodes.length === 0
  ) {
    return false;
  }

  const resolvedTitle = itemData.title || itemData.buttonTitle || "Details";
  titleNodes.forEach((n) => setLeafTextContent(n, resolvedTitle));

  const cleanIntro = stripHtmlTags(itemData.intro || "");
  introNodes.forEach((n) => {
    setLeafTextContent(n, cleanIntro);
    setNodeExpanded(n, Boolean(cleanIntro));
  });

  // Extract up to 7 overview steps (OverviewT01..07 + Overview01..07)
  const extractedSteps: WhatsIncludedStepItem[] = [];
  for (let i = 1; i <= 7; i++) {
    const numKey = String(i).padStart(2, "0");
    const titleVal = String(itemData[\`overviewT\${numKey}\`] || itemData[\`OverviewT\${numKey}\`] || "").trim();
    const descVal = String(itemData[\`overview\${numKey}\`] || itemData[\`Overview\${numKey}\`] || "").trim();
    if (titleVal !== "" || descVal !== "") {
      extractedSteps.push({
        _id: \`step_\${itemData._id}_\${numKey}\`,
        title: stripHtmlTags(titleVal),
        description: descVal,
      });
    }
  }

  stepsReps.forEach((rep) => {
    if (extractedSteps.length > 0) {
      setNodeExpanded(rep, true);
      renderRepeaterItems(
        rep,
        extractedSteps,
        (rowEl, step) => {
          const tEl = rowEl.querySelector<HTMLElement>('[id="overviewTitle"], .overviewTitle');
          if (tEl) {
            if (step.title) {
              setLeafTextContent(tEl, step.title);
              setNodeExpanded(tEl, true);
            } else {
              setLeafTextContent(tEl, "");
              setNodeExpanded(tEl, false);
            }
          }
          const dEl = rowEl.querySelector<HTMLElement>('[id="overviewDescription"], .overviewDescription');
          if (dEl) {
            const bulletsHtml = formatTextToBulletsHtml(step.description);
            if (bulletsHtml) {
              dEl.innerHTML = bulletsHtml;
              setNodeExpanded(dEl, true);
            } else {
              dEl.innerHTML = "";
              setNodeExpanded(dEl, false);
            }
          }
        },
        "div"
      );
    } else {
      setNodeExpanded(rep, false);
    }
  });

  // Video handling (wix:video://v1/... or direct MP4 URL)
  const { src: videoUrl, poster } = resolveWixVideoUrls(itemData.video);
  if (videoUrl) {
    videoBoxes.forEach((box) => setNodeExpanded(box, true));
    videoNodes.forEach((vNode) => {
      setNodeExpanded(vNode, true);
      let vidEl: HTMLVideoElement | null =
        vNode instanceof HTMLVideoElement ? vNode : vNode.querySelector("video");
      if (!vidEl) {
        vidEl = doc.createElement("video");
        vidEl.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;";
        vNode.innerHTML = "";
        vNode.appendChild(vidEl);
      }
      vidEl.muted = true;
      vidEl.defaultMuted = true;
      vidEl.playsInline = true;
      vidEl.loop = true;
      vidEl.controls = true;
      if (poster) vidEl.poster = poster;
      if (vidEl.src !== videoUrl) {
        vidEl.src = videoUrl;
      }
      vidEl.play().catch(() => {});
    });
  } else {
    videoNodes.forEach((vNode) => {
      const vidEl = vNode instanceof HTMLVideoElement ? vNode : vNode.querySelector("video");
      if (vidEl) {
        try {
          vidEl.pause();
        } catch {}
      }
      setNodeExpanded(vNode, false);
    });
    videoBoxes.forEach((box) => setNodeExpanded(box, false));
  }

  // Reset scrollboxWiG to top just like Wix
  const scrollBoxes = Array.from(doc.querySelectorAll<HTMLElement>('[id="scrollboxWiG"], .scrollboxWiG'));
  scrollBoxes.forEach((sb) => {
    sb.scrollTop = 0;
  });

  return true;
}

/**
 * Universal openDetailedWiPopup (1:1 Wix fileWhatsIncludedG.js parity):
 * Saves returnBreadcrumb ("whatsIncludeState"), switches mainLightboxMsb -> "inclusionInfo",
 * and hydrates #titleWiG, #introWiG, #whatsIncludedStepsRep, #videoWiG as soon as State 2 mounts.
 */
export function openDetailedWiPopup(
  doc: Document,
  itemData: WhatsIncludedRow,
  breadcrumb = "whatsIncludeState"
): void {
  activeDetailedWiItem = itemData;
  try {
    window.sessionStorage.setItem("returnBreadcrumb", breadcrumb);
  } catch {}

  // Switch Container: Variants (mainLightboxMsb) to inclusionInfo (State 2)
  dispatchMsbState(doc, "inclusionInfo", "forward", "mainLightboxMsb");

  // Paint immediately if already mounted, plus retry across transition frames (halfDuration ~120-260ms)
  if (!paintDetailedWiDom(doc, itemData)) {
    const delays = [40, 140, 270, 420];
    delays.forEach((ms) => {
      setTimeout(() => {
        if (activeDetailedWiItem === itemData) {
          paintDetailedWiDom(doc, itemData);
        }
      }, ms);
    });
  }
}

export function returnFromDetailedWiPopup(doc: Document): void {
  let targetState = "whatsIncludeState";
  try {
    targetState = window.sessionStorage.getItem("returnBreadcrumb") || "whatsIncludeState";
  } catch {}
  activeDetailedWiItem = null;
  dispatchMsbState(doc, targetState, "backward", "mainLightboxMsb");
  setTimeout(() => {
    applyPendingWhatsIncludedDom(doc);
  }, 160);
}

function paintWhatsIncludedDom(
  doc: Document,
  safeType: "Interior" | "Exterior" | "Full",
  isClassic: boolean,
  interiorItems: WhatsIncludedRow[],
  exteriorItems: WhatsIncludedRow[]
): boolean {
  syncWhatsIncludedFlexAndNotice(doc, safeType, isClassic);

  const repInteriors = Array.from(
    doc.querySelectorAll<HTMLElement>('[id="repInterior"], [id="repFullInterior"], .repInterior, .repFullInterior')
  );
  const repExteriors = Array.from(
    doc.querySelectorAll<HTMLElement>('[id="repExterior"], [id="repFullExterior"], .repExterior, .repFullExterior')
  );
  if (repInteriors.length === 0 && repExteriors.length === 0) return false;

  repInteriors.forEach((repInterior) => {
    renderRepeaterItems(repInterior, interiorItems, (el, item) => {
      el.setAttribute("data-ecmd-wi-item-id", item._id);
      const btn = setRepeaterButtonLabel(
        el,
        "#buttonInterior, #buttonFullInterior, .buttonInterior, .buttonFullInterior",
        item.buttonTitle || item.title
      );
      btn.setAttribute("data-ecmd-wi-item-id", item._id);
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openDetailedWiPopup(doc, item, "whatsIncludeState");
      });
    });
  });

  repExteriors.forEach((repExterior) => {
    renderRepeaterItems(repExterior, exteriorItems, (el, item) => {
      el.setAttribute("data-ecmd-wi-item-id", item._id);
      const btn = setRepeaterButtonLabel(
        el,
        "#buttonExterior, #buttonFullExterior, .buttonExterior, .buttonFullExterior",
        item.buttonTitle || item.title
      );
      btn.setAttribute("data-ecmd-wi-item-id", item._id);
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openDetailedWiPopup(doc, item, "whatsIncludeState");
      });
    });
  });

  return true;
}

interface PendingWiPaint {
  safeType: "Interior" | "Exterior" | "Full";
  isClassic: boolean;
  interiorItems: WhatsIncludedRow[];
  exteriorItems: WhatsIncludedRow[];
}

let pendingWiPaint: PendingWiPaint | null = null;

export function applyPendingWhatsIncludedDom(doc?: Document | null): boolean {
  if (!doc) return false;
  if (activeDetailedWiItem) {
    paintDetailedWiDom(doc, activeDetailedWiItem);
  }
  if (!pendingWiPaint) return false;
  const { safeType, isClassic, interiorItems, exteriorItems } = pendingWiPaint;
  return paintWhatsIncludedDom(doc, safeType, isClassic, interiorItems, exteriorItems);
}

export async function openWhatsIncludedModal(
  doc: Document,
  pkg: ActiveWhatsIncludedPayload
): Promise<void> {
  const allData = await loadWhatsIncludedData();
  const safeLevel = String(pkg.packageLevel || "Classic").trim().toLowerCase();
  const safeType: "Interior" | "Exterior" | "Full" =
    pkg.detailType === "Interior" || pkg.detailType === "Exterior" ? pkg.detailType : "Full";
  const isClassic = safeLevel.includes("classic");

  lastTrackedDetailType = safeType;
  lastTrackedIsClassic = isClassic;
  activeDetailedWiItem = null;

  const inclusions = allData.filter((item) =>
    String(item.whatsIncluded || "").toLowerCase().includes(safeLevel)
  );

  const interiorItems = inclusions
    .filter((i) => String(i.detailType || "").includes("Interior"))
    .sort((a, b) => String(a.sort || "").localeCompare(String(b.sort || "")));

  const exteriorItems = inclusions
    .filter((i) => String(i.detailType || "").includes("Exterior"))
    .sort((a, b) => String(a.sort || "").localeCompare(String(b.sort || "")));

  pendingWiPaint = { safeType, isClassic, interiorItems, exteriorItems };

  // Ensure Container: Variants resets to whatsIncludeState (State 1) whenever modal opens fresh
  dispatchMsbState(doc, "whatsIncludeState", "backward", "mainLightboxMsb");

  const ev = new CustomEvent("ecmd-open-whats-included-modal", {
    detail: {
      modalId: "whatsIncludedModal",
      packageLevel: pkg.packageLevel,
      detailType: safeType,
      isClassic,
      interiorItems,
      exteriorItems,
    },
  });
  doc.defaultView?.dispatchEvent(ev);
  if (typeof window !== "undefined" && window !== doc.defaultView) {
    window.dispatchEvent(ev);
  }

  const painted = paintWhatsIncludedDom(doc, safeType, isClassic, interiorItems, exteriorItems);
  if (!painted) {
    [35, 120, 260].forEach((ms) => {
      setTimeout(() => {
        paintWhatsIncludedDom(doc, safeType, isClassic, interiorItems, exteriorItems);
      }, ms);
    });
  }
}

export function detectPackageFromCardOrTrigger(triggerEl: HTMLElement): ActiveWhatsIncludedPayload {
  const card = triggerEl.closest("[data-ecmd-package-level], .ecmd-package-card, [id='packageRep']") as HTMLElement | null;

  const rawLevel =
    card?.getAttribute("data-ecmd-package-level") ||
    card?.querySelector('[id="packageRepTitle"], .packageRepTitle')?.textContent?.split("-")[0]?.trim() ||
    "Classic";

  let rawScope =
    card?.getAttribute("data-ecmd-detail-type") ||
    card?.getAttribute("data-ecmd-active-scope") ||
    "";

  if (!rawScope && card) {
    const intBtn = card.querySelector('[id="packageRepInteriorButton"], .packageRepInteriorButton');
    const extBtn = card.querySelector('[id="packageRepExteriorButton"], .packageRepExteriorButton');
    const isPressed = (n: Element | null) =>
      Boolean(
        n &&
          (n.getAttribute("data-ecmd-selected") === "true" ||
            n.getAttribute("aria-pressed") === "true" ||
            n.querySelector('[data-ecmd-selected="true"], [aria-pressed="true"]'))
      );
    if (isPressed(intBtn)) rawScope = "Interior";
    else if (isPressed(extBtn)) rawScope = "Exterior";
    else rawScope = lastTrackedDetailType;
  }

  const normScope: "Interior" | "Exterior" | "Full" = /interior/i.test(rawScope)
    ? "Interior"
    : /exterior/i.test(rawScope)
      ? "Exterior"
      : "Full";

  return {
    packageLevel: rawLevel.trim() || "Classic",
    detailType: normScope,
  };
}

export function startWhatsIncludedDomEngine(doc?: Document | null): () => void {
  if (!doc) return () => {};

  void loadWhatsIncludedData();

  const onClick = (ev: MouseEvent) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;

    // Back button inside inclusionInfo -> return to whatsIncludeState
    if (
      target.closest(
        '[id="backButtonWiG"], .backButtonWiG, [id="wiBackBtn"], .wiBackBtn, [data-ecmd-wi-back]'
      )
    ) {
      ev.preventDefault();
      ev.stopPropagation();
      returnFromDetailedWiPopup(doc);
      return;
    }

    // Delegated fallback if an inclusion or add-on button with data-ecmd-wi-item-id was clicked
    const itemBtn = target.closest<HTMLElement>("[data-ecmd-wi-item-id]");
    if (itemBtn) {
      const itemId = itemBtn.getAttribute("data-ecmd-wi-item-id");
      if (itemId && cachedRows) {
        const hit = cachedRows.find((r) => r._id === itemId);
        if (hit) {
          ev.preventDefault();
          ev.stopPropagation();
          openDetailedWiPopup(doc, hit, "whatsIncludeState");
          return;
        }
      }
    }

    if (target.closest('[id="packageRepExteriorButton"], .packageRepExteriorButton, [id="scopeExteriorBtn"]')) {
      lastTrackedDetailType = "Exterior";
      if (pendingWiPaint) pendingWiPaint.safeType = "Exterior";
      syncWhatsIncludedFlexAndNotice(doc, "Exterior", lastTrackedIsClassic);
      return;
    }
    if (target.closest('[id="packageRepInteriorButton"], .packageRepInteriorButton, [id="scopeInteriorBtn"]')) {
      lastTrackedDetailType = "Interior";
      if (pendingWiPaint) pendingWiPaint.safeType = "Interior";
      syncWhatsIncludedFlexAndNotice(doc, "Interior", lastTrackedIsClassic);
      return;
    }
    if (target.closest('[id="packageRepFullButton"], .packageRepFullButton, [id="scopeFullBtn"]')) {
      lastTrackedDetailType = "Full";
      if (pendingWiPaint) pendingWiPaint.safeType = "Full";
      syncWhatsIncludedFlexAndNotice(doc, "Full", lastTrackedIsClassic);
      return;
    }

    const trigger = target.closest(
      '[id="packageRepWhatsIncluded"], .packageRepWhatsIncluded, [id="whatsIncludedBtn"], [data-ecmd-whats-included-trigger]'
    ) as HTMLElement | null;
    if (!trigger) return;
    const pkg = detectPackageFromCardOrTrigger(trigger);
    void openWhatsIncludedModal(doc, pkg);
  };

  doc.addEventListener("click", onClick, true);
  return () => doc.removeEventListener("click", onClick, true);
}
`;

fs.writeFileSync(path.join(srcDir, "lib", "ecmdWhatsIncludedEngine.ts"), wiEngineCode, "utf8");
console.log("1. Upgraded src/lib/ecmdWhatsIncludedEngine.ts with full fileWhatsIncludedG.js inclusionInfo parity");

// ============================================================================
// 2. Ensure EcmdMsbContainer triggers applyPendingWhatsIncludedDom right after
//    switching states so #titleWiG / #whatsIncludedStepsRep / #repFullInterior
//    paint synchronously the exact millisecond a Variant slot mounts!
// ============================================================================
const msbPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let msbSrc = fs.readFileSync(msbPath, "utf8").replace(/\r\n/g, "\n");

if (!msbSrc.includes("applyPendingWhatsIncludedDom")) {
  msbSrc =
    `import { applyPendingWhatsIncludedDom } from "../lib/ecmdWhatsIncludedEngine";\n` +
    msbSrc;

  msbSrc = msbSrc.replace(
    /const activeDef = cfg\.states\.find\(\(s\) => s\.id === currentState\) \|\| cfg\.states\[0\]!;/,
    `const activeDef = cfg.states.find((s) => s.id === currentState) || cfg.states[0]!;
  const rootDomRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const doc = rootDomRef.current?.ownerDocument || (typeof document !== "undefined" ? document : null);
    if (doc) applyPendingWhatsIncludedDom(doc);
  }, [activeDef.id]);`
  );

  msbSrc = msbSrc.replace(
    /<div\s*\n\s*id=\{id\?\.trim\(\) \|\| undefined\}/,
    `<div\n      ref={rootDomRef}\n      id={id?.trim() || undefined}`
  );

  fs.writeFileSync(msbPath, msbSrc, "utf8");
  console.log("2. Linked EcmdMsbContainer state switches to applyPendingWhatsIncludedDom() for instant 0-flicker slot hydration");
}

// ============================================================================
// 3. Log "Wix Parity Migration" (WPM) into Bootup Docs (AGENTS.md, CLAUDE.md,
//    and Workflow page if present) so every future session recognizes the term!
// ============================================================================
const wpmSection = `
## Named Workflow Term: \`Wix Parity Migration\` (\`WPM\`)

Whenever the user invokes **\`Wix Parity Migration\`** (or **\`WPM\`**) and names a feature, legacy Wix JS file (e.g., \`fileWhatsIncludedG.js\`, \`fileSummary.js\`), or Wix \`$w("#...")\` element IDs, execute this exact 3-step workflow:

1. **Plasmic Element IDs Table:** Extract and list every exact HTML \`id\` the user needs to assign on Plasmic elements/slots, paired with its expand/collapse and data role.
2. **1:1 Behavior & State Engine:** Port the exact Wix click handlers, \`Container: Variants\` (\`ecmd-msb-set-state\`) transitions, \`returnBreadcrumb\` navigation, bullet/HTML formatting, and conditional expand/collapse logic into TypeScript.
3. **CMS / Media Data Wiring:** Bind the matching CSV / Supabase columns in \`/data/wix-cms-exports/\` (automatically resolving \`wix:image://v1/...\` and \`wix:video://v1/...\` URIs).
`;

for (const docFile of ["AGENTS.md", "CLAUDE.md", "README.md"]) {
  const fullDocPath = path.join(hubRoot, docFile);
  if (fs.existsSync(fullDocPath)) {
    const cur = fs.readFileSync(fullDocPath, "utf8");
    if (!cur.includes("Wix Parity Migration")) {
      fs.writeFileSync(fullDocPath, cur.trimEnd() + "\n" + wpmSection, "utf8");
      console.log(`3a. Logged "Wix Parity Migration" (WPM) bootup protocol in ${docFile}`);
    }
  }
}

// Also surface WPM directly on the /workflow page if src/pages/Workflow*.tsx exists
const pagesDir = path.join(srcDir, "pages");
if (fs.existsSync(pagesDir)) {
  const wfFiles = fs.readdirSync(pagesDir).filter((f) => /workflow/i.test(f) && f.endsWith(".tsx"));
  for (const wf of wfFiles) {
    const wfPath = path.join(pagesDir, wf);
    let wfSrc = fs.readFileSync(wfPath, "utf8");
    if (!wfSrc.includes("Wix Parity Migration")) {
      // Inject a clean reference badge/banner before closing root or main container if straightforward
      const marker = "</main>";
      const bannerJsx = `
        <section style={{ marginTop: 20, padding: "14px 18px", borderRadius: 12, background: "rgba(20, 184, 166, 0.10)", border: "1px solid rgba(20, 184, 166, 0.38)" }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", color: "#14B8A6", textTransform: "uppercase" }}>
            Registered Bootup Term · WPM
          </div>
          <h3 style={{ margin: "4px 0 6px", fontSize: 16, fontWeight: 700, color: "#F8FAFC" }}>
            Wix Parity Migration (WPM)
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: "#CBD5E1", lineHeight: 1.5 }}>
            Invoke <strong>&ldquo;Wix Parity Migration&rdquo;</strong> (or <strong>&ldquo;WPM&rdquo;</strong>) + any legacy Wix JS file or <code>$w(&quot;#id&quot;)</code> element name to automatically generate: (1) Exact Plasmic HTML IDs to assign, (2) 1:1 TypeScript state/click/collapse behavior, and (3) CSV &amp; Wix media URI data binding.
          </p>
        </section>
      `;
      if (wfSrc.includes(marker)) {
        wfSrc = wfSrc.replace(marker, bannerJsx + "\n      " + marker);
        fs.writeFileSync(wfPath, wfSrc, "utf8");
        console.log(`3b. Added Wix Parity Migration (WPM) reference card to src/pages/${wf}`);
      }
    }
  }
}
