import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Write src/lib/ecmdWhatsIncludedEngine.ts (with modal-open timing & clicks held off)
// ============================================================================
const engineCode = `export interface WhatsIncludedRow {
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
      return "";
    };
    rows.push({
      ...rec,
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
    (root.querySelector(\`#\${buttonId}\`) as HTMLElement | null) ||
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
  interiorItems: WhatsIncludedRow[],
  exteriorItems: WhatsIncludedRow[],
  combinedNotices: string
): boolean {
  const repInterior = doc.getElementById("repFullInterior");
  const repExterior = doc.getElementById("repFullExterior");
  const noticeEl = doc.getElementById("noticeWhatsIncluded");
  if (!repInterior && !repExterior && !noticeEl) return false;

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

  if (noticeEl) {
    const innerTextTarget =
      (noticeEl.querySelector("[data-ecmd-notice-text], p, span, div") as HTMLElement | null) || noticeEl;
    if (combinedNotices) {
      innerTextTarget.textContent = combinedNotices;
      setVisible(noticeEl, true);
    } else {
      innerTextTarget.textContent = "";
      setVisible(noticeEl, false);
    }
  }
  return true;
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
  ).join("\\n\\n");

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
`;

fs.writeFileSync(path.join(srcDir, "lib", "ecmdWhatsIncludedEngine.ts"), engineCode, "utf8");
console.log("1. Wrote src/lib/ecmdWhatsIncludedEngine.ts (clicks held off, modal-open timing wired)");

// ============================================================================
// 2. Wire startWhatsIncludedDomEngine into src/lib/ecmdPackagesEngine.ts
// ============================================================================
const pkgEngPath = path.join(srcDir, "lib", "ecmdPackagesEngine.ts");
let pkgEng = fs.readFileSync(pkgEngPath, "utf8").replace(/\r\n/g, "\n");
if (!pkgEng.includes("startWhatsIncludedDomEngine")) {
  pkgEng = pkgEng.replace(
    /import \{ autoHealPackageScopeButtons \} from "\.\.\/components\/EcmdPackagesRepeater";/,
    `import { autoHealPackageScopeButtons } from "../components/EcmdPackagesRepeater";\nimport { startWhatsIncludedDomEngine } from "./ecmdWhatsIncludedEngine";`
  );
  pkgEng = pkgEng.replace(
    /const obs = new MutationObserver\(\(\) => heal\(\)\);\s*\n\s*obs\.observe\(doc\.body, \{ childList: true, subtree: true \}\);\s*\n\s*return \(\) => obs\.disconnect\(\);/,
    `const stopWi = startWhatsIncludedDomEngine(doc);\n  const obs = new MutationObserver(() => heal());\n  obs.observe(doc.body, { childList: true, subtree: true });\n  return () => {\n    stopWi();\n    obs.disconnect();\n  };`
  );
  fs.writeFileSync(pkgEngPath, pkgEng, "utf8");
  console.log("2. Wired startWhatsIncludedDomEngine into src/lib/ecmdPackagesEngine.ts");
}

// ============================================================================
// 3. Wire EcmdModalShell.tsx so #whatsIncludedModal opens on `ecmd-open-whats-included-modal`
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

if (!shellSrc.includes("ecmd-open-whats-included-modal")) {
  const openStateMatch = shellSrc.match(/const\s*\[\s*(\w+)\s*,\s*(set\w+)\s*\]\s*=\s*useState(?:<boolean>)?\(/);
  if (openStateMatch) {
    const setter = openStateMatch[2];
    const listenerBlock = `
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOpenWi = (e: Event) => {
      const ce = e as CustomEvent;
      const targetId = String(ce.detail?.modalId || "whatsIncludedModal").trim();
      const myId = String((props as any)?.id || (props as any)?.modalId || "").trim();
      const isMatch =
        myId === targetId ||
        Boolean(document.getElementById(targetId) && !myId);
      if (isMatch) {
        ${setter}(true);
      }
    };
    window.addEventListener("ecmd-open-whats-included-modal", onOpenWi);
    return () => window.removeEventListener("ecmd-open-whats-included-modal", onOpenWi);
  }, []);
`;
    const insertAfter = shellSrc.indexOf("\n", shellSrc.indexOf(openStateMatch[0])) + 1;
    shellSrc = shellSrc.slice(0, insertAfter) + listenerBlock + shellSrc.slice(insertAfter);
    fs.writeFileSync(shellPath, shellSrc, "utf8");
    console.log(`3. Wired ecmd-open-whats-included-modal listener into EcmdModalShell.tsx (using ${setter})`);
  } else {
    console.log("3. Note: Could not auto-detect open state setter in EcmdModalShell.tsx");
  }
}
