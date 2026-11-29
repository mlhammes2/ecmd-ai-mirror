export type StickToSide = "above" | "below";
export type StickToMode = "fixed-relative" | "flow-flush";

export interface StickToConfig {
  enabled?: boolean;
  side?: StickToSide;
  targetId?: string;
  gapPx?: number;
  mode?: StickToMode;
}

function resolveTargetElement(rawId?: string): HTMLElement | null {
  if (!rawId || typeof document === "undefined") return null;
  const cleanId = rawId.trim().replace(/^#/, "");
  if (!cleanId) return null;
  return document.getElementById(cleanId);
}

export function attachStickToTarget(
  anchoredEl: HTMLElement | null,
  config: StickToConfig
): () => void {
  if (!anchoredEl || !config.enabled || typeof window === "undefined") {
    return () => {};
  }

  const side: StickToSide = config.side === "below" ? "below" : "above";
  const gapPx = Number.isFinite(Number(config.gapPx)) ? Number(config.gapPx) : 0;
  const mode: StickToMode = config.mode ?? "fixed-relative";
  const targetEl = resolveTargetElement(config.targetId);

  if (!targetEl) return () => {};

  const syncPosition = () => {
    const targetRect = targetEl.getBoundingClientRect();
    const targetStyle = window.getComputedStyle(targetEl);
    const isTargetFixed = targetStyle.position === "fixed";

    if (mode === "fixed-relative" && isTargetFixed) {
      anchoredEl.style.position = "fixed";
      anchoredEl.style.left = `${Math.round(targetRect.left)}px`;
      anchoredEl.style.width = `${Math.round(targetRect.width)}px`;
      if (side === "above") {
        const bottomOffset = Math.max(0, Math.round(window.innerHeight - targetRect.top + gapPx));
        anchoredEl.style.bottom = `${bottomOffset}px`;
        anchoredEl.style.top = "auto";
      } else {
        const topOffset = Math.round(targetRect.bottom + gapPx);
        anchoredEl.style.top = `${topOffset}px`;
        anchoredEl.style.bottom = "auto";
      }
      return;
    }

    if (side === "above") {
      anchoredEl.style.marginBottom = `${gapPx}px`;
      anchoredEl.style.marginTop = "auto";
    } else {
      anchoredEl.style.marginTop = `${gapPx}px`;
    }
  };

  syncPosition();

  const observer =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => syncPosition())
      : null;
  observer?.observe(targetEl);
  observer?.observe(anchoredEl);
  window.addEventListener("resize", syncPosition);
  window.addEventListener("scroll", syncPosition, { passive: true });

  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", syncPosition);
    window.removeEventListener("scroll", syncPosition);
  };
}
