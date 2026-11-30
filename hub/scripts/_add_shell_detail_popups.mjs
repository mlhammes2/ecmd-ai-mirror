import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const compDir = path.join(hubDir, "src", "components");
const shellPath = path.join(compDir, "EcmdModalShell.tsx");
const popupCtrlPath = path.join(compDir, "EcmdModalShellPopupControls.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(compDir)) {
  throw new Error(`Missing components folder: ${compDir}`);
}

const shellCode = `import React, { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DataProvider } from "@plasmicapp/loader-react";

export type ShellPlacementMode = "centered" | "near-trigger";
export type ShellAnchorSide = "auto" | "below" | "above";
export type ShellAnchorAlign = "left" | "center" | "right";
export type ShellGradientMode = "none" | "linear" | "radial";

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

export interface ShellColorGradientConfig {
  baseHex?: string;
  opacity?: number;
  gradientMode?: ShellGradientMode;
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
  borderStyle?: "none" | "solid" | "dashed" | "dotted";
  borderWidthPx?: number;
  shadowPreset?: "none" | "soft" | "medium" | "deep" | "custom";
  customShadow?: string;
}

export interface ShellPaddingMapConfig {
  linkSides?: boolean;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  innerGap?: string;
  overflowY?: "auto" | "scroll" | "hidden";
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
  colorGradientSettings?: ShellColorGradientConfig | string;
  paddingMapSettings?: ShellPaddingMapConfig | string;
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
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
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
    if (/^-?\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
    if (/^-?\\d+(\\.\\d+)?(px|%|vw|vh|dvh|svh|lvh|rem|em|ch)$/i.test(trimmed)) {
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

function hexToRgba(hex: string | undefined, alpha: number): string {
  const clean = (hex || "#0B1520").trim().replace(/^#/, "");
  const clampedAlpha = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return \`rgba(\${r}, \${g}, \${b}, \${clampedAlpha})\`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return \`rgba(\${r}, \${g}, \${b}, \${clampedAlpha})\`;
  }
  return hex || \`rgba(11, 21, 32, \${clampedAlpha})\`;
}

function shadowPresetToCss(preset?: string, customShadow?: string): string | undefined {
  if (preset === "custom" && customShadow && customShadow.trim()) return customShadow.trim();
  if (preset === "none") return "none";
  if (preset === "soft") return "0 10px 25px rgba(0, 0, 0, 0.35)";
  if (preset === "deep") return "0 30px 75px rgba(0, 0, 0, 0.72)";
  if (preset === "medium") return "0 24px 60px rgba(0, 0, 0, 0.55)";
  return undefined;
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
  colorGradientSettings,
  paddingMapSettings,
  trigger,
  children,
  onOpenChange,
  className = "",
  style,
}: EcmdModalShellProps) {
  const posCfg = useMemo(() => parseJsonOrObject<ShellPositionConfig>(positionSettings), [positionSettings]);
  const frameCfg = useMemo(() => parseJsonOrObject<ShellCardFrameConfig>(cardFrameSettings), [cardFrameSettings]);
  const bdCfg = useMemo(() => parseJsonOrObject<ShellBackdropDismissConfig>(backdropDismissSettings), [backdropDismissSettings]);
  const cgCfg = useMemo(() => parseJsonOrObject<ShellColorGradientConfig>(colorGradientSettings), [colorGradientSettings]);
  const padCfg = useMemo(() => parseJsonOrObject<ShellPaddingMapConfig>(paddingMapSettings), [paddingMapSettings]);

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
  const resolvedRadius = normalizeModalCssSize(frameCfg.borderRadius, "14px");

  const hasCustomPadSides = Boolean(padCfg.top || padCfg.right || padCfg.bottom || padCfg.left);
  const resolvedPadding = hasCustomPadSides
    ? \`\${normalizeModalCssSize(padCfg.top, normalizeModalCssSize(frameCfg.padding, "18px"))} \${normalizeModalCssSize(padCfg.right, normalizeModalCssSize(frameCfg.padding, "18px"))} \${normalizeModalCssSize(padCfg.bottom, normalizeModalCssSize(frameCfg.padding, "18px"))} \${normalizeModalCssSize(padCfg.left, normalizeModalCssSize(frameCfg.padding, "18px"))}\`
    : normalizeModalCssSize(frameCfg.padding, "18px");

  const gradMode: ShellGradientMode = cgCfg.gradientMode ?? "none";
  const gradStart = cgCfg.gradientStart || "#0F172A";
  const gradEnd = cgCfg.gradientEnd || "#115E59";
  const gradAngle = Number.isFinite(Number(cgCfg.gradientAngle)) ? Number(cgCfg.gradientAngle) : 135;
  const hasOpacityOverride = typeof cgCfg.opacity === "number" && Number.isFinite(cgCfg.opacity);
  const baseSolidBg = cgCfg.baseHex
    ? hexToRgba(cgCfg.baseHex, hasOpacityOverride ? (cgCfg.opacity as number) : 1)
    : frameCfg.cardBackground ?? "rgba(11, 21, 32, 0.94)";

  const computedBackgroundImage =
    gradMode === "linear"
      ? \`linear-gradient(\${gradAngle}deg, \${gradStart}, \${gradEnd})\`
      : gradMode === "radial"
        ? \`radial-gradient(circle at top left, \${gradStart}, \${gradEnd})\`
        : undefined;

  const cardBorderColor = cgCfg.baseHex && !frameCfg.cardBorderColor ? cgCfg.baseHex : (frameCfg.cardBorderColor ?? "rgba(20, 184, 166, 0.35)");
  const resolvedBorderStyle = cgCfg.borderStyle ?? "solid";
  const resolvedBorderWidth = typeof cgCfg.borderWidthPx === "number" ? \`\${Math.max(0, cgCfg.borderWidthPx)}px\` : "1px";
  const cardShadow = shadowPresetToCss(cgCfg.shadowPreset, cgCfg.customShadow) ?? frameCfg.cardShadow ?? "0 24px 60px rgba(0, 0, 0, 0.55)";
  const themeGroup = frameCfg.themeGroup && frameCfg.themeGroup !== "none" ? frameCfg.themeGroup : "";
  const resolvedOverflowY = padCfg.overflowY ?? "auto";
  const resolvedInnerGap = padCfg.innerGap ? normalizeModalCssSize(padCfg.innerGap, "0px") : undefined;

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

  useEffect(() => {
    if (!isOpen || !closeOnEscape || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpenState(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeOnEscape]);

  const handleTriggerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const btnTarget = (e.target as HTMLElement | null)?.closest<HTMLElement>("button, a, [role=\\"button\\"]") || e.currentTarget;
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
    backgroundColor: dimBackdrop ? \`rgba(2, 6, 23, \${Math.max(0, Math.min(1, dimOpacity))})\` : "transparent",
    backdropFilter: blurBackdrop ? \`blur(\${Math.max(0, backdropBlurPx)}px)\` : undefined,
    WebkitBackdropFilter: blurBackdrop ? \`blur(\${Math.max(0, backdropBlurPx)}px)\` : undefined,
    display: resolvedPlacement === "centered" ? "flex" : "block",
    alignItems: resolvedPlacement === "centered" ? "center" : undefined,
    justifyContent: resolvedPlacement === "centered" ? "center" : undefined,
    padding: resolvedPlacement === "centered" ? "16px" : undefined,
    pointerEvents: showBackdrop || dimBackdrop ? "auto" : "none",
  };

  const sharedCardVisual: CSSProperties = {
    width: resolvedCardWidth,
    height: resolvedCardHeight,
    maxWidth: resolvedMaxWidth,
    maxHeight: resolvedMaxHeight,
    overflowY: resolvedOverflowY,
    padding: resolvedPadding,
    borderRadius: resolvedRadius,
    backgroundColor: baseSolidBg,
    ...(computedBackgroundImage ? { backgroundImage: computedBackgroundImage } : {}),
    borderStyle: resolvedBorderStyle,
    borderWidth: resolvedBorderWidth,
    borderColor: cardBorderColor,
    boxShadow: cardShadow,
    boxSizing: "border-box",
    pointerEvents: "auto",
  };

  const cardFrameStyle: CSSProperties =
    resolvedPlacement === "near-trigger"
      ? {
          ...sharedCardVisual,
          position: "fixed",
          top: \`\${anchorPos?.top ?? 120}px\`,
          left: \`\${anchorPos?.left ?? 120}px\`,
          zIndex: 9995,
        }
      : {
          ...sharedCardVisual,
          position: "relative",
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
        className={\`ecmd-modal-shell-root \${className}\`.trim()}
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
              className={\`\${themeGroup} ecmd-modal-shell-card\`.trim()}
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
              <div style={resolvedInnerGap ? { display: "flex", flexDirection: "column", gap: resolvedInnerGap } : undefined}>
                {children}
              </div>
            </div>
          </div>
        )}
      </div>
    </DataProvider>
  );
}

export default EcmdModalShell;
`;

