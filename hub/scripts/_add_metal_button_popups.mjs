import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const compDir = path.join(hubDir, "src", "components");
const popupCtrlPath = path.join(compDir, "EcmdMetalButtonPopupControls.tsx");
const steelBtnPath = path.join(compDir, "EcmdBrushedSteelButton.tsx");
const metalBtnPath = path.join(compDir, "EcmdBrushedMetalButton.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(compDir)) {
  throw new Error(`Missing components folder: ${compDir}`);
}

// 1. Create shared Groups-style draggable/resizable popup controls for both buttons
const popupCtrlCode = `import React, { useEffect, useRef, useState } from "react";

export type ButtonClickSelectionMode =
  | "auto"
  | "toggle"
  | "enable-on-click"
  | "momentary";

export type MetalButtonFinishPreset = "Steel" | "Aluminum" | "Graphite";

export interface MetalButtonLabelPopupConfig {
  font?: string;
  fontSize?: number;
  fontWeight?: string;
  lineHeight?: string | number;
  labelColor?: string;
  textInnerShadowOpacity?: number;
  textInnerShadowColor?: string;
  textInnerShadowX?: number;
  textInnerShadowY?: number;
  textInnerShadowBlur?: number;
  textOuterShadowOpacity?: number;
  textOuterShadowColor?: string;
  textOuterShadowX?: number;
  textOuterShadowY?: number;
  textOuterShadowBlur?: number;
}

export interface MetalButtonFinishPopupConfig {
  finish?: MetalButtonFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
}

export interface MetalButtonBehaviorGlowPopupConfig {
  clickBehavior?: ButtonClickSelectionMode;
  pressed?: boolean;
  defaultPressed?: boolean;
  glowShadowColor?: string;
  glowColor?: string;
  glowIntensity?: number;
  glowSize?: number;
}

export interface MetalButtonDepthShadowPopupConfig {
  radius?: number;
  depth?: number;
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowSpread?: number;
  shadowColor?: string;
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
  "#54E9EA", "#22D3EE", "#14B8A6", "#0D9488", "#10B981", "#84CC16", "#A3AD87", "#F8FAFC",
  "#38BDF8", "#6366F1", "#A855F7", "#EC4899", "#F43F5E", "#F97316", "#F59E0B", "#000000",
];

const FONT_OPTIONS = [
  { label: "DM Sans", value: '"DM Sans", sans-serif' },
  { label: "Inter", value: '"Inter", sans-serif' },
  { label: "Manrope", value: '"Manrope", sans-serif' },
  { label: "IBM Plex Mono", value: '"IBM Plex Mono", monospace' },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "System UI", value: "system-ui, sans-serif" },
];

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

function renderFloatingPopupWindow(opts: {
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
  value?: string;
  fallback: string;
  allowAutoClear?: boolean;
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
  step?: number;
  unit?: string;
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

// POPUP 1: Label Typography + Inner/Outer Label Shadows
export function EcmdMetalButtonLabelPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 348;
  const minH = 380;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnLabelTypography",
    open,
    { top: 72, left: 440, width: 376, height: 490 },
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
        <span>Label, Font &amp; Text Shadows</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Label Font & Text Shadows",
        badge: "Typography",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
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
                  placeholder={'"DM Sans", sans-serif'}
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
                label="Label Text Color"
                value={cur.labelColor}
                fallback="#202625"
                allowAutoClear
                onChange={(hex) => update({ labelColor: hex })}
              />
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Inner Text Shadow (Engraved Inside Letters)</span>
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
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Outer Text Shadow (Drop / Rim Around Letters)</span>
              <SliderNumberRow
                label="Outer Shadow Opacity"
                value={cur.textOuterShadowOpacity ?? 18}
                min={0}
                max={100}
                step={1}
                unit="%"
                onChange={(n) => update({ textOuterShadowOpacity: n })}
              />
              <HexColorSelectorField
                label="Outer Shadow Color"
                value={cur.textOuterShadowColor ?? "#FFFFFF"}
                fallback="#FFFFFF"
                onChange={(hex) => update({ textOuterShadowColor: hex })}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                <label style={fieldLabelStyle}>
                  X (px)
                  <input
                    type="number"
                    step="0.25"
                    value={cur.textOuterShadowX ?? 0}
                    onChange={(e) => update({ textOuterShadowX: Number(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </label>
                <label style={fieldLabelStyle}>
                  Y (px)
                  <input
                    type="number"
                    step="0.25"
                    value={cur.textOuterShadowY ?? 1}
                    onChange={(e) => update({ textOuterShadowY: Number(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </label>
                <label style={fieldLabelStyle}>
                  Blur (px)
                  <input
                    type="number"
                    min="0"
                    step="0.2"
                    value={cur.textOuterShadowBlur ?? 0.8}
                    onChange={(e) => update({ textOuterShadowBlur: Number(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </label>
              </div>
            </div>
          </>
        ),
      })}
    </div>
  );
}

// POPUP 2: Metal Finish, Sheen & Grain
export function EcmdMetalButtonFinishPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 340;
  const minH = 340;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnMetalFinish",
    open,
    { top: 96, left: 470, width: 366, height: 410 },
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
        <span>Metal Finish, Sheen &amp; Grain</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Metal Finish, Sheen & Grain",
        badge: activeFinish,
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <div style={sectionCardStyle}>
            <span style={sectionTitleStyle}>Finish Presets</span>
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
        ),
      })}
    </div>
  );
}

// POPUP 3: Click Behavior & Active / Stage Glow
export function EcmdMetalButtonBehaviorGlowPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 344;
  const minH = 340;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useDraggableGroupsWindow(
    "btnBehaviorGlow",
    open,
    { top: 120, left: 500, width: 372, height: 430 },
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
        <span>Click Mode &amp; Glow Lighting</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderFloatingPopupWindow({
        open,
        onClose: () => setOpen(false),
        title: "Click Selection & Glow Lighting",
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
                  checked={Boolean(cur.pressed)}
                  onChange={(e) => update({ pressed: e.target.checked ? true : undefined })}
                />
                Force Selected Preview Now
              </label>
            </div>

            <div style={sectionCardStyle}>
              <span style={sectionTitleStyle}>Active Selected Glow Shadow</span>
              <HexColorSelectorField
                label="Glow Shadow Color (Selected Rim)"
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

// POPUP 4: Dimensions, 3D Depth & Unselected Button Shadow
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
              <span style={sectionTitleStyle}>Corner Radius &amp; 3D Rim Depth</span>
              <SliderNumberRow
                label="Corner Radius"
                value={cur.radius ?? 4}
                min={0}
                max={100}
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

// 2. Upgrade EcmdBrushedSteelButton.tsx (preserving radial grain + adding popup configs & new props)
const steelBtnCode = `import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import "../styles/ecmd-brushed-steel-button.css";
import {
  BUTTON_FINISH_PRESETS,
  parsePopupConfig,
  type ButtonClickSelectionMode,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonFinishPreset,
  type MetalButtonLabelPopupConfig,
} from "./EcmdMetalButtonPopupControls";

