import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Update src/components/EcmdMetalButtonPopupControls.tsx
//    Adds:
//    - Content Mode (Text only / Icon only / Icon + Text), Built-in Icons + .svg Upload & Paste
//    - CNC Engraving Depth (0-3px) + Cavity Contrast + Inner/Outer Cavity Illumination (Selected / Deselected / Hover)
//    - Surface Mounting (Raised / Flush with seam / Flush seamless) + Match Sides to Metal Finish
//    - Hover & Select Actuation (Raise / Recess Latch-In / None, Distance, Speed) + Edge Glow Toggle
//    - Corner Radius up to 999px (full circle support)
// ============================================================================
const popupControlsCode = `import React, { useEffect, useRef, useState } from "react";

export type ButtonClickSelectionMode =
  | "auto"
  | "toggle"
  | "enable-on-click"
  | "momentary";

export type MetalButtonFinishPreset = "Steel" | "Aluminum" | "Graphite";
export type MetalButtonGrainStyle = "radial" | "linear";
export type MetalButtonMountingMode = "Raised / Extruded" | "Flush with seam" | "Flush seamless";
export type MetalButtonContentMode = "Text only" | "Icon only" | "Icon + Text";
export type MetalButtonHoverDirection = "Raise" | "Recess / Depress" | "None";
export type MetalButtonSelectDirection = "Recess / Latch In" | "Raise" | "Neutral / Flat";

export interface MetalButtonLabelPopupConfig {
  contentMode?: MetalButtonContentMode | undefined;
  icon?: string | undefined;
  iconSvg?: string | undefined;
  iconSize?: number | undefined;
  iconGap?: number | undefined;
  iconPosition?: "Left" | "Right" | undefined;
  engraveDepth?: number | undefined;
  contrast?: number | undefined;
  selectedGlow?: boolean | undefined;
  deselectedGlow?: boolean | undefined;
  hoverGlow?: boolean | undefined;
  selectedColor?: string | undefined;
  idleColor?: string | undefined;
  labelGlow?: number | undefined;
  font?: string | undefined;
  fontSize?: number | undefined;
  fontWeight?: string | undefined;
  lineHeight?: string | number | undefined;
  labelColor?: string | undefined;
  textInnerShadowOpacity?: number | undefined;
  textInnerShadowColor?: string | undefined;
  textInnerShadowX?: number | undefined;
  textInnerShadowY?: number | undefined;
  textInnerShadowBlur?: number | undefined;
  textOuterShadowOpacity?: number | undefined;
  textOuterShadowColor?: string | undefined;
  textOuterShadowX?: number | undefined;
  textOuterShadowY?: number | undefined;
  textOuterShadowBlur?: number | undefined;
}

export interface MetalButtonFinishPopupConfig {
  grainStyle?: MetalButtonGrainStyle | undefined;
  finish?: MetalButtonFinishPreset | undefined;
  tint?: string | undefined;
  highlight?: number | undefined;
  angle?: number | undefined;
  grain?: number | undefined;
  bevel?: number | undefined;
  mounting?: MetalButtonMountingMode | undefined;
  matchSides?: boolean | undefined;
}

export interface MetalButtonBehaviorGlowPopupConfig {
  lockPositionWhenSelected?: boolean | undefined;
  clickBehavior?: ButtonClickSelectionMode | undefined;
  pressed?: boolean | undefined;
  defaultPressed?: boolean | undefined;
  hoverDirection?: MetalButtonHoverDirection | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  selectDirection?: MetalButtonSelectDirection | undefined;
  selectDistance?: number | undefined;
  selectSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;
  glowShadowColor?: string | undefined;
  glowColor?: string | undefined;
  glowIntensity?: number | undefined;
  glowSize?: number | undefined;
}

export interface MetalButtonDepthShadowPopupConfig {
  radius?: number | undefined;
  depth?: number | undefined;
  shadowX?: number | undefined;
  shadowY?: number | undefined;
  shadowBlur?: number | undefined;
  shadowSpread?: number | undefined;
  shadowColor?: string | undefined;
}

export const BUTTON_FINISH_PRESETS: Record<
  MetalButtonFinishPreset,
  { tint: string; highlight: number; angle: number; grain: number; bevel: number }
> = {
  Steel: { tint: "#A8ADB2", highlight: 65, angle: 110, grain: 18, bevel: 60 },
  Aluminum: { tint: "#D2D5D2", highlight: 75, angle: 110, grain: 14, bevel: 75 },
  Graphite: { tint: "#414A50", highlight: 36, angle: 110, grain: 22, bevel: 35 },
};

const HEX_SWATCH_GRID = [
  "#101613", "#202625", "#39393C", "#414A50", "#64748B", "#A8ADB2", "#D2D5D2", "#FFFFFF",
  "#54E9EA", "#D7F4FF", "#22D3EE", "#14B8A6", "#0D9488", "#10B981", "#84CC16", "#A3AD87",
  "#38BDF8", "#6366F1", "#A855F7", "#EC4899", "#F43F5E", "#F97316", "#F59E0B", "#000000",
];

const FONT_OPTIONS = [
  { label: "Inherit (Parent / Plasmic)", value: "inherit" },
  { label: "DM Sans", value: '"DM Sans", sans-serif' },
  { label: "Inter", value: '"Inter", sans-serif' },
  { label: "Manrope", value: '"Manrope", sans-serif' },
  { label: "IBM Plex Mono", value: '"IBM Plex Mono", monospace' },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "System UI", value: "system-ui, sans-serif" },
];

const BUILTIN_ICON_OPTIONS = ["Plus", "Check", "Arrow", "Power", "Star", "Sparkles", "Car", "Custom"];

interface PopupBoxRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface PersistedPopupUI {
  hasMoved: boolean;
  box: PopupBoxRect;
}

const STORAGE_PREFIX = "ecmd_metal_btn_groups_popup_v1:";

export function parsePopupConfig<T extends object>(raw: unknown): Partial<T> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Partial<T>;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return p && typeof p === "object" ? (p as Partial<T>) : {};
    } catch {
      return {};
    }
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

function clampBox(box: PopupBoxRect, minW: number, minH: number, docWin: Window): PopupBoxRect {
  const vw = docWin.innerWidth || 1280;
  const vh = docWin.innerHeight || 800;
  const width = Math.max(minW, Math.min(box.width, Math.max(minW, vw - 16)));
  const height = Math.max(minH, Math.min(box.height, Math.max(minH, vh - 16)));
  const left = Math.max(4, Math.min(box.left, Math.max(4, vw - 80)));
  const top = Math.max(4, Math.min(box.top, Math.max(4, vh - 48)));
  return { top, left, width, height };
}

function loadPopupUI(storageKey: string, fallback: PopupBoxRect, minW: number, minH: number, docWin: Window): PersistedPopupUI {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.box && typeof parsed.box.width === "number" && typeof parsed.box.height === "number") {
        return {
          hasMoved: Boolean(parsed.hasMoved),
          box: clampBox(parsed.box, minW, minH, docWin),
        };
      }
    }
  } catch {}
  return { hasMoved: false, box: clampBox(fallback, minW, minH, docWin) };
}

function savePopupUI(storageKey: string, next: PersistedPopupUI): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(next));
  } catch {}
}

function useDraggableGroupsWindow(storageKey: string, open: boolean, fallback: PopupBoxRect, minW = 340, minH = 260) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const init = loadPopupUI(
    storageKey,
    fallback,
    minW,
    minH,
    typeof window !== "undefined" ? window : ({} as Window)
  );
  const [box, setBox] = useState<PopupBoxRect>(init.box);
  const hasMovedRef = useRef<boolean>(init.hasMoved);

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
    if (tag === "select" || tag === "option" || tag === "button" || tag === "input" || tag === "label" || tag === "textarea") return;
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

function renderFloatingPopupWindow(opts: {
  open: boolean;
  onClose: () => void;
  title: string;
  badge?: string | undefined;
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
        zIndex: 2147483555,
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
        title="Drag header bar to move window anywhere"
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
      <div style={{ flex: 1, minHeight: 0, padding: "10px 14px 16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "9px", userSelect: "text" }}>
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

const sectionCardStyle: React.CSSProperties = {
  border: "1px solid #E2E8F0",
  borderRadius: "8px",
  padding: "8px 10px",
  background: "#F8FAFC",
  display: "flex",
  flexDirection: "column",
  gap: "7px",
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "#0F766E",
};

const fieldLabelStyle: React.CSSProperties = {
  display: "grid",
  gap: 3,
  fontSize: 11,
  fontWeight: 600,
  color: "#334155",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "4px 7px",
  fontSize: "11.5px",
  borderRadius: "6px",
  border: "1px solid #CBD5E1",
  background: "#FFFFFF",
  color: "#0F172A",
  outline: "none",
};

function HexColorSelectorField({
  label,
  value,
  fallback,
  allowAutoClear = false,
  onChange,
}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  allowAutoClear?: boolean | undefined;
  onChange: (hex: string) => void;
}) {
  const [showGrid, setShowGrid] = useState(false);
  const displayHex = value && value.trim() ? value.trim() : fallback;
  const pickerHex = /^#[0-9a-fA-F]{6}$/.test(displayHex) ? displayHex : fallback;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "#334155" }}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {allowAutoClear && value && (
            <button
              type="button"
              onClick={() => onChange("")}
              style={{
                border: "1px solid #CBD5E1",
                background: "#FFFFFF",
                color: "#64748B",
                borderRadius: 4,
                padding: "1px 5px",
                fontSize: 9.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Auto
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowGrid((s) => !s)}
            style={{
              border: "1px solid #CBD5E1",
              background: showGrid ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
              color: "#0F766E",
              borderRadius: 4,
              padding: "1px 6px",
              fontSize: 9.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {showGrid ? "Hide Swatches" : "Hex Grid"}
          </button>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          type="color"
          value={pickerHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          style={{ width: 32, height: 26, padding: 0, border: "1px solid #CBD5E1", borderRadius: 6, cursor: "pointer", flexShrink: 0 }}
        />
        <input
          type="text"
          value={value ?? ""}
          placeholder={allowAutoClear ? \`Auto (\${fallback})\` : fallback}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputStyle, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
        />
      </div>
      {showGrid && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 4, paddingTop: 2 }}>
          {HEX_SWATCH_GRID.map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              onClick={() => onChange(hex)}
              style={{
                height: 19,
                borderRadius: 4,
                border: displayHex.toUpperCase() === hex ? "2px solid #0D9488" : "1px solid #CBD5E1",
                background: hex,
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SliderNumberRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number | undefined;
  unit?: string | undefined;
  onChange: (n: number) => void;
}) {
  return (
    <div style={{ display: "grid", gap: 3 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "#334155" }}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, n)));
            }}
            style={{
              width: 58,
              padding: "2px 5px",
              fontSize: 11,
              fontFamily: "ui-monospace, monospace",
              borderRadius: 5,
              border: "1px solid #CBD5E1",
              background: "#FFFFFF",
              color: "#0F172A",
              textAlign: "right",
            }}
          />
          {unit && <span style={{ fontSize: 10.5, color: "#64748B", minWidth: 12 }}>{unit}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
      />
    </div>
  );
}

// POPUP 1: Content Mode (Text / SVG Icon / Both) + CNC Engraving + Cavity Glow + Typography
export function EcmdMetalButtonLabelPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const [svgDraft, setSvgDraft] = useState("");
  const [svgStatus, setSvgStatus] = useState("");
  const minW = 356;
  const minH = 420;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnLabelTypography",
    open,
    { top: 64, left: 430, width: 392, height: 560 },
    minW,
    minH
  );
  const parsed = parsePopupConfig<MetalButtonLabelPopupConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<MetalButtonLabelPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocalPatch({});
  }, [props.value]);
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<MetalButtonLabelPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };

  const curContentMode: MetalButtonContentMode = cur.contentMode ?? "Text only";
  const curFont = cur.font ?? '"DM Sans", sans-serif';
  const curLineHeight = cur.lineHeight ?? 1.1;
  const numericLineHeight = typeof curLineHeight === "number" ? curLineHeight : parseFloat(String(curLineHeight)) || 1.1;

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC",
        }}
      >
        <span>Label, SVG Icon &amp; CNC Engraving</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Label, SVG Icon & CNC Engraving",
        badge: curContentMode,
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Content Mode &amp; Vector SVG Icon</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5 }}>
                {(["Text only", "Icon only", "Icon + Text"] as const).map((mode) => {
                  const isAct = curContentMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => update({ contentMode: mode })}
                      style={{
                        padding: "5px 6px",
                        borderRadius: 6,
                        border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                        background: isAct ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                        color: isAct ? "#0F766E" : "#334155",
                        fontSize: 10.5,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              {curContentMode !== "Text only" && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <label style={fieldLabelStyle}>
                      Icon Preset
                      <select
                        value={cur.icon ?? "Plus"}
                        onChange={(e) => update({ icon: e.target.value })}
                        style={inputStyle}
                      >
                        {BUILTIN_ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic === "Custom" ? "Custom Uploaded SVG" : ic}
                          </option>
                        ))}
                      </select>
                    </label>
                    {curContentMode === "Icon + Text" && (
                      <label style={fieldLabelStyle}>
                        Icon Position
                        <select
                          value={cur.iconPosition ?? "Left"}
                          onChange={(e) => update({ iconPosition: e.target.value as "Left" | "Right" })}
                          style={inputStyle}
                        >
                          <option value="Left">Left of Text</option>
                          <option value="Right">Right of Text</option>
                        </select>
                      </label>
                    )}
                  </div>

                  <SliderNumberRow
                    label="Icon Size"
                    value={cur.iconSize ?? 20}
                    min={10}
                    max={160}
                    step={1}
                    unit="px"
                    onChange={(n) => update({ iconSize: n })}
                  />
                  {curContentMode === "Icon + Text" && (
                    <SliderNumberRow
                      label="Icon-to-Text Gap"
                      value={cur.iconGap ?? 8}
                      min={0}
                      max={48}
                      step={1}
                      unit="px"
                      onChange={(n) => update({ iconGap: n })}
                    />
                  )}

                  <div style={{ borderTop: "1px dashed #CBD5E1", paddingTop: 6, display: "flex", flexDirection: "column", gap: 6 }}>
                    <label style={fieldLabelStyle}>
                      Upload Custom .svg File (Auto-Carved &amp; Sanitized)
                      <input
                        type="file"
                        accept=".svg,image/svg+xml"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const rawText = await file.text();
                            setSvgDraft(rawText);
                            update({ iconSvg: rawText, icon: "Custom" });
                            setSvgStatus(\`Loaded "\${file.name}" into engraved SVG slot.\`);
                          }
                          e.target.value = "";
                        }}
                        style={{ fontSize: 10.5 }}
                      />
                    </label>
                    <label style={fieldLabelStyle}>
                      Or Paste Raw &lt;svg&gt; Markup
                      <textarea
                        rows={2}
                        value={svgDraft || cur.iconSvg || ""}
                        onChange={(e) => setSvgDraft(e.target.value)}
                        placeholder='<svg viewBox="0 0 24 24">...</svg>'
                        style={{ ...inputStyle, fontFamily: "ui-monospace, monospace", fontSize: 10.5, resize: "vertical" }}
                      />
                    </label>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          const markup = (svgDraft || cur.iconSvg || "").trim();
                          if (markup) {
                            update({ iconSvg: markup, icon: "Custom" });
                            setSvgStatus("Custom SVG sanitized & applied.");
                          }
                        }}
                        style={{
                          border: "1px solid #0D9488",
                          background: "rgba(13, 148, 136, 0.12)",
                          color: "#0F766E",
                          borderRadius: 5,
                          padding: "4px 9px",
                          fontSize: 10.5,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Apply Pasted SVG
                      </button>
                      {cur.iconSvg && (
                        <button
                          type="button"
                          onClick={() => {
                            setSvgDraft("");
                            update({ iconSvg: "", icon: "Plus" });
                            setSvgStatus("Cleared custom SVG.");
                          }}
                          style={{
                            border: "1px solid #CBD5E1",
                            background: "#FFFFFF",
                            color: "#64748B",
                            borderRadius: 5,
                            padding: "4px 8px",
                            fontSize: 10.5,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Clear SVG
                        </button>
                      )}
                    </div>
                    {svgStatus && <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 600 }}>{svgStatus}</span>}
                  </div>
                </>
              )}
            </div>

            <div style={sectionCardStyle}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                <span style={sectionTitleStyle}>CNC Recessed Engraving (Text &amp; Icon)</span>
                <button
                  type="button"
                  onClick={() => update({ engraveDepth: (cur.engraveDepth ?? 0) > 0 ? 0 : 0.7, contrast: cur.contrast ?? 85 })}
                  style={{
                    border: "1px solid #0D9488",
                    background: (cur.engraveDepth ?? 0) > 0 ? "rgba(13, 148, 136, 0.16)" : "#FFFFFF",
                    color: "#0F766E",
                    borderRadius: 4,
                    padding: "2px 6px",
                    fontSize: 9.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {(cur.engraveDepth ?? 0) > 0 ? "Disable Engrave" : "CNC Preset (0.7px)"}
                </button>
              </div>
              <SliderNumberRow
                label="Engraving Carve Depth"
                value={cur.engraveDepth ?? 0}
                min={0}
                max={3}
                step={0.1}
                unit="px"
                onChange={(n) => update({ engraveDepth: Number(n.toFixed(2)) })}
              />
              <SliderNumberRow
                label="Cavity Ink Contrast"
                value={cur.contrast ?? 85}
                min={0}
                max={100}
                step={1}
                unit="%"
                onChange={(n) => update({ contrast: n })}
              />
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Engraved Cavity Illumination (Inner + Outer Glow)</span>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.selectedGlow)}
                  onChange={(e) => update({ selectedGlow: e.target.checked })}
                />
                Illuminate Cavity When Selected
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.hoverGlow)}
                  onChange={(e) => update({ hoverGlow: e.target.checked })}
                />
                Illuminate Cavity On Hover
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.deselectedGlow)}
                  onChange={(e) => update({ deselectedGlow: e.target.checked })}
                />
                Illuminate Cavity When Deselected (Idle)
              </label>
              <HexColorSelectorField
                label="Selected Cavity Glow Color"
                value={cur.selectedColor ?? "#54E9EA"}
                fallback="#54E9EA"
                onChange={(hex) => update({ selectedColor: hex })}
              />
              <HexColorSelectorField
                label="Hover / Idle Cavity Glow Color"
                value={cur.idleColor ?? "#D7F4FF"}
                fallback="#D7F4FF"
                onChange={(hex) => update({ idleColor: hex })}
              />
              <SliderNumberRow
                label="Cavity Glow Intensity / Radius"
                value={cur.labelGlow ?? 8}
                min={0}
                max={30}
                step={0.5}
                unit="px"
                onChange={(n) => update({ labelGlow: n })}
              />
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Font, Size &amp; Line Height</span>
              <label style={fieldLabelStyle}>
                Label Font Preset
                <select
                  value={FONT_OPTIONS.some((f) => f.value === curFont) ? curFont : "__custom__"}
                  onChange={(e) => {
                    if (e.target.value !== "__custom__") update({ font: e.target.value });
                  }}
                  style={inputStyle}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                  <option value="__custom__">Custom Font Stack...</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>
                Custom Font Family CSS
                <input
                  type="text"
                  value={curFont}
                  onChange={(e) => update({ font: e.target.value })}
                  placeholder={'"DM Sans", sans-serif or inherit'}
                  style={inputStyle}
                />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <label style={fieldLabelStyle}>
                  Text Weight
                  <select
                    value={String(cur.fontWeight ?? "700")}
                    onChange={(e) => update({ fontWeight: e.target.value })}
                    style={inputStyle}
                  >
                    {["400", "500", "600", "700", "800", "900"].map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={fieldLabelStyle}>
                  Line Height (unit or px)
                  <input
                    type="text"
                    value={String(curLineHeight)}
                    onChange={(e) => update({ lineHeight: e.target.value })}
                    placeholder="1.1 or 18px"
                    style={inputStyle}
                  />
                </label>
              </div>
              <SliderNumberRow
                label="Text Size"
                value={typeof cur.fontSize === "number" ? cur.fontSize : 19}
                min={8}
                max={120}
                step={1}
                unit="px"
                onChange={(n) => update({ fontSize: n })}
              />
              <SliderNumberRow
                label="Line Height Scale"
                value={Number(numericLineHeight.toFixed(2))}
                min={0.7}
                max={2.5}
                step={0.05}
                unit="×"
                onChange={(n) => update({ lineHeight: Number(n.toFixed(2)) })}
              />
              <HexColorSelectorField
                label="Custom Text / Icon Ink Override"
                value={cur.labelColor}
                fallback="#202625"
                allowAutoClear
                onChange={(hex) => update({ labelColor: hex })}
              />
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Custom SVG Filter Text Shadow Override (Optional)</span>
              <SliderNumberRow
                label="Inner Shadow Opacity"
                value={cur.textInnerShadowOpacity ?? 0}
                min={0}
                max={100}
                step={1}
                unit="%"
                onChange={(n) => update({ textInnerShadowOpacity: n })}
              />
              <HexColorSelectorField
                label="Inner Shadow Color"
                value={cur.textInnerShadowColor ?? "#000000"}
                fallback="#000000"
                onChange={(hex) => update({ textInnerShadowColor: hex })}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                <label style={fieldLabelStyle}>
                  X (px)
                  <input
                    type="number"
                    step="0.25"
                    value={cur.textInnerShadowX ?? 0}
                    onChange={(e) => update({ textInnerShadowX: Number(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </label>
                <label style={fieldLabelStyle}>
                  Y (px)
                  <input
                    type="number"
                    step="0.25"
                    value={cur.textInnerShadowY ?? 1}
                    onChange={(e) => update({ textInnerShadowY: Number(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </label>
                <label style={fieldLabelStyle}>
                  Blur (px)
                  <input
                    type="number"
                    min="0"
                    step="0.2"
                    value={cur.textInnerShadowBlur ?? 0.8}
                    onChange={(e) => update({ textInnerShadowBlur: Number(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </label>
              </div>
              <SliderNumberRow
                label="Outer Shadow Opacity"
                value={cur.textOuterShadowOpacity ?? 0}
                min={0}
                max={100}
                step={1}
                unit="%"
                onChange={(n) => update({ textOuterShadowOpacity: n })}
              />
            </div>
          </>
        ),
      })}
    </div>
  );
}

// POPUP 2: Metal Finish, Mounting Mode & Synced Rim
export function EcmdMetalButtonFinishPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 344;
  const minH = 380;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnMetalFinish",
    open,
    { top: 96, left: 470, width: 374, height: 470 },
    minW,
    minH
  );
  const parsed = parsePopupConfig<MetalButtonFinishPopupConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<MetalButtonFinishPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocalPatch({});
  }, [props.value]);
  const cur = { ...parsed, ...localPatch };
  const activeFinish: MetalButtonFinishPreset =
    cur.finish === "Aluminum" || cur.finish === "Graphite" ? cur.finish : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];
  const activeMounting: MetalButtonMountingMode = cur.mounting ?? "Raised / Extruded";

  const update = (patch: Partial<MetalButtonFinishPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };

  const selectPreset = (f: MetalButtonFinishPreset) => {
    const p = BUTTON_FINISH_PRESETS[f];
    update({
      finish: f,
      tint: p.tint,
      highlight: p.highlight,
      angle: p.angle,
      grain: p.grain,
      bevel: p.bevel,
    });
  };

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC",
        }}
      >
        <span>Metal Finish, Mounting &amp; Grain</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Metal Finish, Mounting & Grain",
        badge: activeFinish,
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Surface Mounting Profile</span>
              <label style={fieldLabelStyle}>
                Button Profile / Mounting Mode
                <select
                  value={activeMounting}
                  onChange={(e) => update({ mounting: e.target.value as MetalButtonMountingMode })}
                  style={inputStyle}
                >
                  <option value="Raised / Extruded">Raised / Extruded (3D Rim &amp; Drop Shadow)</option>
                  <option value="Flush with seam">Flush with Seam (0.25px Machined Seam, Flat)</option>
                  <option value="Flush seamless">Flush Seamless (Blends Into Metal Panel)</option>
                </select>
              </label>
              {activeMounting === "Raised / Extruded" && (
                <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(cur.matchSides)}
                    onChange={(e) => update({ matchSides: e.target.checked })}
                  />
                  Match 3D Rim &amp; Extrusion Sides to Metal Finish
                </label>
              )}
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Grain Texture Engine</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {(["radial", "linear"] as const).map((gMode) => {
                  const currentGrain = cur.grainStyle ?? "radial";
                  const isAct = currentGrain === gMode;
                  return (
                    <button
                      key={gMode}
                      type="button"
                      onClick={() => update({ grainStyle: gMode })}
                      style={{
                        padding: "6px 8px",
                        borderRadius: 6,
                        border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                        background: isAct ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                        color: isAct ? "#0F766E" : "#334155",
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {gMode === "radial" ? "Circular / Radial Grain" : "Linear Brushed Sheet"}
                    </button>
                  );
                })}
              </div>
              <span style={{ ...sectionTitleStyle, marginTop: 4 }}>Finish Presets</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {(["Steel", "Aluminum", "Graphite"] as const).map((f) => {
                  const isAct = activeFinish === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => selectPreset(f)}
                      style={{
                        padding: "6px 8px",
                        borderRadius: 6,
                        border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                        background: isAct ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                        color: isAct ? "#0F766E" : "#334155",
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
              <HexColorSelectorField
                label="Base Metal Tint"
                value={cur.tint ?? preset.tint}
                fallback={preset.tint}
                onChange={(hex) => update({ tint: hex })}
              />
              <SliderNumberRow
                label="Highlight Intensity"
                value={cur.highlight ?? preset.highlight}
                min={0}
                max={100}
                unit="%"
                onChange={(n) => update({ highlight: n })}
              />
              <SliderNumberRow
                label="Sheen Angle"
                value={cur.angle ?? preset.angle}
                min={0}
                max={360}
                unit="°"
                onChange={(n) => update({ angle: n })}
              />
              <SliderNumberRow
                label="Grain Opacity"
                value={cur.grain ?? preset.grain}
                min={0}
                max={100}
                unit="%"
                onChange={(n) => update({ grain: n })}
              />
              <SliderNumberRow
                label="Bevel Highlight"
                value={cur.bevel ?? preset.bevel}
                min={0}
                max={100}
                unit="%"
                onChange={(n) => update({ bevel: n })}
              />
            </div>
          </>
        ),
      })}
    </div>
  );
}

// POPUP 3: Click Behavior, Hover/Select Motion Actuation & Edge/Stage Glow
export function EcmdMetalButtonBehaviorGlowPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 352;
  const minH = 400;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnBehaviorGlow",
    open,
    { top: 110, left: 500, width: 386, height: 530 },
    minW,
    minH
  );
  const parsed = parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<MetalButtonBehaviorGlowPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocalPatch({});
  }, [props.value]);
  const cur = { ...parsed, ...localPatch };

  const update = (patch: Partial<MetalButtonBehaviorGlowPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC",
        }}
      >
        <span>Click, Motion &amp; Glow Lighting</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Click, Motion Actuation & Glow",
        badge: "Interactive",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Click Selection Behavior</span>
              <label style={fieldLabelStyle}>
                When Clicked
                <select
                  value={cur.clickBehavior ?? "toggle"}
                  onChange={(e) => update({ clickBehavior: e.target.value as ButtonClickSelectionMode })}
                  style={inputStyle}
                >
                  <option value="toggle">Keep Selected / Toggle On &amp; Off</option>
                  <option value="enable-on-click">Immediately Enable &amp; Stay Selected After Click</option>
                  <option value="momentary">Momentary Action (Do Not Stay Selected)</option>
                  <option value="auto">Auto (Smart By Button ID / Label)</option>
                </select>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.defaultPressed)}
                  onChange={(e) => update({ defaultPressed: e.target.checked })}
                />
                Start Enabled / Selected By Default
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.lockPositionWhenSelected)}
                  onChange={(e) => update({ lockPositionWhenSelected: e.target.checked })}
                />
                Lock Position (Disable Hover &amp; Click Movement)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.pressed)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      update({ pressed: true });
                    } else {
                      const next = { ...cur };
                      delete next.pressed;
                      setLocalPatch(next);
                      emitPopupValue(props, next);
                    }
                  }}
                />
                Force Selected Preview Now
              </label>
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Hover &amp; Select Motion Actuation</span>
              <label style={fieldLabelStyle}>
                Hover Direction
                <select
                  value={cur.hoverDirection ?? "Raise"}
                  onChange={(e) => update({ hoverDirection: e.target.value as MetalButtonHoverDirection })}
                  style={inputStyle}
                >
                  <option value="Raise">Raise (Lift Up Off Surface)</option>
                  <option value="Recess / Depress">Recess / Depress (Press Into Surface)</option>
                  <option value="None">None (Stay Still on Hover)</option>
                </select>
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <SliderNumberRow
                  label="Hover Distance"
                  value={cur.hoverDistance ?? 2.4}
                  min={0}
                  max={12}
                  step={0.1}
                  unit="px"
                  onChange={(n) => update({ hoverDistance: Number(n.toFixed(1)) })}
                />
                <SliderNumberRow
                  label="Hover Speed"
                  value={cur.hoverSpeed ?? 220}
                  min={0}
                  max={800}
                  step={10}
                  unit="ms"
                  onChange={(n) => update({ hoverSpeed: n })}
                />
              </div>

              <label style={{ ...fieldLabelStyle, marginTop: 4 }}>
                Selected / Latched Direction
                <select
                  value={cur.selectDirection ?? "Neutral / Flat"}
                  onChange={(e) => update({ selectDirection: e.target.value as MetalButtonSelectDirection })}
                  style={inputStyle}
                >
                  <option value="Recess / Latch In">Recess / Latch In (Stay Physically Depressed)</option>
                  <option value="Raise">Raise (Stay Elevated While Selected)</option>
                  <option value="Neutral / Flat">Neutral / Flat (Resting Plane)</option>
                </select>
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <SliderNumberRow
                  label="Select Distance"
                  value={cur.selectDistance ?? 2}
                  min={0}
                  max={10}
                  step={0.1}
                  unit="px"
                  onChange={(n) => update({ selectDistance: Number(n.toFixed(1)) })}
                />
                <SliderNumberRow
                  label="Select Speed"
                  value={cur.selectSpeed ?? 280}
                  min={0}
                  max={800}
                  step={10}
                  unit="ms"
                  onChange={(n) => update({ selectSpeed: n })}
                />
              </div>
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Active Selected Edge Rim Glow</span>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={cur.edgeGlow !== false}
                  onChange={(e) => update({ edgeGlow: e.target.checked })}
                />
                Enable Outer Edge Glow When Selected
              </label>
              <HexColorSelectorField
                label="Edge & Focus Glow Color"
                value={cur.glowShadowColor ?? "#54E9EA"}
                fallback="#54E9EA"
                onChange={(hex) => update({ glowShadowColor: hex })}
              />
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Ambient Stage Backdrop Light</span>
              <HexColorSelectorField
                label="Stage Glow Color"
                value={cur.glowColor ?? "#A3AD87"}
                fallback="#A3AD87"
                onChange={(hex) => update({ glowColor: hex })}
              />
              <SliderNumberRow
                label="Stage Glow Intensity"
                value={cur.glowIntensity ?? 0}
                min={0}
                max={100}
                step={0.5}
                unit="%"
                onChange={(n) => update({ glowIntensity: n })}
              />
              <SliderNumberRow
                label="Stage Glow Spread"
                value={cur.glowSize ?? 260}
                min={80}
                max={1600}
                step={10}
                unit="px"
                onChange={(n) => update({ glowSize: n })}
              />
            </div>
          </>
        ),
      })}
    </div>
  );
}

// POPUP 4: Dimensions, Circle-Capable Radius (0-999px), 3D Depth & Drop Shadow
export function EcmdMetalButtonDepthShadowPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 340;
  const minH = 320;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnDepthShadow",
    open,
    { top: 144, left: 530, width: 366, height: 390 },
    minW,
    minH
  );
  const parsed = parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<MetalButtonDepthShadowPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocalPatch({});
  }, [props.value]);
  const cur = { ...parsed, ...localPatch };

  const update = (patch: Partial<MetalButtonDepthShadowPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC",
        }}
      >
        <span>Corner, 3D Depth &amp; Shadow</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Corner, 3D Depth & Button Shadow",
        badge: "Geometry",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Corner Radius (Up to 999px Circle) &amp; 3D Depth</span>
              <SliderNumberRow
                label="Corner Radius"
                value={cur.radius ?? 4}
                min={0}
                max={999}
                step={1}
                unit="px"
                onChange={(n) => update({ radius: n })}
              />
              <SliderNumberRow
                label="Edge & Shadow Depth"
                value={cur.depth ?? 3}
                min={0}
                max={24}
                step={0.5}
                unit="px"
                onChange={(n) => update({ depth: n })}
              />
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Unselected Drop Shadow</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <SliderNumberRow
                  label="X Offset"
                  value={cur.shadowX ?? 0}
                  min={-60}
                  max={60}
                  unit="px"
                  onChange={(n) => update({ shadowX: n })}
                />
                <SliderNumberRow
                  label="Y Offset"
                  value={cur.shadowY ?? 14}
                  min={-60}
                  max={100}
                  unit="px"
                  onChange={(n) => update({ shadowY: n })}
                />
                <SliderNumberRow
                  label="Blur"
                  value={cur.shadowBlur ?? 22}
                  min={0}
                  max={120}
                  unit="px"
                  onChange={(n) => update({ shadowBlur: n })}
                />
                <SliderNumberRow
                  label="Spread"
                  value={cur.shadowSpread ?? -8}
                  min={-40}
                  max={60}
                  unit="px"
                  onChange={(n) => update({ shadowSpread: n })}
                />
              </div>
              <HexColorSelectorField
                label="Button Shadow Color"
                value={cur.shadowColor ?? "#000000"}
                fallback="#000000"
                onChange={(hex) => update({ shadowColor: hex })}
              />
            </div>
          </>
        ),
      })}
    </div>
  );
}
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx"), popupControlsCode, "utf8");
console.log("1. Wrote full Alloy controls into src/components/EcmdMetalButtonPopupControls.tsx");

// ============================================================================
// 2. Update src/components/EcmdBrushedSteelButton.tsx
//    Integrates:
//    - parseSanitizedSvg + built-in icons + iconSlot + contentMode (Text / Icon / Icon + Text)
//    - CNC Recessed Engraving (engraveDepth 0-3px, cavity ink contrast, top cut + bottom specular lip)
//      on BOTH .button-label (background-clip:text + text-shadow) and inline <svg><filter> icons!
//    - Engraved Cavity Illumination (selectedGlow, deselectedGlow, hoverGlow, selectedColor, idleColor, labelGlow)
//    - Surface Mounting (Raised / Flush with seam / Flush seamless) + Match Sides to Metal Finish
//    - Rigid-body Hover & Select Actuation solver (computeAlloyRigShadows) + 999px circle radius
// ============================================================================
const steelButtonCode = `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import "../styles/ecmd-brushed-steel-button.css";
import { METAL_THEME_SYNC_EVENT, resolveMatchedMetalGroupForElement, type ResolvedMetalGroupProps } from "./EcmdMetalButtonThemeGroupSection";
import {
  BUTTON_FINISH_PRESETS,
  parsePopupConfig,
  type ButtonClickSelectionMode,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonContentMode,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonFinishPreset,
  type MetalButtonGrainStyle,
  type MetalButtonHoverDirection,
  type MetalButtonLabelPopupConfig,
  type MetalButtonMountingMode,
  type MetalButtonSelectDirection,
} from "./EcmdMetalButtonPopupControls";

