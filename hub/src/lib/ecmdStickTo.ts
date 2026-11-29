export type StickToSide = "above" | "below";
export type StickToMode = "fixed-relative" | "sticky-relative" | "flow-flush";
export type StickToAlign = "keep" | "left" | "center" | "right";

export interface StickToConfig {
  enabled?: boolean | undefined;
  side?: StickToSide | undefined;
  align?: StickToAlign | undefined;
  targetId?: string | undefined;
  gapPx?: number | undefined;
  edgeOffsetPx?: number | undefined;
  mode?: StickToMode | undefined;
  matchTargetWidth?: boolean | undefined;
}

export function normalizeStickSide(raw?: string | null): StickToSide {
  const s = String(raw || "").trim().toLowerCase();
  if (s === "below" || s === "bellow" || s === "bottom" || s === "under" || s === "after" || s === "down") {
    return "below";
  }
  return "above";
}

export function normalizeStickAlign(raw?: string | null): StickToAlign {
  const a = String(raw || "").trim().toLowerCase();
  if (a === "right" || a === "end" || a === "flex-end") return "right";
  if (a === "left" || a === "start" || a === "flex-start") return "left";
  if (a === "center" || a === "middle") return "center";
  return "keep";
}

export function normalizeStickMode(raw?: string | null): StickToMode {
  const m = String(raw || "").trim().toLowerCase();
  if (m === "sticky" || m === "sticky-relative") return "sticky-relative";
  if (m === "flow" || m === "flush" || m === "flow-flush") return "flow-flush";
  return "fixed-relative";
}

/**
 * Parses shorthand in data-ecmd-stick-to:
 *   - "siteFooter"                 -> { targetId: "siteFooter" }
 *   - "siteFooter:right"           -> { targetId: "siteFooter", shorthandAlign: "right" }
 *   - "above:siteFooter:right:0"   -> { side: "above", targetId: "siteFooter", shorthandAlign: "right", shorthandGap: 0 }
 *   - "below:header:8"             -> { side: "below", targetId: "header", shorthandGap: 8 }
 */
export function parseStickShorthand(raw: string): {
  targetId: string;
  shorthandSide?: StickToSide | undefined;
  shorthandAlign?: StickToAlign | undefined;
  shorthandGap?: number | undefined;
} {
  const tokens = raw.split(":").map((p) => p.trim()).filter(Boolean);
  if (tokens.length === 0) return { targetId: "siteFooter" };
  let targetId = "";
  let shorthandSide: StickToSide | undefined;
  let shorthandAlign: StickToAlign | undefined;
  let shorthandGap: number | undefined;

  for (const tok of tokens) {
    const low = tok.toLowerCase();
    if (/^(above|abvoe|top|up|over|before|below|bellow|bottom|under|after|down)$/.test(low)) {
      shorthandSide = normalizeStickSide(low);
    } else if (/^(left|start|center|middle|right|end)$/.test(low)) {
      shorthandAlign = normalizeStickAlign(low);
    } else if (/^-?\d+(\.\d+)?$/.test(low)) {
      shorthandGap = Number(low);
    } else if (low === "true") {
      if (!targetId) targetId = "siteFooter";
    } else if (!targetId) {
      targetId = tok;
    }
  }
  if (!targetId) targetId = shorthandSide === "below" ? "header" : "siteFooter";
  return { targetId, shorthandSide, shorthandAlign, shorthandGap };
}

