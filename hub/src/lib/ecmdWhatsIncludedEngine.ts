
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
export interface WhatsIncludedRow {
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
  const clean = csvText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const logicalLines: string[] = [];
  let buf = "";
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === '"') inQuotes = !inQuotes;
    if (ch === "\n" && !inQuotes) {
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
      return "";
    };
    rows.push({
      ...rec,
      _id: pick("_id", "ID", "id") || `wi_${r}`,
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

let lastTrackedDetailType: "Interior" | "Exterior" | "Full" = "Full";
let lastTrackedIsClassic = true;

function setNodesExpanded(doc: Document, selectors: string, expanded: boolean): void {
  const nodes = Array.from(doc.querySelectorAll<HTMLElement>(selectors));
  nodes.forEach((el) => {
    if (expanded) {
      el.style.removeProperty("display");
      el.removeAttribute("hidden");
      el.setAttribute("data-ecmd-collapsed", "false");
    } else {
      el.style.setProperty("display", "none", "important");
      el.setAttribute("hidden", "true");
      el.setAttribute("data-ecmd-collapsed", "true");
    }
  });
}

function resolveSideColumnTargets(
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
}

const templateCache = new WeakMap<HTMLElement, HTMLElement>();

function renderRepeaterItems<T>(
  container: HTMLElement,
  items: T[],
  populate: (itemEl: HTMLElement, data: T, index: number) => void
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
      setRepeaterButtonLabel(el, '#buttonInterior, #buttonFullInterior, .buttonInterior, .buttonFullInterior', item.buttonTitle || item.title);
    });
  });

  repExteriors.forEach((repExterior) => {
    renderRepeaterItems(repExterior, exteriorItems, (el, item) => {
      setRepeaterButtonLabel(el, '#buttonExterior, #buttonFullExterior, .buttonExterior, .buttonFullExterior', item.buttonTitle || item.title);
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
  if (!doc || !pendingWiPaint) return false;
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
    const retry = () => {
      if (!paintWhatsIncludedDom(doc, safeType, isClassic, interiorItems, exteriorItems)) {
        setTimeout(() => {
          paintWhatsIncludedDom(doc, safeType, isClassic, interiorItems, exteriorItems);
        }, 80);
      }
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(retry);
    else setTimeout(retry, 30);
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

    const trigger = target.closest('[id="packageRepWhatsIncluded"], .packageRepWhatsIncluded, [id="whatsIncludedBtn"], [data-ecmd-whats-included-trigger]') as HTMLElement | null;
    if (!trigger) return;
    const pkg = detectPackageFromCardOrTrigger(trigger);
    void openWhatsIncludedModal(doc, pkg);
  };

  doc.addEventListener("click", onClick, true);
  return () => doc.removeEventListener("click", onClick, true);
}