export type EcmdButtonMode = ButtonClickSelectionMode;

export interface EcmdBrushedSteelButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  buttonMode?: EcmdButtonMode;
  clickBehavior?: ButtonClickSelectionMode;
  finish?: MetalButtonFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
  width?: string | number;
  height?: string | number;
  radius?: number;
  depth?: number;
  glowShadowColor?: string;
  glowColor?: string;
  glowIntensity?: number;
  glowSize?: number;
  font?: string;
  fontSize?: number;
  fontWeight?: string | number;
  lineHeight?: string | number;
  labelColor?: string;
  textInnerShadowX?: number;
  textInnerShadowY?: number;
  textInnerShadowBlur?: number;
  textInnerShadowColor?: string;
  textInnerShadowOpacity?: number;
  textOuterShadowX?: number;
  textOuterShadowY?: number;
  textOuterShadowBlur?: number;
  textOuterShadowColor?: string;
  textOuterShadowOpacity?: number;
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowSpread?: number;
  shadowColor?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  labelSettings?: MetalButtonLabelPopupConfig | string;
  finishSettings?: MetalButtonFinishPopupConfig | string;
  behaviorGlowSettings?: MetalButtonBehaviorGlowPopupConfig | string;
  depthShadowSettings?: MetalButtonDepthShadowPopupConfig | string;
  onPressedChange?: (pressed: boolean) => void;
  onAction?: () => void;
  className?: string;
  style?: CSSProperties;
}

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['\u2019]?s\\s+included\\??|add\\s+to\\s+cart|book\\s+now|checkout|continue|submit|save|close|cancel)$/i;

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

function computeContrastColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
  if (!matches || matches.length < 3) return "#39393c";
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
  return (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05) ? "#39393c" : "#f4f6f2";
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

export function EcmdBrushedSteelButton(props: EcmdBrushedSteelButtonProps) {
  const {
    id,
    elementId,
    label = "Exterior",
    width = "220px",
    height = "35px",
    onPressedChange,
    onAction,
    className = "",
    style,
  } = props;

  const lblCfg = useMemo(() => parsePopupConfig<MetalButtonLabelPopupConfig>(props.labelSettings), [props.labelSettings]);
  const finCfg = useMemo(() => parsePopupConfig<MetalButtonFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const behCfg = useMemo(() => parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.behaviorGlowSettings), [props.behaviorGlowSettings]);
  const geoCfg = useMemo(() => parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.depthShadowSettings), [props.depthShadowSettings]);

  const uid = "ecmd-steel-fx-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const btnUid = uid + "-btn";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;

  const resolvedMode: ButtonClickSelectionMode =
    behCfg.clickBehavior ?? props.clickBehavior ?? props.buttonMode ?? "auto";
  const resolvedDefaultPressed = behCfg.defaultPressed ?? props.defaultPressed ?? false;
  const controlledPressed = behCfg.pressed !== undefined ? behCfg.pressed : props.pressed;

  const effectiveMomentary =
    resolvedMode === "momentary" ||
    (resolvedMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

  const finishRaw = finCfg.finish ?? props.finish ?? "Steel";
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
  }

  const rawTint = String(finCfg.tint ?? props.tint ?? "").trim();
  const isDefaultSteelTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isDefaultSteelTint
        ? preset.tint
        : rawTint;

  const rawHighlight = finCfg.highlight ?? props.highlight;
  const resolvedHighlight =
    rawHighlight !== undefined && !(finishChanged && rawHighlight === 65)
      ? clampNum(rawHighlight, preset.highlight, 0, 100)
      : preset.highlight;

  const rawAngle = finCfg.angle ?? props.angle;
  const resolvedAngle =
    rawAngle !== undefined && !(finishChanged && rawAngle === 110)
      ? clampNum(rawAngle, preset.angle, 0, 360)
      : preset.angle;

  const rawGrain = finCfg.grain ?? props.grain;
  const resolvedGrain =
    rawGrain !== undefined && !(finishChanged && rawGrain === 18)
      ? clampNum(rawGrain, preset.grain, 0, 100)
      : preset.grain;

  const rawBevel = finCfg.bevel ?? props.bevel;
  const resolvedBevel =
    rawBevel !== undefined && !(finishChanged && rawBevel === 60)
      ? clampNum(rawBevel, preset.bevel, 0, 100)
      : preset.bevel;

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  const hasExplicitPropWidth = outerWidth !== "220px";
  const resolvedRadius = geoCfg.radius ?? props.radius;
  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth, 0.5, 0, 24);
  const edgeTop = Number((resolvedDepth * 0.5).toFixed(2));

  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread, -8, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? "#000000").trim() || "#000000";

  const isDefaultButtonShadow =
    resolvedShadowX === 0 &&
    resolvedShadowY === 14 &&
    resolvedShadowBlur === 22 &&
    resolvedShadowSpread === -8 &&
    resolvedShadowColor.toLowerCase() === "#000000" &&
    resolvedDepth === 0.5;

  const computedButtonShadow = isDefaultButtonShadow
    ? "0 0.25px 0 #626262, 0 0.5px 0 #333333, 0 14px 22px -8px #000c, 0 4px 6px #0008, inset 0 0.25px 0.25px #fff"
    : \`0 \${edgeTop}px 0 #626262, 0 \${resolvedDepth}px 0 #333333, \${resolvedShadowX}px \${Number((resolvedShadowY + resolvedDepth - 0.5).toFixed(2))}px \${resolvedShadowBlur}px \${resolvedShadowSpread}px \${resolvedShadowColor}, inset 0 0.25px 0.25px #fff\`;

  const bevelScale = resolvedBevel / 60;
  const sideAlpha = Math.min(1, Number((0.4 * bevelScale).toFixed(3)));
  const topAlpha = Math.min(1, Number((0.6 * bevelScale).toFixed(3)));
  const botAlpha = Math.min(1, Number((0.5 * bevelScale).toFixed(3)));
  const computedFaceBevel =
    resolvedBevel === 60
      ? "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80"
      : \`inset 0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset -0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset 0 0.5px 0.5px rgba(255,255,255,\${topAlpha}), inset 0 -0.25px 0.25px rgba(255,255,255,\${botAlpha})\`;

  const hasCustomTint = resolvedTint.toUpperCase() !== "#A8ADB2";
  const hasCustomRadialOverlay =
    hasCustomTint || resolvedHighlight !== 65 || resolvedAngle !== 110 || resolvedGrain !== 18;

  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";
  const hasCustomGlowShadowColor = resolvedGlowShadowColor.toUpperCase() !== "#54E9EA";
  const activeGlowRule = useMemo(() => {
    if (!hasCustomGlowShadowColor) return "";
    const c1 = hexToRgba(resolvedGlowShadowColor, 0.8);
    const c2 = hexToRgba(resolvedGlowShadowColor, 0.6);
    const c3 = hexToRgba(resolvedGlowShadowColor, 0.34);
    const c4 = hexToRgba(resolvedGlowShadowColor, 0.16);
    return \`[data-ecmd-steel-btn="\${btnUid}"]::before { box-shadow: 0 0 3px 1px \${c1}, 0 3px 10px 2px \${c2}, 0 7px 24px 5px \${c3}, 0 12px 46px 9px \${c4} !important; }\`;
  }, [btnUid, hasCustomGlowShadowColor, resolvedGlowShadowColor]);

  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity, 0, 0, 100) / 100;
  const useCustomTextShadows = inOpacity > 0 || outOpacity > 0;
  const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY, 0.65, -50, 50);
  const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur, 0.5, 0, 40));
  const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? "#161618").trim() || "#161618";

  const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY, 0.65, -50, 50);
  const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur, 0.5, 0, 40));
  const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";

  const rawLabelColor = String(lblCfg.labelColor ?? props.labelColor ?? "").trim();
  const resolvedLabelColor = useMemo(() => {
    if (rawLabelColor) return rawLabelColor;
    if (hasCustomTint) return computeContrastColor(resolvedTint, resolvedHighlight);
    return undefined;
  }, [rawLabelColor, hasCustomTint, resolvedTint, resolvedHighlight]);

  const resolvedFont = lblCfg.font ?? props.font;
  const resolvedFontSize = lblCfg.fontSize ?? props.fontSize;
  const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight;
  const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight;

  const labelStyle: CSSProperties = {
    position: "relative",
    zIndex: 2,
    ...(resolvedFont && String(resolvedFont).trim() ? { fontFamily: String(resolvedFont).trim() } : {}),
    ...(typeof resolvedFontSize === "number" && Number.isFinite(resolvedFontSize) && resolvedFontSize > 0
      ? { fontSize: \`\${clampNum(resolvedFontSize, 19, 8, 160)}px\` }
      : {}),
    ...(resolvedFontWeight !== undefined && String(resolvedFontWeight).trim() !== ""
      ? { fontWeight: resolvedFontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLineHeight !== undefined && String(resolvedLineHeight).trim() !== ""
      ? { lineHeight: resolvedLineHeight }
      : {}),
    ...(resolvedLabelColor ? { color: resolvedLabelColor } : {}),
    ...(useCustomTextShadows
      ? {
          textShadow: "none",
          WebkitTextStroke: "0px transparent",
          filter: \`url(#\${uid})\`,
        }
      : {}),
  };

  const rootVars: Record<string, string | number | undefined> = {
    "--button-outer-width": outerWidth,
    "--button-width": "100%",
    "--button-height": outerHeight,
    ...(typeof resolvedRadius === "number" && Number.isFinite(resolvedRadius) && resolvedRadius >= 0
      ? { "--button-radius": \`\${clampNum(resolvedRadius, 4, 0, 180)}px\` }
      : {}),
  };

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : resolvedMode}
      data-ecmd-selected={active ? "true" : "false"}
      data-ecmd-finish={activeFinish}
      className={\`ecmd-steel-button-root button-mount \${className}\`.trim()}
      style={
        {
          position: "relative",
          ...rootVars,
          ...(hasExplicitPropWidth ? { width: outerWidth } : {}),
          ...style,
        } as CSSProperties
      }
    >
      {activeGlowRule && <style dangerouslySetInnerHTML={{ __html: activeGlowRule }} />}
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
          boxShadow: computedButtonShadow,
        }}
        type="button"
        data-ecmd-selected={active ? "true" : "false"}
        aria-pressed={effectiveMomentary ? undefined : active}
        onClick={handleClick}
      >
        <span
          className="steel-face"
          style={{
            inset: "0.25px",
            borderRadius: "calc(var(--button-radius) - 0.25px)",
            boxShadow: computedFaceBevel,
            overflow: "hidden",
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
          <span className="button-label" style={labelStyle}>
            {label}
          </span>
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedSteelButton;
`;