export type EcmdButtonMode = ButtonClickSelectionMode;

export interface ParsedAlloySvg {
  viewBox: string;
  vbHeight: number;
  innerHtml: string;
  fill: string;
  stroke: string;
  strokeWidth?: string | undefined;
  strokeLinecap?: "butt" | "round" | "square" | "inherit" | undefined;
  strokeLinejoin?: "miter" | "round" | "bevel" | "inherit" | undefined;
}

export function parseSanitizedSvg(markup?: string | null): ParsedAlloySvg | null {
  if (typeof DOMParser === "undefined" || !markup || !markup.trim()) return null;
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg") return null;
  const tags = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon", "title"]);
  const attrs = new Set([
    "viewBox", "d", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry",
    "width", "height", "points", "transform", "fill", "stroke", "stroke-width",
    "stroke-linecap", "stroke-linejoin", "fill-rule", "clip-rule", "opacity",
  ]);
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (!tags.has(child.localName)) child.remove();
      else walk(child);
    }
    for (const a of Array.from(el.attributes)) {
      if (!attrs.has(a.name) || /url\\s*\\(|[<>]/i.test(a.value)) el.removeAttribute(a.name);
      else if (a.name === "fill" || a.name === "stroke") {
        el.setAttribute(a.name, a.value.trim().toLowerCase() === "none" ? "none" : "currentColor");
      }
    }
  };
  const root = doc.documentElement;
  walk(root);
  const fallbackW = parseFloat(root.getAttribute("width") || "24") || 24;
  const fallbackH = parseFloat(root.getAttribute("height") || "24") || 24;
  const viewBox = root.getAttribute("viewBox") || \`0 0 \${fallbackW} \${fallbackH}\`;
  const parts = viewBox.trim().split(/[\\s,]+/).map(Number);
  const vbHeight = parts.length === 4 && Number.isFinite(parts[3]) && (parts[3] ?? 0) > 0 ? (parts[3] as number) : fallbackH;
  const rootFill = root.getAttribute("fill");
  const rootStroke = root.getAttribute("stroke");
  const serializer = new XMLSerializer();
  const innerHtml = Array.from(root.children)
    .filter((el) => el.localName !== "title")
    .map((el) => serializer.serializeToString(el))
    .join("");
  if (!innerHtml) return null;
  return {
    viewBox,
    vbHeight,
    innerHtml,
    fill: rootFill === "none" ? "none" : "currentColor",
    stroke: rootStroke ? (rootStroke === "none" ? "none" : "currentColor") : "none",
    strokeWidth: root.getAttribute("stroke-width") || undefined,
    strokeLinecap: (root.getAttribute("stroke-linecap") as ParsedAlloySvg["strokeLinecap"]) || undefined,
    strokeLinejoin: (root.getAttribute("stroke-linejoin") as ParsedAlloySvg["strokeLinejoin"]) || undefined,
  };
}

const BUILTIN_ICON_PATHS: Record<string, ReactNode> = {
  Power: (
    <>
      <path d="M12 3v9" />
      <path d="M6.3 5.8a9 9 0 1 0 11.4 0" />
    </>
  ),
  Arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  Plus: <path d="M12 4v16M4 12h16" />,
  Check: <path d="m4 12 5 5L20 6" />,
  Star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  Sparkles: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
    </>
  ),
  Car: (
    <>
      <path d="M5 17h14v-5l-2-5H7L5 12v5z" />
      <circle cx="7.5" cy="17" r="1.5" />
      <circle cx="16.5" cy="17" r="1.5" />
    </>
  ),
};

export interface EcmdBrushedSteelButtonProps {
  lockPositionWhenSelected?: boolean | undefined;
  id?: string | undefined;
  elementId?: string | undefined;
  label?: string | undefined;
  contentMode?: MetalButtonContentMode | undefined;
  icon?: string | undefined;
  iconSvg?: string | undefined;
  iconSize?: number | undefined;
  iconGap?: number | undefined;
  iconPosition?: "Left" | "Right" | undefined;
  iconSlot?: ReactNode | undefined;
  engraveDepth?: number | undefined;
  contrast?: number | undefined;
  selectedGlow?: boolean | undefined;
  deselectedGlow?: boolean | undefined;
  hoverGlow?: boolean | undefined;
  selectedColor?: string | undefined;
  idleColor?: string | undefined;
  labelGlow?: number | undefined;
  mounting?: MetalButtonMountingMode | undefined;
  matchSides?: boolean | undefined;
  hoverDirection?: MetalButtonHoverDirection | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  selectDirection?: MetalButtonSelectDirection | undefined;
  selectDistance?: number | undefined;
  selectSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;
  grainStyle?: MetalButtonGrainStyle | undefined;
  buttonMode?: EcmdButtonMode | undefined;
  clickBehavior?: ButtonClickSelectionMode | undefined;
  finish?: MetalButtonFinishPreset | undefined;
  tint?: string | undefined;
  highlight?: number | undefined;
  angle?: number | undefined;
  grain?: number | undefined;
  bevel?: number | undefined;
  width?: string | number | undefined;
  height?: string | number | undefined;
  radius?: number | undefined;
  depth?: number | undefined;
  glowShadowColor?: string | undefined;
  glowColor?: string | undefined;
  glowIntensity?: number | undefined;
  glowSize?: number | undefined;
  font?: string | undefined;
  fontSize?: number | undefined;
  fontWeight?: string | number | undefined;
  lineHeight?: string | number | undefined;
  labelColor?: string | undefined;
  labelColorOverride?: string | undefined;
  textInnerShadowX?: number | undefined;
  textInnerShadowY?: number | undefined;
  textInnerShadowBlur?: number | undefined;
  textInnerShadowColor?: string | undefined;
  textInnerShadowOpacity?: number | undefined;
  textOuterShadowX?: number | undefined;
  textOuterShadowY?: number | undefined;
  textOuterShadowBlur?: number | undefined;
  textOuterShadowColor?: string | undefined;
  textOuterShadowOpacity?: number | undefined;
  shadowX?: number | undefined;
  shadowY?: number | undefined;
  shadowBlur?: number | undefined;
  shadowSpread?: number | undefined;
  shadowColor?: string | undefined;
  pressed?: boolean | undefined;
  defaultPressed?: boolean | undefined;
  useCustomSlot?: boolean | undefined;
  labelSettings?: MetalButtonLabelPopupConfig | string | undefined;
  finishSettings?: MetalButtonFinishPopupConfig | string | undefined;
  behaviorGlowSettings?: MetalButtonBehaviorGlowPopupConfig | string | undefined;
  depthShadowSettings?: MetalButtonDepthShadowPopupConfig | string | undefined;
  onPressedChange?: ((pressed: boolean) => void) | undefined;
  onAction?: (() => void) | undefined;
  onClick?: (() => void) | undefined;
  children?: ReactNode | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

const LINEAR_GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\\")";

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['’]?s\\s+included\\??|add\\s+to\\s+cart|book\\s+now|checkout|continue|submit|save|close|cancel)$/i;

const fmtPx = (n: number) => \`\${Number(n.toFixed(2))}px\`;

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function resolveCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
    if (trimmed.toLowerCase() === "stretch" || trimmed.toLowerCase() === "fill") return "100%";
    return trimmed;
  }
  return fallback;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || "#54E9EA").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return \`rgba(84, 233, 234, \${alpha})\`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return \`rgba(\${r}, \${g}, \${b}, \${alpha})\`;
}

function contrastInk(tint: string): string {
  const hex = /^#[\\da-f]{6}$/i.test(tint) ? tint : "#a8adb2";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 < 118 ? "#f4f6f1" : "#181e1b";
}

function computeContrastColor(tintHex: string, highlightPct: number, linearMode: boolean): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
  if (!matches || matches.length < 3) return linearMode ? "#101613" : "#39393c";
  const r0 = parseInt(matches[0] ?? "a8", 16) / 255;
  const g0 = parseInt(matches[1] ?? "ad", 16) / 255;
  const b0 = parseInt(matches[2] ?? "b2", 16) / 255;
  const weights: [number, number, number] = [0.2126, 0.7152, 0.0722];

  const luminance = (channels: [number, number, number]) => {
    let sum = 0;
    for (let i = 0; i < 3; i += 1) {
      const c = channels[i] ?? 0;
      const w = weights[i] ?? 0;
      const lin = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      sum += lin * w;
    }
    return sum;
  };

  const darkChannels: [number, number, number] = [r0 * 0.64, g0 * 0.64, b0 * 0.64];
  const lift = 0.15 + (highlightPct / 100) * 0.72;
  const lightChannels: [number, number, number] = [
    r0 + (1 - r0) * lift,
    g0 + (1 - g0) * lift,
    b0 + (1 - b0) * lift,
  ];
  const darkest = luminance(darkChannels);
  const lightest = luminance(lightChannels);
  const isLightSurface = (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05);
  if (linearMode) {
    return isLightSurface ? "#101613" : "#ffffff";
  }
  return isLightSurface ? "#39393c" : "#f4f6f2";
}

function isAutoMomentary(resolvedId?: string, label?: string, rootEl?: HTMLElement | null): boolean {
  if (resolvedId && MOMENTARY_ID_PATTERN.test(resolvedId.trim())) return true;
  if (label && MOMENTARY_LABEL_PATTERN.test(label.trim())) return true;
  if (rootEl) {
    const modeAttr = (rootEl.getAttribute("data-ecmd-btn-mode") || "").trim().toLowerCase();
    if (modeAttr === "momentary" || modeAttr === "action") return true;
    const actionAttr = (rootEl.getAttribute("data-ecmd-action") || "").trim();
    if (actionAttr) return true;
  }
  return false;
}

function computeAlloyRigShadows(opts: {
  mounting: MetalButtonMountingMode;
  matchSides: boolean;
  tint: string;
  depth: number;
  shadowX: number;
  shadowY: number;
  shadowBlur: number;
  shadowSpread: number;
  shadowColor: string;
  isLinearGrain: boolean;
  offset: number;
}) {
  const raised = opts.mounting === "Raised / Extruded";
  const seamless = opts.mounting === "Flush seamless";
  const lift = opts.offset < 0 ? -opts.offset : 0;
  const recess = opts.offset > 0 ? opts.offset : 0;
  const sideMid = opts.matchSides ? \`color-mix(in srgb,\${opts.tint},#000 32%)\` : "#626262";
  const sideDark = opts.matchSides ? \`color-mix(in srgb,\${opts.tint},#000 58%)\` : "#333333";

  const edgeDepth = raised ? (recess > 0 ? Math.max(0, opts.depth - recess) : opts.depth) : 0;
  const edgeTopRatio = opts.isLinearGrain ? 2 / 3 : 0.5;
  const edgeShadow =
    edgeDepth > 0
      ? \`0 \${fmtPx(edgeDepth * edgeTopRatio)} 0 \${sideMid}, 0 \${fmtPx(edgeDepth)} 0 \${sideDark}\`
      : "0 0 0 transparent, 0 0 0 transparent";

  let dropShadow = "0 0 0 0 transparent, 0 0 0 transparent";
  if (raised) {
    const baseDepthRef = opts.isLinearGrain ? 3 : 0.5;
    const baseDropY = opts.shadowY + Math.max(0, opts.depth - baseDepthRef);
    const dropY = lift > 0 ? baseDropY + lift : Math.max(0, baseDropY - recess * 1.5);
    const dropBlur = lift > 0 ? opts.shadowBlur + lift * 1.5 : Math.max(0, opts.shadowBlur - recess * 1.5);
    const contactY = lift > 0 ? 4 + lift : Math.max(0, 4 - recess);
    const contactBlur = lift > 0 ? 6 + lift * 1.2 : Math.max(0, 6 - recess * 1.2);
    dropShadow = \`\${fmtPx(opts.shadowX)} \${fmtPx(dropY)} \${fmtPx(dropBlur)} \${fmtPx(opts.shadowSpread)} \${opts.shadowColor}, 0 \${fmtPx(contactY)} \${fmtPx(contactBlur)} #0006\`;
  } else if (lift > 0) {
    dropShadow = \`\${fmtPx(opts.shadowX)} \${fmtPx(lift * 2)} \${fmtPx(lift * 3.2)} -2px \${opts.shadowColor}, 0 \${fmtPx(lift)} \${fmtPx(lift * 1.6)} #0006\`;
  }

  const socketDepth = raised ? Math.max(0, recess - opts.depth) : recess;
  const socketShadow =
    socketDepth > 0
      ? \`inset 0 \${fmtPx(Math.max(1, socketDepth * 1.05))} \${fmtPx(Math.max(1.8, socketDepth * 2.1))} #000b, inset 0 0.75px 0.4px #0009\`
      : "inset 0 0 0 transparent, inset 0 0 0 transparent";

  const topRimShadow = seamless ? "inset 0 0 0 transparent" : "inset 0 0.25px 0.25px #fff9";
  return {
    edgeDepth,
    edgeShadow,
    dropShadow,
    socketShadow,
    topRimShadow,
    combinedButtonShadow: \`\${edgeShadow}, \${dropShadow}, \${topRimShadow}\`,
  };
}

export function EcmdBrushedSteelButton(props: EcmdBrushedSteelButtonProps) {
  const {
    id,
    elementId,
    label = "Exterior",
    useCustomSlot = false,
    onPressedChange,
    onAction,
    onClick,
    children,
    className = "",
    style,
  } = props;

  const lblCfg = useMemo(() => parsePopupConfig<MetalButtonLabelPopupConfig>(props.labelSettings), [props.labelSettings]);
  const finCfg = useMemo(() => parsePopupConfig<MetalButtonFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const behCfg = useMemo(() => parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.behaviorGlowSettings), [props.behaviorGlowSettings]);
  const geoCfg = useMemo(() => parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.depthShadowSettings), [props.depthShadowSettings]);

  const uid = "ecmd-steel-fx-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const iconFilterId = uid + "-ico";
  const btnUid = uid + "-btn";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;
  const [grpCfg, setGrpCfg] = useState<ResolvedMetalGroupProps | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const syncFromThemeGroups = () => {
      setGrpCfg(resolveMatchedMetalGroupForElement(rootRef.current));
    };
    syncFromThemeGroups();
    const docWin = rootRef.current?.ownerDocument?.defaultView || (typeof window !== "undefined" ? window : null);
    if (!docWin) return;
    docWin.addEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
    docWin.addEventListener("resize", syncFromThemeGroups);
    if (typeof window !== "undefined" && window !== docWin) {
      window.addEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
    }
    return () => {
      docWin.removeEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
      docWin.removeEventListener("resize", syncFromThemeGroups);
      if (typeof window !== "undefined" && window !== docWin) {
        window.removeEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
      }
    };
  }, [className, resolvedId]);

  const grpAny = (grpCfg || {}) as Record<string, any>;

  const width =
    props.width !== undefined && String(props.width) !== "220px"
      ? props.width
      : grpCfg?.width ?? props.width ?? "220px";
  const height =
    props.height !== undefined && String(props.height) !== "35px"
      ? props.height
      : grpCfg?.height ?? props.height ?? "35px";

  const resolvedGrainStyle: MetalButtonGrainStyle =
    (finCfg.grainStyle ?? (props.grainStyle !== undefined && props.grainStyle !== "radial" ? props.grainStyle : undefined) ?? grpCfg?.grainStyle ?? props.grainStyle ?? "radial") === "linear" ? "linear" : "radial";
  const isLinearGrain = resolvedGrainStyle === "linear";

  const resolvedMounting: MetalButtonMountingMode =
    finCfg.mounting ?? props.mounting ?? grpAny.mounting ?? "Raised / Extruded";
  const isSeamless = resolvedMounting === "Flush seamless";
  const isRaised = resolvedMounting === "Raised / Extruded";
  const resolvedMatchSides = Boolean(finCfg.matchSides ?? props.matchSides ?? grpAny.matchSides ?? false);

  const resolvedMode: ButtonClickSelectionMode =
    behCfg.clickBehavior ?? props.clickBehavior ?? (props.buttonMode !== undefined && props.buttonMode !== "auto" ? props.buttonMode : undefined) ?? grpCfg?.clickBehavior ?? props.buttonMode ?? "auto";
  const resolvedDefaultPressed = behCfg.defaultPressed ?? props.defaultPressed ?? grpCfg?.defaultPressed ?? false;
  const controlledPressed = behCfg.pressed !== undefined ? behCfg.pressed : props.pressed !== undefined ? props.pressed : grpCfg?.pressed;

  const effectiveMomentary =
    resolvedMode === "momentary" ||
    (resolvedMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

  const finishRaw = finCfg.finish ?? props.finish ?? grpCfg?.finish ?? "Steel";
  const activeFinish: MetalButtonFinishPreset =
    finishRaw === "Aluminum" || finishRaw === "Graphite" ? finishRaw : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];
  const prevFinishRef = useRef<MetalButtonFinishPreset>(activeFinish);
  const finishChanged = prevFinishRef.current !== activeFinish;

  useEffect(() => {
    prevFinishRef.current = activeFinish;
  }, [activeFinish]);

  const [internalActive, setInternalActive] = useState<boolean>(resolvedDefaultPressed);
  useEffect(() => {
    setInternalActive(resolvedDefaultPressed);
  }, [resolvedDefaultPressed]);

  const isControlled = typeof controlledPressed === "boolean";
  const active = effectiveMomentary ? false : isControlled ? Boolean(controlledPressed) : internalActive;

  function clearSelectionAndFocus(btnEl?: HTMLButtonElement | null) {
    const root = rootRef.current;
    if (root) {
      root.setAttribute("data-ecmd-selected", "false");
    }
    if (btnEl) {
      btnEl.setAttribute("data-ecmd-selected", "false");
      btnEl.setAttribute("aria-pressed", "false");
      btnEl.classList.remove("active", "is-pressed");
      btnEl.blur();
    }
  }

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const btnEl = e.currentTarget;
    const momentaryNow =
      resolvedMode === "momentary" ||
      (resolvedMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

    if (momentaryNow) {
      if (!isControlled && internalActive) {
        setInternalActive(false);
      }
      onAction?.();
      onClick?.();
      clearSelectionAndFocus(btnEl);
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => clearSelectionAndFocus(btnEl));
      }
      return;
    }

    const next = resolvedMode === "enable-on-click" ? true : !active;
    if (!isControlled) {
      setInternalActive(next);
    }
    onPressedChange?.(next);
    onAction?.();
    onClick?.();
  }

  const rawTint = String(finCfg.tint ?? props.tint ?? grpCfg?.tint ?? "").trim();
  const isDefaultSteelTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isDefaultSteelTint
        ? preset.tint
        : rawTint;

  const rawHighlight = finCfg.highlight ?? props.highlight ?? grpCfg?.highlight;
  const resolvedHighlight =
    rawHighlight !== undefined && !(finishChanged && rawHighlight === 65)
      ? clampNum(rawHighlight, preset.highlight, 0, 100)
      : preset.highlight;

  const rawAngle = finCfg.angle ?? props.angle ?? grpCfg?.angle;
  const resolvedAngle =
    rawAngle !== undefined && !(finishChanged && rawAngle === 110)
      ? clampNum(rawAngle, preset.angle, 0, 360)
      : preset.angle;

  const rawGrain = finCfg.grain ?? props.grain ?? grpCfg?.grain;
  const resolvedGrain =
    rawGrain !== undefined && !(finishChanged && rawGrain === 18)
      ? clampNum(rawGrain, preset.grain, 0, 100)
      : preset.grain;

  const rawBevel = finCfg.bevel ?? props.bevel ?? grpCfg?.bevel;
  const resolvedBevel =
    rawBevel !== undefined && !(finishChanged && rawBevel === 60)
      ? clampNum(rawBevel, preset.bevel, 0, 100)
      : preset.bevel;

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  const hasExplicitPropWidth = outerWidth !== "220px";
  const effectiveRootWidth = hasExplicitPropWidth
    ? outerWidth
    : style?.width !== undefined
      ? style.width
      : undefined;

  const resolvedLockPosition = Boolean(
    props.lockPositionWhenSelected ?? behCfg.lockPositionWhenSelected ?? grpAny.lockPositionWhenSelected ?? false
  );

  const resolvedRadius = geoCfg.radius ?? props.radius ?? grpCfg?.radius;
  const defaultDepth = isLinearGrain ? 3 : 0.5;
  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth ?? grpCfg?.depth, defaultDepth, 0, 24);
  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX ?? grpCfg?.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY ?? grpCfg?.shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur ?? grpCfg?.shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread ?? grpCfg?.shadowSpread, -8, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? grpCfg?.shadowColor ?? "#000000").trim() || "#000000";

  // Motion & Actuation (Hover + Select Latch-In / Raise)
  const resolvedHoverDirection: MetalButtonHoverDirection = resolvedLockPosition
    ? "None"
    : (behCfg.hoverDirection ?? props.hoverDirection ?? grpAny.hoverDirection ?? "Raise");
  const resolvedHoverDistance = clampNum(behCfg.hoverDistance ?? props.hoverDistance ?? grpAny.hoverDistance, 2.4, 0, 12);
  const resolvedHoverSpeed = clampNum(behCfg.hoverSpeed ?? props.hoverSpeed ?? grpAny.hoverSpeed, 220, 0, 800);

  const resolvedSelectDirection: MetalButtonSelectDirection = resolvedLockPosition
    ? "Neutral / Flat"
    : (behCfg.selectDirection ?? props.selectDirection ?? grpAny.selectDirection ?? "Neutral / Flat");
  const resolvedSelectDistance = clampNum(behCfg.selectDistance ?? props.selectDistance ?? grpAny.selectDistance, 2, 0, 10);
  const resolvedSelectSpeed = clampNum(behCfg.selectSpeed ?? props.selectSpeed ?? grpAny.selectSpeed, 280, 0, 800);

  const useSelectMotion = active && (resolvedSelectDirection !== "Neutral / Flat" || !hovered);
  const activeMotionDir = useSelectMotion ? resolvedSelectDirection : hovered ? resolvedHoverDirection : "None";
  const activeMotionDist = useSelectMotion ? resolvedSelectDistance : hovered ? resolvedHoverDistance : 0;
  const motionOffset =
    activeMotionDir === "Raise" ? -activeMotionDist : activeMotionDir.startsWith("Recess") ? activeMotionDist : 0;

  const rig = computeAlloyRigShadows({
    mounting: resolvedMounting,
    matchSides: resolvedMatchSides,
    tint: resolvedTint,
    depth: resolvedDepth,
    shadowX: resolvedShadowX,
    shadowY: resolvedShadowY,
    shadowBlur: resolvedShadowBlur,
    shadowSpread: resolvedShadowSpread,
    shadowColor: resolvedShadowColor,
    isLinearGrain,
    offset: motionOffset,
  });

  const machinedRim = resolvedMatchSides
    ? \`conic-gradient(from 30deg,color-mix(in srgb,\${resolvedTint},#fff 55%) 0deg,color-mix(in srgb,\${resolvedTint},#000 32%) 32deg,color-mix(in srgb,\${resolvedTint},#fff 42%) 65deg,color-mix(in srgb,\${resolvedTint},#000 52%) 110deg,color-mix(in srgb,\${resolvedTint},#fff 20%) 145deg,color-mix(in srgb,\${resolvedTint},#fff 62%) 177deg,color-mix(in srgb,\${resolvedTint},#000 38%) 210deg,color-mix(in srgb,\${resolvedTint},#fff 36%) 248deg,color-mix(in srgb,\${resolvedTint},#000 48%) 285deg,color-mix(in srgb,\${resolvedTint},#fff 28%) 322deg,color-mix(in srgb,\${resolvedTint},#fff 55%) 360deg)\`
    : undefined;

  const rimBackgroundOverride = isSeamless
    ? "transparent"
    : isRaised
      ? machinedRim
      : \`color-mix(in srgb,\${resolvedTint},#000 42%)\`;

  const bevelScale = resolvedBevel / 60;
  const sideAlpha = Math.min(1, Number((0.4 * bevelScale).toFixed(3)));
  const topAlpha = Math.min(1, Number((0.6 * bevelScale).toFixed(3)));
  const botAlpha = Math.min(1, Number((0.5 * bevelScale).toFixed(3)));

  const linearBevelTop = Math.min(1, Number(((resolvedBevel / 100) * 1.15).toFixed(3)));
  const linearBevelLeft = Math.min(1, Number(((resolvedBevel / 100) * 0.75).toFixed(3)));
  const linearBevelGlow = Number((linearBevelTop * 0.55).toFixed(3));

  const baseFaceBevel = isSeamless
    ? "inset 0 0 0 transparent"
    : isLinearGrain
      ? \`inset 0 1px 0 rgba(255,255,255,\${linearBevelTop}), inset 1px 0 0 rgba(255,255,255,\${linearBevelLeft}), inset 0 2px 3px rgba(255,255,255,\${linearBevelGlow}), inset 0 -0.25px 0 #0003\`
      : resolvedBevel === 60
        ? "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80"
        : \`inset 0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset -0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset 0 0.5px 0.5px rgba(255,255,255,\${topAlpha}), inset 0 -0.25px 0.25px rgba(255,255,255,\${botAlpha})\`;

  const computedFaceBevel = \`\${baseFaceBevel}, \${rig.socketShadow}\`;

  const hasCustomTint = resolvedTint.toUpperCase() !== "#A8ADB2";
  const hasCustomRadialOverlay =
    !isLinearGrain && (hasCustomTint || resolvedHighlight !== 65 || resolvedAngle !== 110 || resolvedGrain !== 18);

  const resolvedEdgeGlowEnabled = (behCfg.edgeGlow ?? props.edgeGlow ?? grpAny.edgeGlow) !== false;
  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? grpCfg?.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";

  // Content Mode, SVG Icon & CNC Engraving + Cavity Illumination
  const resolvedContentMode: MetalButtonContentMode =
    lblCfg.contentMode ?? props.contentMode ?? grpAny.contentMode ?? "Text only";
  const resolvedIconName = String(lblCfg.icon ?? props.icon ?? grpAny.icon ?? "Plus").trim() || "Plus";
  const resolvedIconSvgRaw = String(lblCfg.iconSvg ?? props.iconSvg ?? grpAny.iconSvg ?? "");
  const resolvedIconSize = clampNum(lblCfg.iconSize ?? props.iconSize ?? grpAny.iconSize, 20, 10, 160);
  const resolvedIconGap = clampNum(lblCfg.iconGap ?? props.iconGap ?? grpAny.iconGap, 8, 0, 48);
  const resolvedIconPosition = (lblCfg.iconPosition ?? props.iconPosition ?? grpAny.iconPosition ?? "Left") === "Right" ? "Right" : "Left";

  const parsedCustomSvg = useMemo(
    () => (resolvedIconName === "Custom" && resolvedIconSvgRaw ? parseSanitizedSvg(resolvedIconSvgRaw) : null),
    [resolvedIconName, resolvedIconSvgRaw]
  );

  const resolvedEngraveDepth = clampNum(lblCfg.engraveDepth ?? props.engraveDepth ?? grpAny.engraveDepth, 0, 0, 3);
  const resolvedContrast = clampNum(lblCfg.contrast ?? props.contrast ?? grpAny.contrast, 85, 0, 100);
  const resolvedSelectedGlow = Boolean(lblCfg.selectedGlow ?? props.selectedGlow ?? grpAny.selectedGlow ?? false);
  const resolvedDeselectedGlow = Boolean(lblCfg.deselectedGlow ?? props.deselectedGlow ?? grpAny.deselectedGlow ?? false);
  const resolvedHoverGlow = Boolean(lblCfg.hoverGlow ?? props.hoverGlow ?? grpAny.hoverGlow ?? false);
  const resolvedSelectedColor = String(lblCfg.selectedColor ?? props.selectedColor ?? grpAny.selectedColor ?? "#54E9EA").trim() || "#54E9EA";
  const resolvedIdleColor = String(lblCfg.idleColor ?? props.idleColor ?? grpAny.idleColor ?? "#D7F4FF").trim() || "#D7F4FF";
  const resolvedLabelGlow = clampNum(lblCfg.labelGlow ?? props.labelGlow ?? grpAny.labelGlow, 8, 0, 30);

  const isCavityLit = active ? resolvedSelectedGlow : hovered ? resolvedHoverGlow || resolvedDeselectedGlow : resolvedDeselectedGlow;
  const activeLightColor = active ? resolvedSelectedColor : resolvedIdleColor;
  const hasEngraveOrCavityGlow = resolvedEngraveDepth > 0 || isCavityLit;

  const rawLabelColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? grpCfg?.labelColor ?? "").trim();
  const baseInk = rawLabelColor || contrastInk(resolvedTint);
  const cavityInk = rawLabelColor ? rawLabelColor : \`color-mix(in srgb,\${baseInk} \${resolvedContrast}%,\${resolvedTint})\`;

  const engravedLabelFill = isCavityLit
    ? \`radial-gradient(ellipse at 50% 54%,#ffffffd9 0%,\${activeLightColor} 54%,color-mix(in srgb,\${activeLightColor} 58%,#000 42%) 100%)\`
    : \`linear-gradient(180deg,color-mix(in srgb,\${cavityInk},#000 \${resolvedEngraveDepth > 0 ? 46 : 0}%) 0%,\${cavityInk} 42%,color-mix(in srgb,\${cavityInk},#000 \${resolvedEngraveDepth > 0 ? 16 : 0}%) 100%)\`;

  const engraveCutColor = resolvedEngraveDepth > 0 ? "rgb(0 0 0 / .34)" : "transparent";
  const engraveLipColor = resolvedEngraveDepth > 0 ? "rgb(255 255 255 / .46)" : "transparent";
  const haloTight = isCavityLit && resolvedLabelGlow > 0 ? \`color-mix(in srgb,\${activeLightColor},transparent 28%)\` : "transparent";
  const haloWide = isCavityLit && resolvedLabelGlow > 0 ? \`color-mix(in srgb,\${activeLightColor},transparent 52%)\` : "transparent";
  const engravedTextShadow = \`0 \${fmtPx(-resolvedEngraveDepth)} \${fmtPx(resolvedEngraveDepth * 0.65)} \${engraveCutColor}, 0 \${fmtPx(resolvedEngraveDepth)} \${fmtPx(resolvedEngraveDepth * 0.4)} \${engraveLipColor}, 0 0 \${fmtPx(resolvedLabelGlow * 0.3)} \${haloTight}, 0 0 \${fmtPx(resolvedLabelGlow)} \${haloWide}\`;

  const customScopedCss = useMemo(() => {
    const rules: string[] = [];
    if (!resolvedEdgeGlowEnabled) {
      rules.push(\`[data-ecmd-steel-btn="\${btnUid}"]::before { opacity: 0 !important; display: none !important; }\`);
    } else if (resolvedGlowShadowColor.toUpperCase() !== "#54E9EA") {
      const c1 = hexToRgba(resolvedGlowShadowColor, 0.8);
      const c2 = hexToRgba(resolvedGlowShadowColor, 0.6);
      const c3 = hexToRgba(resolvedGlowShadowColor, 0.34);
      const c4 = hexToRgba(resolvedGlowShadowColor, 0.16);
      rules.push(
        \`[data-ecmd-steel-btn="\${btnUid}"]::before { box-shadow: 0 0 3px 1px \${c1}, 0 3px 10px 2px \${c2}, 0 7px 24px 5px \${c3}, 0 12px 46px 9px \${c4} !important; }\`
      );
    }
    if (isLinearGrain) {
      rules.push(\`
[data-ecmd-steel-btn="\${btnUid}"] .steel-face {
  background-color: \${resolvedTint} !important;
  background-image:
    linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a),
    linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026) !important;
}
[data-ecmd-steel-btn="\${btnUid}"] .steel-face::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  border-radius: inherit !important;
  background: linear-gradient(\${resolvedAngle}deg, transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent) !important;
  opacity: \${resolvedHighlight / 100} !important;
  mix-blend-mode: normal !important;
}
[data-ecmd-steel-btn="\${btnUid}"] .steel-face::after {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  border-radius: inherit !important;
  background-image: \${LINEAR_GRAIN_DATA_URI} !important;
  background-repeat: repeat !important;
  background-size: 180px 180px !important;
  mix-blend-mode: multiply !important;
  opacity: \${resolvedGrain / 100} !important;
}
\`);
    }
    return rules.join("\\n");
  }, [
    btnUid,
    resolvedEdgeGlowEnabled,
    resolvedGlowShadowColor,
    isLinearGrain,
    resolvedTint,
    resolvedAngle,
    resolvedHighlight,
    resolvedGrain,
  ]);

  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity ?? grpCfg?.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize ?? grpCfg?.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? grpCfg?.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const defaultOutOpacity = isLinearGrain && !hasEngraveOrCavityGlow ? 18 : 0;
  const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity ?? grpCfg?.textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity ?? grpCfg?.textOuterShadowOpacity, defaultOutOpacity, 0, 100) / 100;
  const useCustomTextShadows = !hasEngraveOrCavityGlow && (inOpacity > 0 || outOpacity > 0);
  const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX ?? grpCfg?.textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY ?? grpCfg?.textInnerShadowY, isLinearGrain ? 1 : 0.65, -50, 50);
  const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur ?? grpCfg?.textInnerShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));
  const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? grpCfg?.textInnerShadowColor ?? (isLinearGrain ? "#000000" : "#161618")).trim() || "#161618";

  const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX ?? grpCfg?.textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY ?? grpCfg?.textOuterShadowY, isLinearGrain ? 1 : 0.65, -50, 50);
  const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur ?? grpCfg?.textOuterShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));
  const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? grpCfg?.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";

  const resolvedLabelColor = useMemo(() => {
    if (rawLabelColor) return rawLabelColor;
    if (isLinearGrain || hasCustomTint) {
      return computeContrastColor(resolvedTint, resolvedHighlight, isLinearGrain);
    }
    return undefined;
  }, [rawLabelColor, isLinearGrain, hasCustomTint, resolvedTint, resolvedHighlight]);

  const rawFont = lblCfg.font ?? props.font ?? grpCfg?.font ?? (isLinearGrain ? '"DM Sans", sans-serif' : undefined);
  const resolvedFont = rawFont && String(rawFont).trim() === "inherit" ? "inherit" : rawFont;
  const resolvedFontSize = lblCfg.fontSize ?? props.fontSize ?? grpCfg?.fontSize ?? (isLinearGrain ? 19 : undefined);
  const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight ?? grpCfg?.fontWeight;
  const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight ?? grpCfg?.lineHeight;

  const labelStyle: CSSProperties = {
    position: "relative",
    zIndex: 2,
    ...(resolvedFont && String(resolvedFont).trim() ? { fontFamily: String(resolvedFont).trim() } : {}),
    ...(typeof resolvedFontSize === "number" && Number.isFinite(resolvedFontSize) && resolvedFontSize > 0
      ? { fontSize: \`\${clampNum(resolvedFontSize, 8, 8, 160)}px\` }
      : {}),
    ...(resolvedFontWeight !== undefined && String(resolvedFontWeight).trim() !== ""
      ? { fontWeight: resolvedFontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLineHeight !== undefined && String(resolvedLineHeight).trim() !== ""
      ? { lineHeight: resolvedLineHeight }
      : {}),
    ...(hasEngraveOrCavityGlow
      ? {
          backgroundImage: engravedLabelFill,
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          color: "transparent",
          WebkitTextFillColor: "transparent",
          WebkitTextStroke: "0px transparent",
          textShadow: engravedTextShadow,
        }
      : {
          ...(resolvedLabelColor ? { color: resolvedLabelColor } : {}),
          ...(isLinearGrain
            ? {
                WebkitTextStroke: "0px transparent",
                letterSpacing: "-0.025em",
                textShadow: useCustomTextShadows ? "none" : "0 1px 1px #ffffff30",
              }
            : {}),
          ...(useCustomTextShadows
            ? {
                textShadow: "none",
                WebkitTextStroke: "0px transparent",
                filter: \`url(#\${uid})\`,
              }
            : {}),
        }),
  };

  const rootVars: Record<string, string | number | undefined> = {
    "--button-outer-width": effectiveRootWidth ? String(effectiveRootWidth) : outerWidth,
    "--button-width": "100%",
    "--button-height": outerHeight,
    ...(typeof resolvedRadius === "number" && Number.isFinite(resolvedRadius) && resolvedRadius >= 0
      ? {
          "--ecmd-custom-radius": \`\${clampNum(resolvedRadius, 4, 0, 999)}px\`,
          "--button-radius": \`\${clampNum(resolvedRadius, 4, 0, 999)}px\`,
        }
      : {}),
  };

  const resolvedLabelText = typeof label === "string" && label.length > 0 ? label : "Exterior";
  const activeVbHeight = parsedCustomSvg ? parsedCustomSvg.vbHeight : 24;
  const vbScale = activeVbHeight / Math.max(1, resolvedIconSize);
  const engraveDy = Number((resolvedEngraveDepth * vbScale).toFixed(3));
  const innerGlowBlur = Number(Math.max(0.15, resolvedLabelGlow * 0.22 * vbScale).toFixed(3));
  const outerHaloBlur = Number(Math.max(0.2, resolvedLabelGlow * 0.52 * vbScale).toFixed(3));
  const iconInkColor = isCavityLit ? \`color-mix(in srgb,\${activeLightColor} 82%,#fff)\` : cavityInk;

  const iconElement = props.iconSlot ? (
    <span
      style={{
        width: \`\${resolvedIconSize}px\`,
        height: \`\${resolvedIconSize}px\`,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        color: iconInkColor,
      }}
    >
      {props.iconSlot}
    </span>
  ) : (
    <svg
      viewBox={parsedCustomSvg ? parsedCustomSvg.viewBox : "0 0 24 24"}
      width={resolvedIconSize}
      height={resolvedIconSize}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{
        width: \`\${resolvedIconSize}px\`,
        height: \`\${resolvedIconSize}px\`,
        flexShrink: 0,
        color: iconInkColor,
        overflow: "visible",
      }}
    >
      <defs>
        <filter id={iconFilterId} x="-75%" y="-75%" width="250%" height="250%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={outerHaloBlur} result="haloBlur" />
          <feFlood floodColor={activeLightColor} floodOpacity={isCavityLit && resolvedLabelGlow > 0 ? 0.72 : 0} result="haloColor" />
          <feComposite in="haloColor" in2="haloBlur" operator="in" result="outerHalo" />

          <feOffset in="SourceAlpha" dx="0" dy={engraveDy} result="lipOffset" />
          <feComposite in="lipOffset" in2="SourceAlpha" operator="out" result="lipMask" />
          <feFlood floodColor="#ffffff" floodOpacity={resolvedEngraveDepth > 0 ? 0.68 : 0} result="lipColor" />
          <feComposite in="lipColor" in2="lipMask" operator="in" result="bottomLip" />

          <feGaussianBlur in="SourceAlpha" stdDeviation={innerGlowBlur} result="coreBlur" />
          <feComposite in="coreBlur" in2="SourceAlpha" operator="in" result="coreMask" />
          <feFlood floodColor="#ffffff" floodOpacity={isCavityLit ? 0.78 : 0} result="coreColor" />
          <feComposite in="coreColor" in2="coreMask" operator="in" result="innerGlow" />

          <feOffset in="SourceAlpha" dx="0" dy={engraveDy} result="cutOffset" />
          <feComposite in="SourceAlpha" in2="cutOffset" operator="out" result="cutMask" />
          <feFlood floodColor="#000000" floodOpacity={resolvedEngraveDepth > 0 ? 0.76 : 0} result="cutColor" />
          <feComposite in="cutColor" in2="cutMask" operator="in" result="topCut" />

          <feMerge>
            <feMergeNode in="outerHalo" />
            <feMergeNode in="bottomLip" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerGlow" />
            <feMergeNode in="topCut" />
          </feMerge>
        </filter>
      </defs>
      {parsedCustomSvg ? (
        <g
          filter={\`url(#\${iconFilterId})\`}
          fill={parsedCustomSvg.fill}
          stroke={parsedCustomSvg.stroke}
          {...(parsedCustomSvg.strokeWidth ? { strokeWidth: parsedCustomSvg.strokeWidth } : {})}
          {...(parsedCustomSvg.strokeLinecap ? { strokeLinecap: parsedCustomSvg.strokeLinecap } : {})}
          {...(parsedCustomSvg.strokeLinejoin ? { strokeLinejoin: parsedCustomSvg.strokeLinejoin } : {})}
          dangerouslySetInnerHTML={{ __html: parsedCustomSvg.innerHtml }}
        />
      ) : (
        <g filter={\`url(#\${iconFilterId})\`}>{BUILTIN_ICON_PATHS[resolvedIconName] || BUILTIN_ICON_PATHS.Plus}</g>
      )}
    </svg>
  );

  const activeTransitionMs = active ? resolvedSelectSpeed : hovered ? resolvedHoverSpeed : resolvedSelectSpeed;
  const faceInset = isSeamless ? "0px" : "0.25px";

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      {...(resolvedLockPosition ? { "data-ecmd-lock-selected": "true" } : {})}
      data-ecmd-alloy-motion="true"
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : resolvedMode}
      data-ecmd-selected={active ? "true" : "false"}
      data-ecmd-finish={activeFinish}
      data-ecmd-grain={resolvedGrainStyle}
      data-ecmd-mounting={resolvedMounting}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={\`ecmd-steel-button-root button-mount \${className}\`.trim()}
      style={
        {
          position: "relative",
          maxWidth: "100%",
          minWidth: 0,
          ...rootVars,
          ...style,
          ...(effectiveRootWidth !== undefined ? { width: effectiveRootWidth } : {}),
        } as CSSProperties
      }
    >
      {customScopedCss && <style dangerouslySetInnerHTML={{ __html: customScopedCss }} />}
      {useCustomTextShadows && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none", overflow: "hidden" }}
        >
          <defs>
            <filter id={uid} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
              <feComponentTransfer in="SourceAlpha" result="invAlpha">
                <feFuncA type="table" tableValues="1 0" />
              </feComponentTransfer>
              <feGaussianBlur in="invAlpha" stdDeviation={inBlur} result="blurInv" />
              <feOffset in="blurInv" dx={inDx} dy={inDy} result="offInv" />
              <feFlood floodColor={inColor} floodOpacity={inOpacity} result="inFlood" />
              <feComposite in="inFlood" in2="offInv" operator="in" result="inRaw" />
              <feComposite in="inRaw" in2="SourceAlpha" operator="in" result="inClip" />

              <feGaussianBlur in="SourceAlpha" stdDeviation={outBlur} result="outBlur" />
              <feOffset in="outBlur" dx={outDx} dy={outDy} result="outOff" />
              <feFlood floodColor={outColor} floodOpacity={outOpacity} result="outFlood" />
              <feComposite in="outFlood" in2="outOff" operator="in" result="outShadow" />

              <feMerge>
                <feMergeNode in="outShadow" />
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="inClip" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      )}

      {resolvedGlowIntensity > 0 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: \`min(\${resolvedGlowSize}px, 100%)\`,
            height: \`\${Math.round(resolvedGlowSize / 2.9)}px\`,
            transform: "translate(-50%, -50%)",
            background: \`radial-gradient(ellipse, \${resolvedGlowColor}, transparent 65%)\`,
            opacity: resolvedGlowIntensity / 100,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      <button
        className="steel-button"
        data-ecmd-steel-btn={btnUid}
        style={{
          position: "relative",
          zIndex: 1,
          borderWidth: 0,
          ...(rimBackgroundOverride ? { background: rimBackgroundOverride } : {}),
          transform: resolvedLockPosition ? "none" : \`translateY(\${fmtPx(motionOffset)}) translateZ(0)\`,
          backfaceVisibility: "hidden",
          boxShadow: rig.combinedButtonShadow,
          transition: \`transform \${activeTransitionMs}ms cubic-bezier(.22,1,.36,1), box-shadow \${activeTransitionMs}ms cubic-bezier(.22,1,.36,1)\`,
        }}
        type="button"
        data-ecmd-selected={active ? "true" : "false"}
        {...(effectiveMomentary ? {} : { "aria-pressed": active })}
        aria-label={resolvedLabelText}
        onClick={handleClick}
      >
        <span
          className="steel-face"
          style={{
            inset: faceInset,
            borderRadius: isSeamless ? "var(--button-radius)" : "max(0px, calc(var(--button-radius) - 0.25px))",
            boxShadow: computedFaceBevel,
            overflow: "hidden",
            transition: \`box-shadow \${activeTransitionMs}ms cubic-bezier(.22,1,.36,1)\`,
          }}
        >
          {hasCustomRadialOverlay && (
            <>
              {hasCustomTint && (
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "inherit",
                    backgroundColor: resolvedTint,
                    mixBlendMode: activeFinish === "Graphite" ? "multiply" : "color",
                    opacity: activeFinish === "Graphite" ? 0.78 : 0.85,
                    pointerEvents: "none",
                    zIndex: 0,
                  }}
                />
              )}
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "inherit",
                  backgroundImage: \`conic-gradient(from \${resolvedAngle}deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.68) 38deg, rgba(0,0,0,0.22) 95deg, transparent 150deg, rgba(255,255,255,0.58) 218deg, rgba(0,0,0,0.22) 275deg, transparent 360deg)\`,
                  mixBlendMode: "soft-light",
                  opacity: resolvedHighlight / 100,
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "inherit",
                  backgroundImage:
                    "repeating-radial-gradient(circle at 50% 50%, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 0.7px, rgba(255,255,255,0.32) 0.7px, rgba(255,255,255,0.32) 1.4px, transparent 1.4px, transparent 2.8px)",
                  mixBlendMode: "overlay",
                  opacity: resolvedGrain / 100,
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
            </>
          )}
          {useCustomSlot && children ? (
            <span style={{ position: "relative", zIndex: 2 }}>{children}</span>
          ) : (
            <span
              className="alloy-content"
              style={{
                position: "relative",
                zIndex: 2,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: resolvedIconPosition === "Right" ? "row-reverse" : "row",
                gap: \`\${resolvedIconGap}px\`,
                maxWidth: "100%",
                maxHeight: "100%",
                padding: resolvedContentMode === "Icon only" ? "0px" : "2px 8px",
              }}
            >
              {resolvedContentMode !== "Text only" && iconElement}
              {resolvedContentMode !== "Icon only" && (
                <span className="button-label" style={labelStyle}>
                  {resolvedLabelText}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedSteelButton;
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx"), steelButtonCode, "utf8");
console.log("2. Wrote full Alloy engraving, SVG icon & actuation engine into src/components/EcmdBrushedSteelButton.tsx");

// ============================================================================
// 3. Update src/styles/ecmd-brushed-steel-button.css so CSS hover rule defers to
//    data-ecmd-alloy-motion="true" (so Raise AND Recess/Latch-In work smoothly!)
// ============================================================================
const cssPath = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
let css = fs.readFileSync(cssPath, "utf8").replace(/\r\n/g, "\n");
css = css.replace(
  /\.ecmd-steel-button-root\.button-mount:not\(\[data-ecmd-lock-selected="true"\]\):hover\s+\.steel-button:not\(:active\)\s*\{/,
  '.ecmd-steel-button-root.button-mount:not([data-ecmd-lock-selected="true"]):not([data-ecmd-alloy-motion="true"]):hover .steel-button:not(:active) {'
);
fs.writeFileSync(cssPath, css, "utf8");
console.log("3. Updated src/styles/ecmd-brushed-steel-button.css for Alloy motion solver");

// ============================================================================
// 4. Sync new Alloy fields into Site Themes -> Metal Button Group (EcmdMetalButtonThemeGroupSection.tsx)
// ============================================================================
const grpPath = path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx");
if (fs.existsSync(grpPath)) {
  let grp = fs.readFileSync(grpPath, "utf8").replace(/\r\n/g, "\n");
  grp = grp.replace(/(max[=:]\s*\{?\s*)300(\s*\}?)/g, "$1999$2");
  if (!grp.includes("engraveDepth?:")) {
    grp = grp.replace(
      /(export interface ResolvedMetalGroupProps\s*\{)/,
      `$1
  contentMode?: "Text only" | "Icon only" | "Icon + Text" | undefined;
  icon?: string | undefined;
  iconSvg?: string | undefined;
  iconSize?: number | undefined;
  iconGap?: number | undefined;
  iconPosition?: "Left" | "Right" | undefined;
  engraveDepth?: number | undefined;
  contrast?: number | undefined;
  selectedGlow?: boolean | undefined;
  deselectedGlow?: boolean | undefined;
  hoverGlow?: boolean | undefined;
  selectedColor?: string | undefined;
  idleColor?: string | undefined;
  labelGlow?: number | undefined;
  mounting?: "Raised / Extruded" | "Flush with seam" | "Flush seamless" | undefined;
  matchSides?: boolean | undefined;
  hoverDirection?: "Raise" | "Recess / Depress" | "None" | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  selectDirection?: "Recess / Latch In" | "Raise" | "Neutral / Flat" | undefined;
  selectDistance?: number | undefined;
  selectSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;`
    );
  }
  fs.writeFileSync(grpPath, grp, "utf8");
  console.log("4. Synced Alloy props & 999px radius into EcmdMetalButtonThemeGroupSection.tsx");
}
