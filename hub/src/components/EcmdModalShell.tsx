import React, { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DataProvider } from "@plasmicapp/loader-react";

export type ShellPlacementMode = "centered" | "near-trigger";
export type ShellAnchorSide = "auto" | "below" | "above";
export type ShellAnchorAlign = "left" | "center" | "right";

export interface ShellPositionConfig {
  placementMode?: ShellPlacementMode;
  side?: ShellAnchorSide;
  align?: ShellAnchorAlign;
  gapPx?: number;
  offsetX?: number;
  offsetY?: number;
  fixedBreakout?: boolean;
}

export interface ShellCardFrameConfig {
  maxWidth?: string | number;
  maxHeight?: string | number;
  padding?: string | number;
  borderRadius?: string | number;
  cardBackground?: string;
  cardBorderColor?: string;
  cardShadow?: string;
  themeGroup?: string;
}

export interface ShellBackdropDismissConfig {
  showBackdrop?: boolean;
  dimBackdrop?: boolean;
  dimOpacity?: number;
  blurBackdrop?: boolean;
  backdropBlurPx?: number;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
}

export interface EcmdModalShellProps {
  modalId?: string;
  previewOpen?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  hideTrigger?: boolean;
  triggerWidth?: string | number;
  triggerHeight?: string | number;
  cardWidth?: string | number;
  cardHeight?: string | number;
  placementMode?: ShellPlacementMode;
  positionSettings?: ShellPositionConfig | string;
  cardFrameSettings?: ShellCardFrameConfig | string;
  backdropDismissSettings?: ShellBackdropDismissConfig | string;
  trigger?: ReactNode;
  children?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export function normalizeModalCssSize(
  val: string | number | undefined,
  fallback: string
): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? `${val}px` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    const low = trimmed.toLowerCase();
    if (low === "stretch" || low === "fill") return "100%";
    if (
      low === "auto" ||
      low === "max-content" ||
      low === "min-content" ||
      low === "fit-content" ||
      low.startsWith("clamp(") ||
      low.startsWith("min(") ||
      low.startsWith("max(") ||
      low.startsWith("calc(")
    ) {
      return trimmed;
    }
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) return `${trimmed}px`;
    if (/^-?\d+(\.\d+)?(px|%|vw|vh|dvh|svh|lvh|rem|em|ch)$/i.test(trimmed)) {
      return trimmed;
    }
    return trimmed;
  }
  return fallback;
}

function parseJsonOrObject<T extends object>(raw: T | string | undefined): Partial<T> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Partial<T>;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Partial<T>) : {};
  } catch {
    return {};
  }
}

function isStudioDesignCanvas(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const href = window.location.href || "";
    if (href.includes("/preview") || href.includes("preview=true")) return false;
    return (
      window.location.hostname.includes("plasmic") ||
      window.location.pathname.includes("plasmic-host") ||
      window.parent !== window
    );
  } catch {
    return false;
  }
}