// 3. Upgrade EcmdBrushedMetalButton.tsx with popup configs & new props
const metalBtnCode = `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  BUTTON_FINISH_PRESETS,
  parsePopupConfig,
  type ButtonClickSelectionMode,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonFinishPreset,
  type MetalButtonLabelPopupConfig,
} from "./EcmdMetalButtonPopupControls";

export type AlloyFinishPreset = MetalButtonFinishPreset;

export interface EcmdBrushedMetalButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  clickBehavior?: ButtonClickSelectionMode;
  finish?: AlloyFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
  width?: string | number;
  height?: string | number;
  radius?: number;
  depth?: number;
  glowShadowColor?: string;
  glowColor?: string;
  glowIntensity?: number;
  glowSize?: number;
  font?: string;
  fontSize?: number;
  fontWeight?: string | number;
  lineHeight?: string | number;
  labelColor?: string;
  labelColorOverride?: string;
  textInnerShadowX?: number;
  textInnerShadowY?: number;
  textInnerShadowBlur?: number;
  textInnerShadowColor?: string;
  textInnerShadowOpacity?: number;
  textOuterShadowX?: number;
  textOuterShadowY?: number;
  textOuterShadowBlur?: number;
  textOuterShadowColor?: string;
  textOuterShadowOpacity?: number;
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowSpread?: number;
  shadowColor?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  useCustomSlot?: boolean;
  labelSettings?: MetalButtonLabelPopupConfig | string;
  finishSettings?: MetalButtonFinishPopupConfig | string;
  behaviorGlowSettings?: MetalButtonBehaviorGlowPopupConfig | string;
  depthShadowSettings?: MetalButtonDepthShadowPopupConfig | string;
  onPressedChange?: (pressed: boolean) => void;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\\")";

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['\u2019]?s\\s+included\\??|add\\s+to\\s+cart|book\\s+now|checkout|continue|submit|save|close|cancel)$/i;

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function resolveFlexibleCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    const lower = trimmed.toLowerCase();
    if (lower === "stretch" || lower === "fill") return "100%";
    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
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

function computeLabelColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
  if (!matches || matches.length < 3) return "#101613";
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
  return (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05) ? "#101613" : "#ffffff";
}

export function EcmdBrushedMetalButton(props: EcmdBrushedMetalButtonProps) {
  const {
    id,
    elementId,
    label = "Exterior",
    width = "100%",
    height = "35px",
    useCustomSlot = false,
    onPressedChange,
    onClick,
    children,
    className = "",
    style,
  } = props;

  const lblCfg = useMemo(() => parsePopupConfig<MetalButtonLabelPopupConfig>(props.labelSettings), [props.labelSettings]);
  const finCfg = useMemo(() => parsePopupConfig<MetalButtonFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const behCfg = useMemo(() => parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.behaviorGlowSettings), [props.behaviorGlowSettings]);
  const geoCfg = useMemo(() => parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.depthShadowSettings), [props.depthShadowSettings]);

  const uid = "ecmd-metal-btn-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = uid + "-txt-fx";
  const resolvedId = elementId || id || undefined;

  const finishRaw = finCfg.finish ?? props.finish ?? "Steel";
  const activeFinish: AlloyFinishPreset =
    finishRaw === "Aluminum" || finishRaw === "Graphite" ? finishRaw : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];
  const prevFinishRef = useRef<AlloyFinishPreset>(activeFinish);
  const finishChanged = prevFinishRef.current !== activeFinish;

  useEffect(() => {
    prevFinishRef.current = activeFinish;
  }, [activeFinish]);

  const resolvedMode: ButtonClickSelectionMode =
    behCfg.clickBehavior ?? props.clickBehavior ?? "toggle";
  const resolvedDefaultPressed = behCfg.defaultPressed ?? props.defaultPressed ?? false;
  const controlledPressed = behCfg.pressed !== undefined ? behCfg.pressed : props.pressed;

  const [internalPressed, setInternalPressed] = useState<boolean>(resolvedDefaultPressed);
  useEffect(() => {
    setInternalPressed(resolvedDefaultPressed);
  }, [resolvedDefaultPressed]);

  const isMomentary =
    resolvedMode === "momentary" ||
    (resolvedMode === "auto" &&
      Boolean(
        (resolvedId && MOMENTARY_ID_PATTERN.test(resolvedId.trim())) ||
          (label && MOMENTARY_LABEL_PATTERN.test(label.trim()))
      ));

  const isControlled = typeof controlledPressed === "boolean";
  const isPressed = isMomentary ? false : isControlled ? Boolean(controlledPressed) : internalPressed;

  const rawTint = String(finCfg.tint ?? props.tint ?? "").trim();
  const isLegacyDefaultTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isLegacyDefaultTint
        ? preset.tint
        : rawTint;

  const rawHighlight = finCfg.highlight ?? props.highlight;
  const resolvedHighlight =
    rawHighlight !== undefined && !(finishChanged && rawHighlight === 65)
      ? clampNum(rawHighlight, preset.highlight, 0, 100)
      : preset.highlight;

  const rawAngle = finCfg.angle ?? props.angle;
  const resolvedAngle =
    rawAngle !== undefined && !(finishChanged && rawAngle === 110)
      ? clampNum(rawAngle, preset.angle, 0, 360)
      : preset.angle;

  const rawGrain = finCfg.grain ?? props.grain;
  const resolvedGrain =
    rawGrain !== undefined && !(finishChanged && rawGrain === 18)
      ? clampNum(rawGrain, preset.grain, 0, 100)
      : preset.grain;

  const rawBevel = finCfg.bevel ?? props.bevel;
  const resolvedBevel =
    rawBevel !== undefined && !(finishChanged && rawBevel === 60)
      ? clampNum(rawBevel, preset.bevel, 0, 100)
      : preset.bevel;

  const propOuterWidth = resolveFlexibleCssSize(width, "100%");
  const propOuterHeight = resolveFlexibleCssSize(height, "35px");
  const hasExplicitNonDefaultWidth = propOuterWidth !== "220px" && propOuterWidth !== "100%";
  const rootWidth = hasExplicitNonDefaultWidth
    ? propOuterWidth
    : style?.width !== undefined
      ? style.width
      : propOuterWidth;

  const resolvedRadius = clampNum(geoCfg.radius ?? props.radius, 4, 0, 180);
  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth, 3, 0, 24);
  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";
  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const resolvedFont = String(lblCfg.font ?? props.font ?? '"DM Sans", sans-serif').trim() || '"DM Sans", sans-serif';
  const resolvedFontSize = clampNum(lblCfg.fontSize ?? props.fontSize, 19, 8, 160);
  const resolvedFontWeight = String(lblCfg.fontWeight ?? props.fontWeight ?? "700").trim() || "700";
  const rawLineHeight = lblCfg.lineHeight ?? props.lineHeight ?? 1.1;
  const resolvedLineHeight = String(rawLineHeight).trim() || "1.1";

  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread, -8, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? "#000000").trim() || "#000000";
  const resolvedLabel = typeof label === "string" && label.length > 0 ? label : "Exterior";

  const explicitColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? "").trim();
  const resolvedTextColor = explicitColor || computeLabelColor(resolvedTint, resolvedHighlight);

  const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity, 18, 0, 100) / 100;
  const hasTextFilter = inOpacity > 0 || outOpacity > 0;
  const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY, 1, -50, 50);
  const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur, 0.8, 0, 40));
  const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? "#000000").trim() || "#000000";

  const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY, 1, -50, 50);
  const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur, 0.8, 0, 40));
  const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";

  const edgeTop = Number(((resolvedDepth * 2) / 3).toFixed(2));
  const pressedOffset = Math.min(resolvedDepth, 3);
  const hoverShadowY = Number((resolvedShadowY + 3.6).toFixed(2));
  const hoverShadowBlur = Number((resolvedShadowBlur + 3.6).toFixed(2));

  const cssBlock = useMemo(() => {
    const bevelTopAlpha = Math.min(1, Number(((resolvedBevel / 100) * 1.15).toFixed(3)));
    const bevelLeftAlpha = Math.min(1, Number(((resolvedBevel / 100) * 0.75).toFixed(3)));
    const bevelTopGlow = Number((bevelTopAlpha * 0.55).toFixed(3));
    const glowC1 = hexToRgba(resolvedGlowShadowColor, 0.8);
    const glowC2 = hexToRgba(resolvedGlowShadowColor, 0.6);
    const glowC3 = hexToRgba(resolvedGlowShadowColor, 0.34);
    const glowC4 = hexToRgba(resolvedGlowShadowColor, 0.16);

    return \`
[data-ecmd-metal-btn="\${uid}"] {
  --metal-tint: \${resolvedTint};
  --highlight-intensity: \${resolvedHighlight / 100};
  --sheen-angle: \${resolvedAngle}deg;
  --grain-opacity: \${resolvedGrain / 100};
  --bevel-highlight: \${resolvedBevel / 100};
  --button-height: \${propOuterHeight};
  --button-radius: \${resolvedRadius}px;
  --button-depth: \${resolvedDepth}px;
  --edge-top: \${edgeTop}px;
  --pressed-offset: \${pressedOffset}px;
  --glow-opacity: \${resolvedGlowIntensity / 100};
  --glow-color: \${resolvedGlowColor};
  --glow-size: \${resolvedGlowSize}px;
  --label-font: \${resolvedFont};
  --label-size: \${resolvedFontSize}px;
  --label-weight: \${resolvedFontWeight};
  --label-line-height: \${resolvedLineHeight};
  --shadow-x: \${resolvedShadowX}px;
  --shadow-y: \${resolvedShadowY}px;
  --shadow-blur: \${resolvedShadowBlur}px;
  --shadow-spread: \${resolvedShadowSpread}px;
  --shadow-color: \${resolvedShadowColor};
  --hover-shadow-y: \${hoverShadowY}px;
  --hover-shadow-blur: \${hoverShadowBlur}px;
  --label-color: \${resolvedTextColor};

  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: var(--button-height);
  min-height: 28px;
  padding: 0;
  border: 0;
  box-sizing: border-box;
  border-radius: var(--button-radius);
  background: conic-gradient(
    from 30deg,
    #fafafa 0deg,
    #777777 32deg,
    #eeeeee 65deg,
    #454545 110deg,
    #b9b9b9 145deg,
    #ffffff 177deg,
    #6a6a6a 210deg,
    #e5e5e5 248deg,
    #4c4c4c 285deg,
    #d2d2d2 322deg,
    #fafafa 360deg
  );
  --edge-shadow: 0 var(--edge-top) 0 #626262, 0 var(--button-depth) 0 #333;
  --drop-shadow: var(--shadow-x) calc(var(--shadow-y) + var(--button-depth) - 3px) var(--shadow-blur) var(--shadow-spread) var(--shadow-color);
  box-shadow: var(--edge-shadow), var(--drop-shadow), inset 0 .25px .25px #fff;
  transition: transform 220ms ease-out, box-shadow 220ms ease-out;
  isolation: isolate;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

[data-ecmd-metal-btn="\${uid}"]::before {
  content: "";
  position: absolute;
  inset: 1px 2px -1px;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  box-shadow:
    0 0 3px 1px \${glowC1},
    0 3px 10px 2px \${glowC2},
    0 7px 24px 5px \${glowC3},
    0 12px 46px 9px \${glowC4};
  transition: opacity 280ms ease-out;
}

[data-ecmd-metal-btn="\${uid}"][aria-pressed="true"]::before {
  opacity: 1;
}

[data-ecmd-metal-btn="\${uid}"]:focus-visible {
  outline: 2px solid \${resolvedGlowShadowColor};
}

@media (hover: hover) and (pointer: fine) {
  [data-ecmd-metal-btn="\${uid}"]:hover:not(:active) {
    transform: translateY(-2.4px);
    box-shadow: var(--edge-shadow), var(--shadow-x) calc(var(--hover-shadow-y) + var(--button-depth) - 3px) var(--hover-shadow-blur) var(--shadow-spread) var(--shadow-color), inset 0 .25px .25px #fff;
  }
}

[data-ecmd-metal-btn="\${uid}"]:active {
  transform: translateY(var(--pressed-offset));
  box-shadow: 0 1px 0 #626262, 0 2px 0 #333, inset 0 .25px .25px #fff;
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: calc(100% - 1px);
  height: calc(100% - 1px);
  display: grid;
  place-items: center;
  border-radius: max(0px, calc(var(--button-radius) - .25px));
  background-color: var(--metal-tint);
  background-image:
    linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a),
    linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, \${bevelTopAlpha}),
    inset 1px 0 0 rgba(255, 255, 255, \${bevelLeftAlpha}),
    inset 0 2px 3px rgba(255, 255, 255, \${bevelTopGlow}),
    inset 0 -.25px 0 #0003;
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::before,
[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::before {
  background: linear-gradient(var(--sheen-angle), transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent);
  opacity: var(--highlight-intensity);
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::after {
  background-image: \${GRAIN_DATA_URI};
  background-repeat: repeat;
  background-size: 180px 180px;
  mix-blend-mode: multiply;
  opacity: var(--grain-opacity);
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-label {
  position: relative;
  z-index: 1;
  font-family: var(--label-font);
  font-size: var(--label-size);
  font-weight: var(--label-weight);
  line-height: var(--label-line-height);
  letter-spacing: -.025em;
  color: var(--label-color);
  text-shadow: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  padding: 2px 8px;
  \${hasTextFilter ? \`filter: url(#\${filterId});\` : ""}
}

@media (prefers-reduced-motion: reduce) {
  [data-ecmd-metal-btn="\${uid}"],
  [data-ecmd-metal-btn="\${uid}"]::before {
    transition: none;
  }
  [data-ecmd-metal-btn="\${uid}"]:hover:not(:active),
  [data-ecmd-metal-btn="\${uid}"]:active {
    transform: none;
  }
}
\`;
  }, [
    uid,
    filterId,
    hasTextFilter,
    resolvedTint,
    resolvedHighlight,
    resolvedAngle,
    resolvedGrain,
    resolvedBevel,
    propOuterHeight,
    resolvedRadius,
    resolvedDepth,
    edgeTop,
    pressedOffset,
    resolvedGlowShadowColor,
    resolvedGlowIntensity,
    resolvedGlowColor,
    resolvedGlowSize,
    resolvedFont,
    resolvedFontSize,
    resolvedFontWeight,
    resolvedLineHeight,
    resolvedShadowX,
    resolvedShadowY,
    resolvedShadowBlur,
    resolvedShadowSpread,
    resolvedShadowColor,
    hoverShadowY,
    hoverShadowBlur,
    resolvedTextColor,
  ]);

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isMomentary) {
      if (!isControlled && internalPressed) setInternalPressed(false);
      onClick?.();
      e.currentTarget.blur();
      return;
    }
    const next = resolvedMode === "enable-on-click" ? true : !isPressed;
    if (!isControlled) setInternalPressed(next);
    onPressedChange?.(next);
    onClick?.();
  };

  return (
    <div
      id={resolvedId}
      data-ecmd-btn-mode={isMomentary ? "momentary" : resolvedMode}
      data-ecmd-selected={isPressed ? "true" : "false"}
      className={\`ecmd-brushed-metal-button-root \${className}\`.trim()}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        maxWidth: "100%",
        minWidth: 0,
        ...style,
        width: rootWidth,
      }}
    >
      {hasTextFilter && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none", overflow: "hidden" }}
        >
          <defs>
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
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
        type="button"
        data-ecmd-metal-btn={uid}
        data-ecmd-finish={activeFinish}
        aria-pressed={isMomentary ? undefined : isPressed}
        aria-label={resolvedLabel}
        onClick={handlePress}
        className="ecmd-brushed-metal-button"
        style={{ position: "relative", zIndex: 1 }}
      >
        <style dangerouslySetInnerHTML={{ __html: cssBlock }} />
        <span className="ecmd-metal-btn-face">
          {useCustomSlot && children ? (
            children
          ) : (
            <span className="ecmd-metal-btn-label">{resolvedLabel}</span>
          )}
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedMetalButton;
`;

