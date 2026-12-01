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

function setVisible(el: Element | null, show: boolean): void {
  if (!(el instanceof HTMLElement)) return;
  el.style.display = show ? "" : "none";
  el.setAttribute("data-ecmd-collapsed", show ? "false" : "true");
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

function setRepeaterButtonLabel(root: HTMLElement, buttonId: string, label: string): HTMLElement {
  const btn =
    (root.querySelector(`#${buttonId}`) as HTMLElement | null) ||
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


// ECMD_WI_FLEX_AND_CLASSIC_NOTICE_SYNC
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

function paintWhatsIncludedDom(
  doc: Document,
  safeType: "Interior" | "Exterior" | "Full",
  interiorItems: WhatsIncludedRow[],
  exteriorItems: WhatsIncludedRow[],
  combinedNotices: string
): boolean {
  syncWhatsIncludedFlexAndNotice(doc, safeType, lastTrackedIsClassic);
  const repInterior = (doc.getElementById("repInterior") || doc.getElementById("repFullInterior"));
  const repExterior = (doc.getElementById("repExterior") || doc.getElementById("repFullExterior"));
    if (!repInterior && !repExterior) return false;

  const interiorFlex = doc.getElementById("interiorFlexItem");
  const exteriorFlex = doc.getElementById("exteriorFlexItem");
  if (safeType === "Interior") {
    setVisible(interiorFlex, true);
    setVisible(exteriorFlex, false);
  } else if (safeType === "Exterior") {
    setVisible(interiorFlex, false);
    setVisible(exteriorFlex, true);
  } else {
    setVisible(interiorFlex, true);
    setVisible(exteriorFlex, true);
  }

  // Populate Interior & Exterior repeaters (item clicks intentionally held off until detailed UI is built)
  if (repInterior) {
    renderRepeaterItems(repInterior, interiorItems, (el, item) => {
      setRepeaterButtonLabel(el, "buttonFullInterior", item.buttonTitle || item.title);
    });
  }

  if (repExterior) {
    renderRepeaterItems(repExterior, exteriorItems, (el, item) => {
      setRepeaterButtonLabel(el, "buttonFullExterior", item.buttonTitle || item.title);
    });
  }

    return true;
}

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
}

export async function openWhatsIncludedModal(
  doc: Document,
  pkg: ActiveWhatsIncludedPayload
): Promise<void> {
  const allData = await loadWhatsIncludedData();
  const safeLevel = String(pkg.packageLevel || "Classic").trim().toLowerCase();
  const safeType = pkg.detailType || "Full";

  const inclusions = allData.filter((item) =>
    String(item.whatsIncluded || "").toLowerCase().includes(safeLevel)
  );

  const interiorItems = inclusions
    .filter((i) => String(i.detailType || "").includes("Interior"))
    .sort((a, b) => String(a.sort || "").localeCompare(String(b.sort || "")));

  const exteriorItems = inclusions
    .filter((i) => String(i.detailType || "").includes("Exterior"))
    .sort((a, b) => String(a.sort || "").localeCompare(String(b.sort || "")));

  const activeInclusions =
    safeType === "Interior"
      ? [...interiorItems]
      : safeType === "Exterior"
        ? [...exteriorItems]
        : [...interiorItems, ...exteriorItems];

  const combinedNotices = Array.from(
    new Set(
      activeInclusions
        .map((item) => String(item.notice || "").trim())
        .filter(Boolean)
    )
  ).join("\n\n");

  pendingWiPaint = { safeType, interiorItems, exteriorItems, combinedNotices };

  // 1. Open #whatsIncludedModal first so its portal/children mount if currently closed
  const ev = new CustomEvent("ecmd-open-whats-included-modal", {
    detail: {
      modalId: "whatsIncludedModal",
      packageLevel: pkg.packageLevel,
      detailType: safeType,
      interiorItems,
      exteriorItems,
      combinedNotices,
    },
  });
  doc.defaultView?.dispatchEvent(ev);
  if (typeof window !== "undefined" && window !== doc.defaultView) {
    window.dispatchEvent(ev);
  }

  // 2. Paint immediately + retry after next frame in case the modal just mounted
  const painted = paintWhatsIncludedDom(doc, safeType, interiorItems, exteriorItems, combinedNotices);
  if (!painted) {
    const retry = () => {
      if (!paintWhatsIncludedDom(doc, safeType, interiorItems, exteriorItems, combinedNotices)) {
        setTimeout(() => {
          paintWhatsIncludedDom(doc, safeType, interiorItems, exteriorItems, combinedNotices);
        }, 80);
      }
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(retry);
    else setTimeout(retry, 30);
  }
}

function detectPackageFromTrigger(triggerEl: HTMLElement): ActiveWhatsIncludedPayload {
  const card = triggerEl.closest(".ecmd-package-card, [data-ecmd-package-level]") as HTMLElement | null;
  const rawLevel =
    card?.getAttribute("data-ecmd-package-level") ||
    card?.querySelector("#packageRepTitle")?.textContent?.split("-")[0]?.trim() ||
    "Classic";

  const rawScope =
    card?.getAttribute("data-ecmd-active-scope") ||
    card?.querySelector('[data-ecmd-scope][data-ecmd-selected="true"], [data-ecmd-scope][aria-pressed="true"]')?.getAttribute("data-ecmd-scope") ||
    "Full";

  const normScope = /interior/i.test(rawScope)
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

  // Pre-load What's Included CSV quietly in the background on boot
  void loadWhatsIncludedData();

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
  doc.addEventListener("click", onTabClick, true);

  const onClick = (ev: MouseEvent) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    const trigger = target.closest("#packageRepWhatsIncluded, [data-ecmd-whats-included-trigger]") as HTMLElement | null;
    if (!trigger) return;
    ev.preventDefault();
    ev.stopPropagation();
    const pkg = detectPackageFromTrigger(trigger);
    void openWhatsIncludedModal(doc, pkg);
  };

  doc.addEventListener("click", onClick, true);
  return () => doc.removeEventListener("click", onClick, true);
}