const popupCtrlCode = `import React, { useEffect, useRef, useState } from "react";
import { getEcmdGroupChoiceOptions } from "./EcmdDynamicGroupManager";
import type {
  ShellAnchorAlign,
  ShellAnchorSide,
  ShellBackdropDismissConfig,
  ShellCardFrameConfig,
  ShellColorGradientConfig,
  ShellPaddingMapConfig,
  ShellPlacementMode,
  ShellPositionConfig,
} from "./EcmdModalShell";

interface PopupBoxRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface PersistedShellPopupUI {
  hasMoved: boolean;
  box: PopupBoxRect;
}

const STORAGE_PREFIX = "ecmd_shell_groups_popup_v1:";
const HEX_SWATCH_GRID = [
  "#0B1520", "#0F172A", "#1E293B", "#334155", "#64748B", "#CBD5E1", "#F8FAFC", "#FFFFFF",
  "#042F2E", "#115E59", "#0D9488", "#14B8A6", "#5EEAD4", "#99F6E4", "#0EA5E9", "#38BDF8",
  "#1E1B4B", "#3730A3", "#4F46E5", "#818CF8", "#7C2D12", "#EA580C", "#F59E0B", "#10B981",
];
const PADDING_PRESETS = ["0px", "12px", "18px", "24px", "32px"];

function parseVal<T extends object>(raw: any): Partial<T> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Partial<T>;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return p && typeof p === "object" ? (p as Partial<T>) : {};
    } catch {}
  }
  return {};
}

function emitPopupValue(props: any, nextObj: Record<string, any>) {
  if (typeof props?.updateValue === "function") {
    props.updateValue(nextObj);
  }
  if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) {
    props.onChange(nextObj);
  }
}

function clampPopupBox(box: PopupBoxRect, minW: number, minH: number, docWin: Window): PopupBoxRect {
  const vw = docWin.innerWidth || 1280;
  const vh = docWin.innerHeight || 800;
  const width = Math.max(minW, Math.min(box.width, Math.max(minW, vw - 16)));
  const height = Math.max(minH, Math.min(box.height, Math.max(minH, vh - 16)));
  const left = Math.max(4, Math.min(box.left, Math.max(4, vw - 80)));
  const top = Math.max(4, Math.min(box.top, Math.max(4, vh - 48)));
  return { top, left, width, height };
}

function loadPopupUI(storageKey: string, fallback: PopupBoxRect, minW: number, minH: number, docWin: Window): PersistedShellPopupUI {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.box && typeof parsed.box.width === "number" && typeof parsed.box.height === "number") {
        return {
          hasMoved: Boolean(parsed.hasMoved),
          box: clampPopupBox(parsed.box, minW, minH, docWin),
        };
      }
    }
  } catch {}
  return { hasMoved: false, box: clampPopupBox(fallback, minW, minH, docWin) };
}

function savePopupUI(storageKey: string, next: PersistedShellPopupUI): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(next));
  } catch {}
}

function useGroupsStyleWindow(storageKey: string, open: boolean, fallback: PopupBoxRect, minW = 320, minH = 210) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const initialLoaded = loadPopupUI(
    storageKey,
    fallback,
    minW,
    minH,
    typeof window !== "undefined" ? window : ({} as Window)
  );
  const [box, setBox] = useState<PopupBoxRect>(initialLoaded.box);
  const hasMovedRef = useRef<boolean>(initialLoaded.hasMoved);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const docWin = hostRef.current?.ownerDocument?.defaultView || popupRef.current?.ownerDocument?.defaultView || window;
    const loaded = loadPopupUI(storageKey, fallback, minW, minH, docWin);
    hasMovedRef.current = loaded.hasMoved;
    setBox(loaded.box);
  }, [open, storageKey, minW, minH]);

  useEffect(() => {
    if (!open) return;
    savePopupUI(storageKey, { hasMoved: hasMovedRef.current, box });
  }, [open, storageKey, box]);

  const startHeaderDrag = (e: React.MouseEvent) => {
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
    if (tag === "select" || tag === "option" || tag === "button" || tag === "input" || tag === "label") return;
    e.preventDefault();
    e.stopPropagation();
    hasMovedRef.current = true;
    const doc = popupRef.current?.ownerDocument || document;
    const docWin = doc.defaultView || window;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };
    const onMove = (ev: MouseEvent) => {
      const nextLeft = Math.max(4, Math.min(orig.left + (ev.clientX - startX), docWin.innerWidth - 80));
      const nextTop = Math.max(4, Math.min(orig.top + (ev.clientY - startY), docWin.innerHeight - 48));
      setBox((prev) => ({ ...prev, left: nextLeft, top: nextTop }));
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove, true);
      doc.removeEventListener("mouseup", onUp, true);
    };
    doc.addEventListener("mousemove", onMove, true);
    doc.addEventListener("mouseup", onUp, true);
  };

  const startEdgeResize = (edge: "left" | "right" | "bottom" | "top") => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    hasMovedRef.current = true;
    const doc = popupRef.current?.ownerDocument || document;
    const docWin = doc.defaultView || window;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };
    const onMove = (ev: MouseEvent) => {
      if (edge === "left") {
        const rightEdge = orig.left + orig.width;
        const nextW = Math.max(minW, Math.min(rightEdge - 6, orig.width + (startX - ev.clientX)));
        const nextLeft = Math.max(6, rightEdge - nextW);
        setBox((prev) => ({ ...prev, left: nextLeft, width: nextW }));
      } else if (edge === "right") {
        const maxW = docWin.innerWidth - orig.left - 6;
        const nextW = Math.max(minW, Math.min(maxW, orig.width + (ev.clientX - startX)));
        setBox((prev) => ({ ...prev, width: nextW }));
      } else if (edge === "bottom") {
        const maxH = docWin.innerHeight - orig.top - 6;
        const nextH = Math.max(minH, Math.min(maxH, orig.height + (ev.clientY - startY)));
        setBox((prev) => ({ ...prev, height: nextH }));
      } else if (edge === "top") {
        const bottomEdge = orig.top + orig.height;
        const nextH = Math.max(minH, Math.min(bottomEdge - 6, orig.height + (startY - ev.clientY)));
        const nextTop = Math.max(6, bottomEdge - nextH);
        setBox((prev) => ({ ...prev, top: nextTop, height: nextH }));
      }
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove, true);
      doc.removeEventListener("mouseup", onUp, true);
    };
    doc.addEventListener("mousemove", onMove, true);
    doc.addEventListener("mouseup", onUp, true);
  };

  return { hostRef, popupRef, box, startHeaderDrag, startEdgeResize };
}

function renderGroupsFloatingWindow(opts: {
  open: boolean;
  onClose: () => void;
  title: string;
  badge?: string;
  popupRef: React.RefObject<HTMLDivElement | null>;
  box: PopupBoxRect;
  minW: number;
  minH: number;
  startHeaderDrag: (e: React.MouseEvent) => void;
  startEdgeResize: (edge: "left" | "right" | "bottom" | "top") => (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  if (!opts.open) return null;
  return (
    <div
      ref={opts.popupRef}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: \`\${opts.box.top}px\`,
        left: \`\${opts.box.left}px\`,
        width: \`\${opts.box.width}px\`,
        height: \`\${opts.box.height}px\`,
        minWidth: \`\${opts.minW}px\`,
        minHeight: \`\${opts.minH}px\`,
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
        color: "#0F172A",
        borderRadius: "12px",
        boxShadow: "0 22px 54px rgba(15, 23, 42, 0.34), 0 0 0 1px rgba(148, 163, 184, 0.42)",
        zIndex: 2147483550,
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: "12px",
        userSelect: "text",
      }}
    >
      <div
        title="Drag top edge to resize height"
        onMouseDown={opts.startEdgeResize("top")}
        style={{ position: "absolute", top: "-4px", left: "12px", right: "12px", height: "8px", cursor: "ns-resize", zIndex: 20 }}
      />
      <div
        onMouseDown={opts.startHeaderDrag}
        title="Drag header bar to move window"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          padding: "10px 12px 9px",
          borderBottom: "1px solid #E2E8F0",
          background: "#F8FAFC",
          borderRadius: "12px 12px 0 0",
          cursor: "grab",
          userSelect: "none",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
          <span style={{ fontSize: "11px", fontWeight: 800, color: "#0F766E", letterSpacing: "0.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {opts.title}
          </span>
          {opts.badge && (
            <span style={{ fontSize: "9.5px", fontWeight: 700, color: "#475569", background: "#E2E8F0", padding: "1px 6px", borderRadius: "999px", flexShrink: 0 }}>
              {opts.badge}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={opts.onClose}
          style={{
            border: "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#0F172A",
            borderRadius: "6px",
            padding: "3px 8px",
            fontSize: "11px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: "10px 14px 16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px", userSelect: "text" }}>
        {opts.children}
      </div>
      <div title="Drag left edge to resize width" onMouseDown={opts.startEdgeResize("left")} style={{ position: "absolute", top: "14px", bottom: "14px", left: "-4px", width: "8px", cursor: "ew-resize", zIndex: 22 }} />
      <div title="Drag right edge to resize width" onMouseDown={opts.startEdgeResize("right")} style={{ position: "absolute", top: "14px", bottom: "14px", right: "-4px", width: "8px", cursor: "ew-resize", zIndex: 22 }} />
      <div title="Drag bottom edge to resize height" onMouseDown={opts.startEdgeResize("bottom")} style={{ position: "absolute", bottom: "-4px", left: "14px", right: "14px", height: "8px", cursor: "ns-resize", zIndex: 22 }} />
    </div>
  );
}

const triggerBtnStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "5px 9px",
  borderRadius: "6px",
  border: "1px solid #CBD5E1",
  background: "#F8FAFC",
  color: "#0F172A",
  fontSize: "11.5px",
  fontWeight: 600,
  cursor: "pointer",
};

const fieldLabelStyle: React.CSSProperties = { display: "grid", gap: 3, fontSize: 11, fontWeight: 600, color: "#334155" };
const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "4px 8px",
  fontSize: "11.5px",
  borderRadius: "6px",
  border: "1px solid #CBD5E1",
  background: "#F8FAFC",
  color: "#0F172A",
  outline: "none",
};

export function EcmdShellPositionPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 326;
  const minH = 225;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("placement", open, { top: 84, left: 460, width: 346, height: 245 }, minW, minH);
  const parsed = parseVal<ShellPositionConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellPositionConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellPositionConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Placement &amp; Anchor</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Placement & Anchor",
        badge: "Shell",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <label style={fieldLabelStyle}>Mode
              <select value={cur.placementMode ?? "centered"} onChange={(e) => update({ placementMode: e.target.value as ShellPlacementMode })} style={inputStyle}>
                <option value="centered">Centered Dialog</option>
                <option value="near-trigger">Open Next to Trigger</option>
              </select>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Side
                <select value={cur.side ?? "auto"} onChange={(e) => update({ side: e.target.value as ShellAnchorSide })} style={inputStyle}>
                  <option value="auto">Auto</option>
                  <option value="above">Above</option>
                  <option value="below">Below</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Align
                <select value={cur.align ?? "center"} onChange={(e) => update({ align: e.target.value as ShellAnchorAlign })} style={inputStyle}>
                  <option value="center">Center</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
              <label style={fieldLabelStyle}>Gap (px)<input type="number" value={cur.gapPx ?? 8} onChange={(e) => update({ gapPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Offset X<input type="number" value={cur.offsetX ?? 0} onChange={(e) => update({ offsetX: Number(e.target.value) || 0 })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Offset Y<input type="number" value={cur.offsetY ?? 0} onChange={(e) => update({ offsetY: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellCardFramePopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 326;
  const minH = 260;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("cardFrame", open, { top: 110, left: 460, width: 346, height: 295 }, minW, minH);
  const parsed = parseVal<ShellCardFrameConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellCardFrameConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellCardFrameConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  const groupOptions = getEcmdGroupChoiceOptions(props.contextValues);
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Card Frame &amp; Colors</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Card Frame & Colors",
        badge: "Shell",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Max Width<input type="text" value={String(cur.maxWidth ?? "94vw")} onChange={(e) => update({ maxWidth: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Max Height<input type="text" value={String(cur.maxHeight ?? "86dvh")} onChange={(e) => update({ maxHeight: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Padding<input type="text" value={String(cur.padding ?? "18px")} onChange={(e) => update({ padding: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Corner Radius<input type="text" value={String(cur.borderRadius ?? "14px")} onChange={(e) => update({ borderRadius: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Background<input type="text" value={String(cur.cardBackground ?? "rgba(11, 21, 32, 0.94)")} onChange={(e) => update({ cardBackground: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Border Color<input type="text" value={String(cur.cardBorderColor ?? "rgba(20, 184, 166, 0.35)")} onChange={(e) => update({ cardBorderColor: e.target.value })} style={inputStyle} /></label>
            </div>
            <label style={fieldLabelStyle}>Theme Group
              <select value={cur.themeGroup ?? "none"} onChange={(e) => update({ themeGroup: e.target.value })} style={inputStyle}>
                {groupOptions.map((opt: any) => {
                  const val = typeof opt === "string" ? opt : opt.value;
                  const lbl = typeof opt === "string" ? opt : opt.label;
                  return <option key={val} value={val}>{lbl}</option>;
                })}
              </select>
            </label>
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellBackdropPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 326;
  const minH = 265;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("backdrop", open, { top: 136, left: 460, width: 346, height: 300 }, minW, minH);
  const parsed = parseVal<ShellBackdropDismissConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellBackdropDismissConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellBackdropDismissConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Backdrop &amp; Close</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Backdrop & Close",
        badge: "Shell",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.dimBackdrop ?? true} onChange={(e) => update({ dimBackdrop: e.target.checked })} /> Dim Page Behind Modal
            </label>
            <label style={fieldLabelStyle}>Dim Opacity (0 to 1)<input type="number" step="0.05" min="0" max="1" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Number(e.target.value) })} style={inputStyle} /></label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.blurBackdrop ?? false} onChange={(e) => update({ blurBackdrop: e.target.checked })} /> Blur Page Behind Modal
            </label>
            <label style={fieldLabelStyle}>Backdrop Blur (px)<input type="number" min="0" max="40" value={cur.backdropBlurPx ?? 4} onChange={(e) => update({ backdropBlurPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.closeOnBackdropClick ?? true} onChange={(e) => update({ closeOnBackdropClick: e.target.checked })} /> Close on Backdrop Click
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.closeOnEscape ?? true} onChange={(e) => update({ closeOnEscape: e.target.checked })} /> Close on Escape
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.showCloseButton ?? true} onChange={(e) => update({ showCloseButton: e.target.checked })} /> Show Corner ✕ Button
            </label>
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellColorGradientPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 336;
  const minH = 340;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("colorGradient", open, { top: 84, left: 820, width: 360, height: 420 }, minW, minH);
  const parsed = parseVal<ShellColorGradientConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellColorGradientConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellColorGradientConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  const baseHex = cur.baseHex || "#0B1520";
  const pickerHex = /^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : "#0B1520";
  const opacityVal = typeof cur.opacity === "number" ? cur.opacity : 1;
  const gradMode = cur.gradientMode || "none";
  const gradStart = cur.gradientStart || "#0F172A";
  const gradEnd = cur.gradientEnd || "#115E59";
  const gradAngle = typeof cur.gradientAngle === "number" ? cur.gradientAngle : 135;
  const previewBg =
    gradMode === "linear"
      ? \`linear-gradient(\${gradAngle}deg, \${gradStart}, \${gradEnd})\`
      : gradMode === "radial"
        ? \`radial-gradient(circle at top left, \${gradStart}, \${gradEnd})\`
        : baseHex;
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Color, Gradient &amp; Border</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Color, Gradient & Border",
        badge: "Hex + Grad",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={{ height: 34, borderRadius: 8, border: "1px solid #CBD5E1", background: previewBg, opacity: opacityVal, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", fontSize: 10.5, fontWeight: 700, color: "#F8FAFC", textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}>
              <span>Live Swatch Preview</span>
              <span>{gradMode === "none" ? \`\${baseHex} · \${Math.round(opacityVal * 100)}%\` : \`\${gradMode.toUpperCase()} \${gradAngle}°\`}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="color" value={pickerHex} onChange={(e) => update({ baseHex: e.target.value.toUpperCase() })} style={{ width: 34, height: 28, padding: 0, border: "1px solid #CBD5E1", borderRadius: 6, cursor: "pointer" }} />
              <label style={{ ...fieldLabelStyle, flex: 1 }}>Hex Color
                <input type="text" value={baseHex} onChange={(e) => update({ baseHex: e.target.value })} style={inputStyle} />
              </label>
            </div>
            <label style={fieldLabelStyle}>Opacity ({Math.round(opacityVal * 100)}%)
              <input type="range" min={0} max={1} step={0.05} value={opacityVal} onChange={(e) => update({ opacity: Number(e.target.value) })} style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }} />
            </label>
            <div style={fieldLabelStyle}>Hex Grid Presets
              <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 4 }}>
                {HEX_SWATCH_GRID.map((hex) => (
                  <button key={hex} type="button" title={hex} onClick={() => update({ baseHex: hex, gradientMode: "none" })} style={{ height: 20, borderRadius: 4, border: baseHex.toUpperCase() === hex ? "2px solid #0D9488" : "1px solid #CBD5E1", background: hex, cursor: "pointer" }} />
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Gradient Mode
                <select value={gradMode} onChange={(e) => update({ gradientMode: e.target.value as any })} style={inputStyle}>
                  <option value="none">Solid Color</option>
                  <option value="linear">Linear Gradient</option>
                  <option value="radial">Radial Gradient</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Angle (deg)<input type="number" value={gradAngle} onChange={(e) => update({ gradientAngle: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
            {gradMode !== "none" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <label style={fieldLabelStyle}>Gradient Start<input type="text" value={gradStart} onChange={(e) => update({ gradientStart: e.target.value })} style={inputStyle} /></label>
                <label style={fieldLabelStyle}>Gradient End<input type="text" value={gradEnd} onChange={(e) => update({ gradientEnd: e.target.value })} style={inputStyle} /></label>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Border Style
                <select value={cur.borderStyle ?? "solid"} onChange={(e) => update({ borderStyle: e.target.value as any })} style={inputStyle}>
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                  <option value="none">None</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Border Width (px)<input type="number" min={0} max={20} value={cur.borderWidthPx ?? 1} onChange={(e) => update({ borderWidthPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
            <label style={fieldLabelStyle}>Shadow Preset
              <select value={cur.shadowPreset ?? "medium"} onChange={(e) => update({ shadowPreset: e.target.value as any })} style={inputStyle}>
                <option value="medium">Medium (Default)</option>
                <option value="soft">Soft</option>
                <option value="deep">Deep</option>
                <option value="none">None</option>
                <option value="custom">Custom CSS</option>
              </select>
            </label>
            {cur.shadowPreset === "custom" && (
              <label style={fieldLabelStyle}>Custom Box Shadow<input type="text" value={cur.customShadow ?? ""} placeholder="0 20px 50px rgba(0,0,0,0.6)" onChange={(e) => update({ customShadow: e.target.value })} style={inputStyle} /></label>
            )}
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellPaddingMapPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 336;
  const minH = 310;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("paddingMap", open, { top: 120, left: 820, width: 360, height: 360 }, minW, minH);
  const parsed = parseVal<ShellPaddingMapConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellPaddingMapConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const linkSides = cur.linkSides ?? true;
  const update = (patch: Partial<ShellPaddingMapConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  const setSide = (sideName: "top" | "right" | "bottom" | "left", val: string) => {
    if (linkSides) {
      update({ top: val, right: val, bottom: val, left: val });
    } else {
      update({ [sideName]: val });
    }
  };
  const tVal = cur.top ?? "18px";
  const rVal = cur.right ?? "18px";
  const bVal = cur.bottom ?? "18px";
  const lVal = cur.left ?? "18px";
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Padding Map &amp; Spacing</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "4-Side Padding Map",
        badge: "Box Map",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                <input type="checkbox" checked={linkSides} onChange={(e) => update({ linkSides: e.target.checked })} /> Link All 4 Sides Together
              </label>
              <span style={{ fontSize: 10, color: "#64748B" }}>px, %, rem, vh</span>
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {PADDING_PRESETS.map((p) => (
                <button key={p} type="button" onClick={() => update({ top: p, right: p, bottom: p, left: p })} style={{ border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#0F766E", borderRadius: 5, padding: "2px 7px", fontSize: 10.5, fontWeight: 700, cursor: "pointer" }}>
                  {p}
                </button>
              ))}
            </div>
            <div style={{ border: "1px dashed #94A3B8", borderRadius: 10, padding: 10, background: "#F8FAFC", display: "grid", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <label style={{ ...fieldLabelStyle, width: 96, textAlign: "center" }}>Top
                  <input type="text" value={tVal} onChange={(e) => setSide("top", e.target.value)} style={inputStyle} />
                </label>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 6, alignItems: "center" }}>
                <label style={fieldLabelStyle}>Left<input type="text" value={lVal} onChange={(e) => setSide("left", e.target.value)} style={inputStyle} /></label>
                <div style={{ padding: "8px 10px", borderRadius: 7, background: "#E2E8F0", color: "#0F172A", fontSize: 10, fontWeight: 700, textAlign: "center" }}>Card</div>
                <label style={fieldLabelStyle}>Right<input type="text" value={rVal} onChange={(e) => setSide("right", e.target.value)} style={inputStyle} /></label>
              </div>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <label style={{ ...fieldLabelStyle, width: 96, textAlign: "center" }}>Bottom
                  <input type="text" value={bVal} onChange={(e) => setSide("bottom", e.target.value)} style={inputStyle} />
                </label>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Item Gap<input type="text" value={cur.innerGap ?? ""} placeholder="e.g. 12px" onChange={(e) => update({ innerGap: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Vertical Scroll
                <select value={cur.overflowY ?? "auto"} onChange={(e) => update({ overflowY: e.target.value as any })} style={inputStyle}>
                  <option value="auto">Auto</option>
                  <option value="scroll">Always Scroll</option>
                  <option value="hidden">Clip / Hidden</option>
                </select>
              </label>
            </div>
          </>
        ),
      })}
    </div>
  );
}
`;