function resolveTargetElement(anchoredEl: HTMLElement, rawId?: string): HTMLElement | null {
  const doc = anchoredEl.ownerDocument || (typeof document !== "undefined" ? document : null);
  if (!doc) return null;
  const cleanId = (rawId || "").trim().replace(/^[#.]/, "");
  const artboardScope =
    anchoredEl.closest<HTMLElement>("[data-plasmic-page], .__wab_root") || doc.body;

  if (cleanId) {
    const scoped = artboardScope.querySelector<HTMLElement>(`[id="${cleanId}"], .${cleanId}`);
    if (scoped && scoped !== anchoredEl) return scoped;
    const byId = doc.getElementById(cleanId);
    if (byId && byId !== anchoredEl) return byId;
  }
  if (!cleanId || /^(sitefooter|footer)$/i.test(cleanId)) {
    const fallbackFooter = artboardScope.querySelector<HTMLElement>(
      '[id="siteFooter"], [id="Footer"], footer, [data-plasmic-name*="Footer" i]'
    );
    if (fallbackFooter && fallbackFooter !== anchoredEl) return fallbackFooter;
  }
  if (/^(siteheader|header)$/i.test(cleanId)) {
    const fallbackHeader = artboardScope.querySelector<HTMLElement>(
      '[id="siteHeader"], [id="Header"], header, [data-plasmic-name*="Header" i]'
    );
    if (fallbackHeader && fallbackHeader !== anchoredEl) return fallbackHeader;
  }
  return null;
}

export function attachStickToTarget(
  anchoredEl: HTMLElement | null,
  config: StickToConfig
): () => void {
  if (!anchoredEl || !config.enabled || typeof window === "undefined") {
    return () => {};
  }

  const win = anchoredEl.ownerDocument?.defaultView || window;
  const side: StickToSide = normalizeStickSide(config.side);
  const align: StickToAlign = normalizeStickAlign(config.align);
  const gapPx = Number.isFinite(Number(config.gapPx)) ? Number(config.gapPx) : 0;
  const edgeOffsetPx = Number.isFinite(Number(config.edgeOffsetPx)) ? Number(config.edgeOffsetPx) : 0;
  const mode: StickToMode = normalizeStickMode(config.mode);
  const matchTargetWidth = Boolean(config.matchTargetWidth);
  const targetEl = resolveTargetElement(anchoredEl, config.targetId);

  if (!targetEl) return () => {};

  const prevInline = {
    position: anchoredEl.style.position,
    top: anchoredEl.style.top,
    bottom: anchoredEl.style.bottom,
    left: anchoredEl.style.left,
    right: anchoredEl.style.right,
    width: anchoredEl.style.width,
    transform: anchoredEl.style.transform,
    zIndex: anchoredEl.style.zIndex,
    alignSelf: anchoredEl.style.alignSelf,
    marginLeft: anchoredEl.style.marginLeft,
    marginRight: anchoredEl.style.marginRight,
    marginTop: anchoredEl.style.marginTop,
    marginBottom: anchoredEl.style.marginBottom,
  };

  const applyFlowHorizontalAlign = () => {
    if (align === "right") {
      anchoredEl.style.alignSelf = "flex-end";
      anchoredEl.style.marginLeft = "auto";
      anchoredEl.style.marginRight = `${edgeOffsetPx}px`;
    } else if (align === "left") {
      anchoredEl.style.alignSelf = "flex-start";
      anchoredEl.style.marginLeft = `${edgeOffsetPx}px`;
      anchoredEl.style.marginRight = "auto";
    } else if (align === "center") {
      anchoredEl.style.alignSelf = "center";
      anchoredEl.style.marginLeft = "auto";
      anchoredEl.style.marginRight = "auto";
    }
  };

  const syncPosition = () => {
    const targetRect = targetEl.getBoundingClientRect();
    const targetStyle = win.getComputedStyle(targetEl);
    const isTargetFixed = targetStyle.position === "fixed";
    const targetHeight = Math.max(0, Math.round(targetRect.height));

    if (mode === "flow-flush") {
      applyFlowHorizontalAlign();
      if (side === "above") {
        anchoredEl.style.marginBottom = `${gapPx}px`;
        anchoredEl.style.marginTop = "auto";
      } else {
        anchoredEl.style.marginTop = `${gapPx}px`;
      }
      return;
    }

    if (mode === "fixed-relative" && isTargetFixed) {
      anchoredEl.style.position = "fixed";
      anchoredEl.style.zIndex = prevInline.zIndex || "45";
      if (matchTargetWidth) {
        anchoredEl.style.left = `${Math.round(targetRect.left)}px`;
        anchoredEl.style.right = "auto";
        anchoredEl.style.width = `${Math.round(targetRect.width)}px`;
        anchoredEl.style.transform = "";
      } else if (align === "right") {
        const rightDist = Math.max(0, Math.round(win.innerWidth - targetRect.right + edgeOffsetPx));
        anchoredEl.style.right = `${rightDist}px`;
        anchoredEl.style.left = "auto";
        anchoredEl.style.transform = "";
      } else if (align === "left") {
        anchoredEl.style.left = `${Math.round(targetRect.left + edgeOffsetPx)}px`;
        anchoredEl.style.right = "auto";
        anchoredEl.style.transform = "";
      } else {
        const centerX = Math.round(targetRect.left + targetRect.width / 2);
        anchoredEl.style.left = `${centerX}px`;
        anchoredEl.style.right = "auto";
        anchoredEl.style.transform = "translateX(-50%)";
      }
      if (side === "above") {
        const bottomOffset = Math.max(0, Math.round(win.innerHeight - targetRect.top + gapPx));
        anchoredEl.style.bottom = `${bottomOffset}px`;
        anchoredEl.style.top = "auto";
      } else {
        const topOffset = Math.round(targetRect.bottom + gapPx);
        anchoredEl.style.top = `${topOffset}px`;
        anchoredEl.style.bottom = "auto";
      }
      return;
    }

    // Sticky-relative: docks ONLY this child right/left/center inside its flex/grid parent without affecting siblings!
    anchoredEl.style.position = "sticky";
    anchoredEl.style.zIndex = prevInline.zIndex || "40";
    applyFlowHorizontalAlign();
    if (side === "above") {
      anchoredEl.style.bottom = `${Math.max(0, targetHeight + gapPx)}px`;
      anchoredEl.style.top = "auto";
    } else {
      anchoredEl.style.top = `${Math.max(0, targetHeight + gapPx)}px`;
      anchoredEl.style.bottom = "auto";
    }
  };

  syncPosition();

  const observer =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => syncPosition())
      : null;
  observer?.observe(targetEl);
  observer?.observe(anchoredEl);
  win.addEventListener("resize", syncPosition);
  win.addEventListener("scroll", syncPosition, { passive: true });

  return () => {
    observer?.disconnect();
    win.removeEventListener("resize", syncPosition);
    win.removeEventListener("scroll", syncPosition);
    anchoredEl.style.position = prevInline.position;
    anchoredEl.style.top = prevInline.top;
    anchoredEl.style.bottom = prevInline.bottom;
    anchoredEl.style.left = prevInline.left;
    anchoredEl.style.right = prevInline.right;
    anchoredEl.style.width = prevInline.width;
    anchoredEl.style.transform = prevInline.transform;
    anchoredEl.style.zIndex = prevInline.zIndex;
    anchoredEl.style.alignSelf = prevInline.alignSelf;
    anchoredEl.style.marginLeft = prevInline.marginLeft;
    anchoredEl.style.marginRight = prevInline.marginRight;
    anchoredEl.style.marginTop = prevInline.marginTop;
    anchoredEl.style.marginBottom = prevInline.marginBottom;
  };
}

const declarativeStickRegistry = new WeakMap<HTMLElement, { sig: string; cleanup: () => void }>();

export function syncDeclarativeStickToAttributes(doc: Document): void {
  const nodes = doc.querySelectorAll<HTMLElement>(
    "[data-ecmd-stick-to], [data-ecmd-stick-target]"
  );
  nodes.forEach((el) => {
    if (el.classList.contains("ecmd-stick-to-root")) return;
    const rawTarget = (
      el.getAttribute("data-ecmd-stick-to") ||
      el.getAttribute("data-ecmd-stick-target") ||
      ""
    ).trim();
    if (!rawTarget || rawTarget === "false" || rawTarget === "off") {
      const prev = declarativeStickRegistry.get(el);
      if (prev) {
        prev.cleanup();
        declarativeStickRegistry.delete(el);
      }
      return;
    }

    const parsed = parseStickShorthand(rawTarget);
    const explicitSide = el.getAttribute("data-ecmd-stick-side");
    const explicitAlign = el.getAttribute("data-ecmd-stick-align");
    const explicitGap = el.getAttribute("data-ecmd-stick-gap");
    const explicitMode = el.getAttribute("data-ecmd-stick-mode");

    const side: StickToSide = explicitSide
      ? normalizeStickSide(explicitSide)
      : (parsed.shorthandSide ?? (/header/i.test(parsed.targetId) ? "below" : "above"));
    const align: StickToAlign = explicitAlign
      ? normalizeStickAlign(explicitAlign)
      : (parsed.shorthandAlign ?? "keep");
    const gapPx = explicitGap !== null && explicitGap.trim() !== ""
      ? (Number(explicitGap) || 0)
      : (parsed.shorthandGap ?? 0);
    const mode: StickToMode = normalizeStickMode(explicitMode);
    const matchWidth = el.getAttribute("data-ecmd-stick-match-width") === "true";

    if (el.getAttribute("data-ecmd-stick-side") !== side) {
      el.setAttribute("data-ecmd-stick-side", side);
    }
    if (align !== "keep" && el.getAttribute("data-ecmd-stick-align") !== align) {
      el.setAttribute("data-ecmd-stick-align", align);
    }
    if (el.getAttribute("data-ecmd-stick-gap") !== String(gapPx)) {
      el.setAttribute("data-ecmd-stick-gap", String(gapPx));
    }
    if (!explicitMode) {
      el.setAttribute("data-ecmd-stick-mode", mode);
    }

    const sig = `${parsed.targetId}|${side}|${align}|${gapPx}|${mode}|${matchWidth}`;
    const existing = declarativeStickRegistry.get(el);
    if (existing && existing.sig === sig) return;
    existing?.cleanup();
    const cleanup = attachStickToTarget(el, {
      enabled: true,
      side,
      align,
      targetId: parsed.targetId,
      gapPx,
      mode,
      matchTargetWidth: matchWidth,
    });
    declarativeStickRegistry.set(el, { sig, cleanup });
  });
}
