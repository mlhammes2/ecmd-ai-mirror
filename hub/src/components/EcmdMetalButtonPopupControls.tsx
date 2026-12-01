import React, { useEffect, useRef, useState } from "react";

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
  transparentSurface?: boolean | undefined;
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
        top: `${opts.box.top}px`,
        left: `${opts.box.left}px`,
        width: `${opts.box.width}px`,
        height: `${opts.box.height}px`,
        minWidth: `${opts.minW}px`,
        minHeight: `${opts.minH}px`,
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
          placeholder={allowAutoClear ? `Auto (${fallback})` : fallback}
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
                            setSvgStatus(`Loaded "${file.name}" into engraved SVG slot.`);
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
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.transparentSurface)}
                  onChange={(e) => update({ transparentSurface: e.target.checked })}
                />
                Transparent Surface (Hide Metal Fill, Grain &amp; Rim)
              </label>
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


const FALLBACK_STUDIO_FONTS = [
  "DM Sans",
  "Inter",
  "Manrope",
  "Plus Jakarta Sans",
  "Montserrat",
  "Poppins",
  "Roboto",
  "Open Sans",
  "Lato",
  "Oswald",
  "Playfair Display",
  "IBM Plex Mono",
  "Georgia",
  "Arial",
  "System UI",
];