fs.writeFileSync(popupCtrlPath, popupCtrlCode, "utf8");
fs.writeFileSync(steelBtnPath, steelBtnCode, "utf8");
fs.writeFileSync(metalBtnPath, metalBtnCode, "utf8");

function findCallRange(source, needle) {
  const start = source.indexOf(needle);
  if (start === -1) return null;
  let depth = 0;
  let inStr = null;
  let escaped = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source.charAt(i);
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\\\") {
      escaped = true;
      continue;
    }
    if (inStr) {
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "\`") {
      inStr = ch;
      continue;
    }
    if (ch === "(") depth += 1;
    if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        let end = i + 1;
        if (source.charAt(end) === ";") end += 1;
        return { start, end };
      }
    }
  }
  return null;
}

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");

  if (!initSrc.includes("EcmdMetalButtonPopupControls")) {
    initSrc =
      `import {\n  EcmdMetalButtonLabelPopupControl,\n  EcmdMetalButtonFinishPopupControl,\n  EcmdMetalButtonBehaviorGlowPopupControl,\n  EcmdMetalButtonDepthShadowPopupControl,\n} from "./components/EcmdMetalButtonPopupControls";\n` +
      initSrc;
  }

  const popupPropsBlock = `    labelSettings: {
      type: "custom",
      control: EcmdMetalButtonLabelPopupControl as any,
      displayName: "Label, Font & Text Shadows",
    },
    finishSettings: {
      type: "custom",
      control: EcmdMetalButtonFinishPopupControl as any,
      displayName: "Metal Finish, Sheen & Grain",
    },
    behaviorGlowSettings: {
      type: "custom",
      control: EcmdMetalButtonBehaviorGlowPopupControl as any,
      displayName: "Click Mode & Glow Lighting",
    },
    depthShadowSettings: {
      type: "custom",
      control: EcmdMetalButtonDepthShadowPopupControl as any,
      displayName: "Corner, 3D Depth & Shadow",
    },`;

  // Update BrushedMetalButton registration to clean categorized popups
  const metalRange = findCallRange(initSrc, "registerEcmdComponent(EcmdBrushedMetalButton,");
  if (metalRange) {
    const newMetalReg = `registerEcmdComponent(EcmdBrushedMetalButton, {
  name: "BrushedMetalButton",
  displayName: "Brushed Metal Button",
  importPath: "./src/components/EcmdBrushedMetalButton",
  props: {
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    width: {
      type: "string",
      defaultValue: "100%",
      displayName: "Width (px, %, or stretch)",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height (px or %)",
    },
${popupPropsBlock}
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    useCustomSlot: {
      type: "boolean",
      defaultValue: false,
      displayName: "Use Custom Content Slot",
    },
    children: {
      type: "slot",
      displayName: "Custom Content Slot",
      hidden: (ps: any) => !ps?.useCustomSlot,
    },
  } as any,
});`;
    initSrc = initSrc.slice(0, metalRange.start) + newMetalReg + initSrc.slice(metalRange.end);
  }

  // Update EcmdBrushedSteelButton registration to clean categorized popups while preserving exact registered name
  const steelRange = findCallRange(initSrc, "registerEcmdComponent(EcmdBrushedSteelButton,");
  if (steelRange) {
    const existingSteelBlock = initSrc.slice(steelRange.start, steelRange.end);
    const nameMatch = existingSteelBlock.match(/name:\s*"([^"]+)"/);
    const displayMatch = existingSteelBlock.match(/displayName:\s*"([^"]+)"/);
    const importMatch = existingSteelBlock.match(/importPath:\s*"([^"]+)"/);

    const steelName = nameMatch?.[1] ?? "EcmdBrushedSteelButton";
    const steelDisplay = displayMatch?.[1] ?? "Button: Brushed Steel";
    const steelImport = importMatch?.[1] ?? "./src/components/EcmdBrushedSteelButton";

    const newSteelReg = `registerEcmdComponent(EcmdBrushedSteelButton, {
  name: "${steelName}",
  displayName: "${steelDisplay}",
  importPath: "${steelImport}",
  props: {
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    width: {
      type: "string",
      defaultValue: "220px",
      displayName: "Width",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height",
    },
${popupPropsBlock}
    buttonMode: {
      type: "choice",
      options: ["auto", "toggle", "enable-on-click", "momentary"],
      defaultValue: "auto",
      displayName: "Quick Click Mode",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
  } as any,
});`;
    initSrc = initSrc.slice(0, steelRange.start) + newSteelReg + initSrc.slice(steelRange.end);
  }

  fs.writeFileSync(initPath, initSrc, "utf8");
}

console.log("Organized both buttons into 4 draggable Groups-style popups with label font, line-height, glow shadow color, hex grids, and click selection modes!");