fs.writeFileSync(shellPath, shellCode, "utf8");
fs.writeFileSync(popupCtrlPath, popupCtrlCode, "utf8");

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");
  if (!initSrc.includes("EcmdShellColorGradientPopupControl")) {
    initSrc = initSrc.replace(
      /EcmdShellBackdropPopupControl,/,
      "EcmdShellBackdropPopupControl,\n  EcmdShellColorGradientPopupControl,\n  EcmdShellPaddingMapPopupControl,"
    );
    initSrc = initSrc.replace(
      /(backdropDismissSettings:\s*\{[\s\S]*?displayName:\s*"Backdrop & Close Rules",?\s*\},?)/,
      [
        "$1",
        "    colorGradientSettings: {",
        '      type: "custom",',
        "      control: EcmdShellColorGradientPopupControl as any,",
        '      displayName: "Color, Gradient & Border",',
        "    },",
        "    paddingMapSettings: {",
        '      type: "custom",',
        "      control: EcmdShellPaddingMapPopupControl as any,",
        '      displayName: "Padding Map & Spacing",',
        "    },"
      ].join("\n")
    );
    fs.writeFileSync(initPath, initSrc, "utf8");
  }
}

console.log("Added Color/Gradient Studio popup and 4-Side Padding Map popup to Modal: Shell!");
