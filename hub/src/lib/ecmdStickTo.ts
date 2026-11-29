export type StickToSide = "above" | "below";
export type StickToMode = "fixed-relative" | "sticky-relative" | "flow-flush";

export interface StickToConfig {
  enabled?: boolean;
  side?: StickToSide;
  targetId?: string;
  gapPx?: number;
  mode?: StickToMode;
  matchTargetWidth?: boolean;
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
  const side: StickToSide = config.side === "below" ? "below" : "above";
  const gapPx = Number.isFinite(Number(config.gapPx)) ? Number(config.gapPx) : 0;
  const mode: StickToMode = config.mode ?? "fixed-relative";
  const matchTargetWidth = Boolean(config.matchTargetWidth);
  const targetEl = resolveTargetElement(anchoredEl, config.targetId);

  if (!targetEl) return () => {};

  const prevInline = {
    position: anchoredEl.style.position,
    top: anchoredEl.style.top,
    bottom: anchoredEl.style.bottom,
    left: anchoredEl.style.left,
    width: anchoredEl.style.width,
    transform: anchoredEl.style.transform,
    zIndex: anchoredEl.style.zIndex,
    marginTop: anchoredEl.style.marginTop,
    marginBottom: anchoredEl.style.marginBottom,
  };

  const syncPosition = () => {
    const targetRect = targetEl.getBoundingClientRect();
    const targetStyle = win.getComputedStyle(targetEl);
    const isTargetFixed = targetStyle.position === "fixed";
    const targetHeight = Math.max(0, Math.round(targetRect.height));

    if (mode === "flow-flush") {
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
        anchoredEl.style.width = `${Math.round(targetRect.width)}px`;
      } else {
        const centerX = Math.round(targetRect.left + targetRect.width / 2);
        anchoredEl.style.left = `${centerX}px`;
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

    // Sticky-relative: preserves own width (e.g. 720px) & horizontal alignment across all artboards!
    anchoredEl.style.position = "sticky";
    anchoredEl.style.zIndex = prevInline.zIndex || "40";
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
    anchoredEl.style.width = prevInline.width;
    anchoredEl.style.transform = prevInline.transform;
    anchoredEl.style.zIndex = prevInline.zIndex;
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
    const sideAttr = (el.getAttribute("data-ecmd-stick-side") || "above").trim().toLowerCase();
    const side: StickToSide = sideAttr === "below" ? "below" : "above";
    const gapPx = Number(el.getAttribute("data-ecmd-stick-gap") || 0) || 0;
    const modeAttr = (el.getAttribute("data-ecmd-stick-mode") || "fixed-relative").trim() as StickToMode;
    const matchWidth = el.getAttribute("data-ecmd-stick-match-width") === "true";
    const targetId = rawTarget === "true" ? "siteFooter" : rawTarget;
    const sig = `${targetId}|${side}|${gapPx}|${modeAttr}|${matchWidth}`;
    const existing = declarativeStickRegistry.get(el);
    if (existing && existing.sig === sig) return;
    existing?.cleanup();
    const cleanup = attachStickToTarget(el, {
      enabled: true,
      side,
      targetId,
      gapPx,
      mode: modeAttr,
      matchTargetWidth: matchWidth,
    });
    declarativeStickRegistry.set(el, { sig, cleanup });
  });
}