function collectPlasmicLoadedFonts(hostEl?: HTMLElement | null): { loaded: Set<string>; all: string[] } {
  const loaded = new Set<string>();
  const docs: Document[] = [];
  if (hostEl?.ownerDocument) docs.push(hostEl.ownerDocument);
  if (typeof document !== "undefined" && !docs.includes(document)) docs.push(document);
  try {
    if (typeof window !== "undefined" && window.parent && window.parent !== window && window.parent.document) {
      docs.push(window.parent.document);
    }
  } catch {}

  for (const doc of docs) {
    try {
      const fontSet = (doc as any).fonts;
      if (fontSet && typeof fontSet[Symbol.iterator] === "function") {
        for (const face of fontSet) {
          const rawFam = typeof face?.family === "string" ? face.family.trim().replace(/^["']|["']$/g, "") : "";
          if (rawFam && !rawFam.startsWith("__") && !/^(FontAwesome|Material Icons|Codicon)/i.test(rawFam)) {
            loaded.add(rawFam);
          }
        }
      }
    } catch {}
    try {
      const links = doc.querySelectorAll('link[href*="fonts.googleapis.com"]');
      links.forEach((lnk) => {
        const href = lnk.getAttribute("href") || "";
        const matches = href.match(/family=([^&:]+)/g) || [];
        matches.forEach((m) => {
          const decoded = decodeURIComponent(m.replace(/^family=/, "")).replace(/\+/g, " ").trim();
          if (decoded) loaded.add(decoded);
        });
      });
    } catch {}
  }

  const combined = new Map<string, string>();
  Array.from(loaded)
    .sort((a, b) => a.localeCompare(b))
    .forEach((f) => combined.set(f.toLowerCase(), f));
  FALLBACK_STUDIO_FONTS.forEach((f) => {
    if (!combined.has(f.toLowerCase())) combined.set(f.toLowerCase(), f);
  });

  return { loaded, all: Array.from(combined.values()) };
}

function toCssFontStack(name: string): string {
  const clean = name.trim();
  if (!clean || clean === "inherit") return "inherit";
  if (clean.toLowerCase() === "system ui") return "system-ui, sans-serif";
  if (clean.includes(",")) return clean;
  if (/\s/.test(clean)) return `"${clean}", sans-serif`;
  return `${clean}, sans-serif`;
}

function displayFontLabel(raw?: string): string {
  if (!raw || !raw.trim()) return "Inherit (Plasmic Default)";
  const trimmed = raw.trim();
  if (trimmed === "inherit") return "Inherit (Plasmic Default)";
  const first = trimmed.split(",")[0] || trimmed;
  return first.trim().replace(/^["']|["']$/g, "");
}

export function EcmdFontFamilyPickerControl(props: any) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [fontCatalog, setFontCatalog] = useState<{ loaded: Set<string>; all: string[] }>({
    loaded: new Set(),
    all: FALLBACK_STUDIO_FONTS,
  });
  const hostRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const rawValue = typeof props?.value === "string" ? props.value : "";

  useEffect(() => {
    if (!open) return;
    setFontCatalog(collectPlasmicLoadedFonts(hostRef.current));
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const doc = hostRef.current?.ownerDocument || document;
    const onOutside = (e: MouseEvent) => {
      if (hostRef.current && !hostRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    doc.addEventListener("mousedown", onOutside, true);
    return () => doc.removeEventListener("mousedown", onOutside, true);
  }, [open]);

  const commitFont = (nextVal: string) => {
    emitPopupValue(props, nextVal as any);
    setOpen(false);
    setQuery("");
  };

  const q = query.trim().toLowerCase();
  const filtered = fontCatalog.all.filter((name) => !q || name.toLowerCase().includes(q));
  const exactMatch = fontCatalog.all.some((name) => name.toLowerCase() === q);

  return (
    <div
      ref={hostRef}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{ position: "relative", width: "100%", fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13, 148, 136, 0.10)" : "#FFFFFF",
          gap: 6,
        }}
      >
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontFamily: rawValue && rawValue !== "inherit" ? rawValue : "inherit",
          }}
        >
          {displayFontLabel(rawValue)}
        </span>
        <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 700, flexShrink: 0 }}>
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 2147483580,
            background: "#FFFFFF",
            border: "1px solid #CBD5E1",
            borderRadius: 8,
            boxShadow: "0 14px 32px rgba(15, 23, 42, 0.22)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: 6, borderBottom: "1px solid #E2E8F0", background: "#F8FAFC", display: "flex", gap: 4 }}>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              placeholder="Search loaded fonts..."
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter" && query.trim()) {
                  commitFont(filtered[0] ? toCssFontStack(filtered[0]) : toCssFontStack(query.trim()));
                }
              }}
              style={{ ...inputStyle, fontSize: 11 }}
            />
            {rawValue && (
              <button
                type="button"
                title="Reset to Inherit"
                onClick={() => commitFont("")}
                style={{
                  border: "1px solid #CBD5E1",
                  background: "#FFFFFF",
                  color: "#64748B",
                  borderRadius: 5,
                  padding: "0 6px",
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                Reset
              </button>
            )}
          </div>

          <div style={{ maxHeight: 220, overflowY: "auto", padding: 4, display: "flex", flexDirection: "column", gap: 2 }}>
            {!q && (
              <button
                type="button"
                onClick={() => commitFont("inherit")}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "5px 8px",
                  borderRadius: 5,
                  border: "none",
                  background: !rawValue || rawValue === "inherit" ? "rgba(13,148,136,0.14)" : "transparent",
                  color: "#0F172A",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Inherit (Plasmic Default)
              </button>
            )}

            {filtered.map((fontName) => {
              const stack = toCssFontStack(fontName);
              const isSelected = displayFontLabel(rawValue).toLowerCase() === fontName.toLowerCase();
              const isLoaded = fontCatalog.loaded.has(fontName);
              return (
                <button
                  key={fontName}
                  type="button"
                  onClick={() => commitFont(stack)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    textAlign: "left",
                    padding: "5px 8px",
                    borderRadius: 5,
                    border: "none",
                    background: isSelected ? "rgba(13,148,136,0.14)" : "transparent",
                    color: "#0F172A",
                    fontSize: 12,
                    fontFamily: stack,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fontName}</span>
                  {isLoaded && (
                    <span
                      style={{
                        fontFamily: "Inter, system-ui, sans-serif",
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#0F766E",
                        background: "rgba(13,148,136,0.12)",
                        padding: "1px 5px",
                        borderRadius: 999,
                        flexShrink: 0,
                      }}
                    >
                      Loaded
                    </span>
                  )}
                </button>
              );
            })}

            {q && !exactMatch && (
              <button
                type="button"
                onClick={() => commitFont(toCssFontStack(query.trim()))}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "6px 8px",
                  borderRadius: 5,
                  border: "1px dashed #0D9488",
                  background: "rgba(13,148,136,0.08)",
                  color: "#0F766E",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: 2,
                }}
              >
                Use custom font: "{query.trim()}"
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