export function EcmdModalShell({
  modalId = "ecmdModalShell",
  previewOpen = false,
  open,
  defaultOpen = false,
  hideTrigger = false,
  triggerWidth = "auto",
  triggerHeight = "auto",
  cardWidth = "min(560px, 92vw)",
  cardHeight = "auto",
  placementMode = "centered",
  positionSettings,
  cardFrameSettings,
  backdropDismissSettings,
  trigger,
  children,
  onOpenChange,
  className = "",
  style,
}: EcmdModalShellProps) {
  const posCfg = useMemo(() => parseJsonOrObject<ShellPositionConfig>(positionSettings), [positionSettings]);
  const frameCfg = useMemo(() => parseJsonOrObject<ShellCardFrameConfig>(cardFrameSettings), [cardFrameSettings]);
  const bdCfg = useMemo(() => parseJsonOrObject<ShellBackdropDismissConfig>(backdropDismissSettings), [backdropDismissSettings]);

  const resolvedPlacement: ShellPlacementMode = posCfg.placementMode ?? placementMode;
  const side: ShellAnchorSide = posCfg.side ?? "auto";
  const align: ShellAnchorAlign = posCfg.align ?? "center";
  const gapPx = Number.isFinite(Number(posCfg.gapPx)) ? Number(posCfg.gapPx) : 8;
  const offsetX = Number.isFinite(Number(posCfg.offsetX)) ? Number(posCfg.offsetX) : 0;
  const offsetY = Number.isFinite(Number(posCfg.offsetY)) ? Number(posCfg.offsetY) : 0;

  const resolvedCardWidth = normalizeModalCssSize(cardWidth, "min(560px, 92vw)");
  const resolvedCardHeight = normalizeModalCssSize(cardHeight, "auto");
  const resolvedMaxWidth = normalizeModalCssSize(frameCfg.maxWidth, "94vw");
  const resolvedMaxHeight = normalizeModalCssSize(frameCfg.maxHeight, "86dvh");
  const resolvedPadding = normalizeModalCssSize(frameCfg.padding, "18px");
  const resolvedRadius = normalizeModalCssSize(frameCfg.borderRadius, "14px");
  const cardBackground = frameCfg.cardBackground ?? "rgba(11, 21, 32, 0.94)";
  const cardBorderColor = frameCfg.cardBorderColor ?? "rgba(20, 184, 166, 0.35)";
  const cardShadow = frameCfg.cardShadow ?? "0 24px 60px rgba(0, 0, 0, 0.55)";
  const themeGroup = frameCfg.themeGroup && frameCfg.themeGroup !== "none" ? frameCfg.themeGroup : "";

  const resolvedTriggerWidth = normalizeModalCssSize(triggerWidth, "auto");
  const resolvedTriggerHeight = normalizeModalCssSize(triggerHeight, "auto");

  const showBackdrop = bdCfg.showBackdrop ?? (resolvedPlacement === "centered");
  const dimBackdrop = bdCfg.dimBackdrop ?? (resolvedPlacement === "centered");
  const dimOpacity = Number.isFinite(Number(bdCfg.dimOpacity)) ? Number(bdCfg.dimOpacity) : 0.65;
  const blurBackdrop = bdCfg.blurBackdrop ?? false;
  const backdropBlurPx = Number.isFinite(Number(bdCfg.backdropBlurPx)) ? Number(bdCfg.backdropBlurPx) : 4;
  const closeOnBackdropClick = bdCfg.closeOnBackdropClick ?? true;
  const closeOnEscape = bdCfg.closeOnEscape ?? true;
  const showCloseButton = bdCfg.showCloseButton ?? true;

  const [internalOpen, setInternalOpen] = useState<boolean>(defaultOpen);
  const [triggerPayload, setTriggerPayload] = useState<any>(null);
  const [anchorPos, setAnchorPos] = useState<{ top: number; left: number } | null>(null);

  const triggerHostRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const activeAnchorElRef = useRef<HTMLElement | null>(null);

  const isControlled = typeof open === "boolean";
  const studioPreviewActive = Boolean(previewOpen && isStudioDesignCanvas());
  const isOpen = studioPreviewActive || (isControlled ? Boolean(open) : internalOpen);

  const setModalOpenState = (nextOpen: boolean) => {
    if (!isControlled) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const computeAnchorCoords = (anchorEl: HTMLElement | null) => {
    if (typeof window === "undefined") return null;
    const rect = anchorEl?.getBoundingClientRect();
    if (!rect) return { top: 120 + offsetY, left: Math.max(16, (window.innerWidth - 420) / 2 + offsetX) };
    const cardRect = cardRef.current?.getBoundingClientRect();
    const estW = cardRect && cardRect.width > 10 ? cardRect.width : 380;
    const estH = cardRect && cardRect.height > 10 ? cardRect.height : 320;

    let resolvedSide: "above" | "below" = side === "auto" ? "above" : side;
    if (side === "auto") {
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      if (spaceBelow < estH + gapPx + 12 && spaceAbove > spaceBelow) {
        resolvedSide = "above";
      } else {
        resolvedSide = "below";
      }
    }

    let top = resolvedSide === "above"
      ? rect.top - estH - gapPx + offsetY
      : rect.bottom + gapPx + offsetY;

    let left = rect.left + offsetX;
    if (align === "center") {
      left = rect.left + rect.width / 2 - estW / 2 + offsetX;
    } else if (align === "right") {
      left = rect.right - estW + offsetX;
    }

    const margin = 12;
    top = Math.max(margin, Math.min(top, window.innerHeight - estH - margin));
    left = Math.max(margin, Math.min(left, window.innerWidth - estW - margin));
    return { top: Math.round(top), left: Math.round(left) };
  };

  // Listen to external trigger events scoped by `modalId` (e.g. from repeater buttons or custom actions)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOpenModal = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail || {};
      if (detail.modalId && String(detail.modalId) !== modalId) return;
      if (detail.anchorEl instanceof HTMLElement) {
        activeAnchorElRef.current = detail.anchorEl;
      } else if (triggerHostRef.current) {
        activeAnchorElRef.current = triggerHostRef.current;
      }
      if (detail.payload !== undefined) setTriggerPayload(detail.payload);
      if (resolvedPlacement === "near-trigger") {
        setAnchorPos(computeAnchorCoords(activeAnchorElRef.current));
      }
      setModalOpenState(true);
    };
    const onCloseModal = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail || {};
      if (detail.modalId && String(detail.modalId) !== modalId) return;
      setModalOpenState(false);
    };
    window.addEventListener("ecmd-modal-open", onOpenModal);
    window.addEventListener("ecmd-modal-close", onCloseModal);
    return () => {
      window.removeEventListener("ecmd-modal-open", onOpenModal);
      window.removeEventListener("ecmd-modal-close", onCloseModal);
    };
  }, [modalId, resolvedPlacement, side, align, gapPx, offsetX, offsetY]);

  // Keep near-trigger modal anchored smoothly during scroll/resize
  useEffect(() => {
    if (!isOpen || resolvedPlacement !== "near-trigger" || typeof window === "undefined") return;
    const updatePos = () => setAnchorPos(computeAnchorCoords(activeAnchorElRef.current));
    updatePos();
    const raf = window.requestAnimationFrame(updatePos);
    window.addEventListener("scroll", updatePos, { passive: true });
    window.addEventListener("resize", updatePos);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", updatePos);
      window.removeEventListener("resize", updatePos);
    };
  }, [isOpen, resolvedPlacement, side, align, gapPx, offsetX, offsetY]);

  // Escape key dismiss
  useEffect(() => {
    if (!isOpen || !closeOnEscape || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpenState(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeOnEscape]);

  const handleTriggerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const btnTarget = (e.target as HTMLElement | null)?.closest<HTMLElement>("button, a, [role=\"button\"]") || e.currentTarget;
    activeAnchorElRef.current = btnTarget;
    if (resolvedPlacement === "near-trigger") {
      setAnchorPos(computeAnchorCoords(btnTarget));
    }
    setModalOpenState(!isOpen);
  };

  const backdropStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 9990,
    backgroundColor: dimBackdrop ? `rgba(2, 6, 23, ${Math.max(0, Math.min(1, dimOpacity))})` : "transparent",
    backdropFilter: blurBackdrop ? `blur(${Math.max(0, backdropBlurPx)}px)` : undefined,
    WebkitBackdropFilter: blurBackdrop ? `blur(${Math.max(0, backdropBlurPx)}px)` : undefined,
    display: resolvedPlacement === "centered" ? "flex" : "block",
    alignItems: resolvedPlacement === "centered" ? "center" : undefined,
    justifyContent: resolvedPlacement === "centered" ? "center" : undefined,
    padding: resolvedPlacement === "centered" ? "16px" : undefined,
    pointerEvents: showBackdrop || dimBackdrop ? "auto" : "none",
  };

  const cardFrameStyle: CSSProperties =
    resolvedPlacement === "near-trigger"
      ? {
          position: "fixed",
          top: `${anchorPos?.top ?? 120}px`,
          left: `${anchorPos?.left ?? 120}px`,
          width: resolvedCardWidth,
          height: resolvedCardHeight,
          maxWidth: resolvedMaxWidth,
          maxHeight: resolvedMaxHeight,
          overflowY: "auto",
          padding: resolvedPadding,
          borderRadius: resolvedRadius,
          backgroundColor: cardBackground,
          border: `1px solid ${cardBorderColor}`,
          boxShadow: cardShadow,
          boxSizing: "border-box",
          zIndex: 9995,
          pointerEvents: "auto",
        }
      : {
          position: "relative",
          width: resolvedCardWidth,
          height: resolvedCardHeight,
          maxWidth: resolvedMaxWidth,
          maxHeight: resolvedMaxHeight,
          overflowY: "auto",
          padding: resolvedPadding,
          borderRadius: resolvedRadius,
          backgroundColor: cardBackground,
          border: `1px solid ${cardBorderColor}`,
          boxShadow: cardShadow,
          boxSizing: "border-box",
          pointerEvents: "auto",
        };

  const shellContextPayload = useMemo(
    () => ({
      modalId,
      isOpen,
      close: () => setModalOpenState(false),
      payload: triggerPayload,
    }),
    [modalId, isOpen, triggerPayload]
  );

  return (
    <DataProvider name="ecmdModalShell" data={shellContextPayload}>
      <div
        data-ecmd-modal-id={modalId}
        className={`ecmd-modal-shell-root ${className}`.trim()}
        style={{ display: "inline-flex", alignItems: "center", maxWidth: "100%", minWidth: 0, overflow: "hidden", ...style }}
      >
        {!hideTrigger && trigger && (
          <div
            ref={triggerHostRef}
            onClick={handleTriggerClick}
            style={{
              width: resolvedTriggerWidth,
              height: resolvedTriggerHeight,
              display: "inline-flex",
              alignItems: "center",
              maxWidth: "100%",
              minWidth: 0,
              boxSizing: "border-box",
              cursor: "pointer",
            }}
          >
            {trigger}
          </div>
        )}

        {isOpen && (
          <div
            role="dialog"
            aria-modal={resolvedPlacement === "centered" ? "true" : undefined}
            data-ecmd-modal-open-id={modalId}
            style={backdropStyle}
            onClick={() => {
              if (closeOnBackdropClick) setModalOpenState(false);
            }}
          >
            <div
              ref={cardRef}
              className={`${themeGroup} ecmd-modal-shell-card`.trim()}
              style={cardFrameStyle}
              onClick={(e) => e.stopPropagation()}
            >
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setModalOpenState(false)}
                  style={{
                    position: "sticky",
                    top: 0,
                    float: "right",
                    marginLeft: "8px",
                    background: "rgba(15, 23, 42, 0.72)",
                    color: "#E2E8F0",
                    border: "1px solid rgba(148, 163, 184, 0.3)",
                    borderRadius: "8px",
                    padding: "4px 9px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                    zIndex: 2,
                  }}
                >
                  ✕
                </button>
              )}
              {children}
            </div>
          </div>
        )}
      </div>
    </DataProvider>
  );
}

export default EcmdModalShell;
