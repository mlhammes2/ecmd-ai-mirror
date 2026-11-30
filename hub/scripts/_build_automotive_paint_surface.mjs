import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Create src/components/EcmdAutomotivePaintPopupControls.tsx
//    3 Draggable Studio Popups:
//    - Popup 1: Paint Color, Metallic Flake & Ceramic Clear-Coat Optics
//    - Popup 2: Bezel Mode (None / Sculpted Cushion / Mirror Chrome) & Glints
//    - Popup 3: Studio Horizon Light Rig, Edge-Bending Math & Interactive Glare
// ============================================================================
const popupControlsCode = `import React, { useEffect, useRef, useState } from "react";

export type AutoPaintPresetKey =
  | "obsidian-black"
  | "emerald-metallic"
  | "guards-red"
  | "miami-blue"
  | "pearl-white"
  | "liquid-gunmetal"
  | "midnight-sapphire"
  | "viola-parsifae";

export type AutoBezelMode = "chrome-bezel" | "sculpted-cushion" | "flush-panel";

export interface AutoPaintFinishPopupConfig {
  preset?: AutoPaintPresetKey | undefined;
  paintColor?: string | undefined;
  flopColor?: string | undefined;
  flopStrength?: number | undefined;
  clearcoatGloss?: number | undefined;
  clearcoatDepth?: number | undefined;
  flakeIntensity?: number | undefined;
  flakeScale?: number | undefined;
  fresnelRim?: number | undefined;
  transparentSurface?: boolean | undefined;
}

export interface AutoPaintBezelPopupConfig {
  bezelMode?: AutoBezelMode | undefined;
  bezelWidth?: number | undefined;
  innerGrooveWidth?: number | undefined;
  panelDomeCurvature?: number | undefined;
  chromeTint?: string | undefined;
  chromeContrast?: number | undefined;
  chromeGlintIntensity?: number | undefined;
  chromeGlintSize?: number | undefined;
  floorReflection?: boolean | undefined;
  dropShadowDepth?: number | undefined;
}

export interface AutoPaintLightingPopupConfig {
  lightAngle?: number | undefined;
  lightElevation?: number | undefined;
  horizonPosition?: number | undefined;
  horizonCurve?: number | undefined;
  softboxIntensity?: number | undefined;
  softboxSharpness?: number | undefined;
  edgeWarpStrength?: number | undefined;
  interactiveTiltGlare?: boolean | undefined;
  interactiveStrength?: number | undefined;
}

export const AUTO_PAINT_PRESETS: Record<
  AutoPaintPresetKey,
  {
    label: string;
    paintColor: string;
    flopColor: string;
    flopStrength: number;
    flakeIntensity: number;
    clearcoatGloss: number;
    fresnelRim: number;
  }
> = {
  "obsidian-black": {
    label: "Obsidian Piano Black",
    paintColor: "#06080B",
    flopColor: "#16202C",
    flopStrength: 28,
    flakeIntensity: 0,
    clearcoatGloss: 96,
    fresnelRim: 72,
  },
  "emerald-metallic": {
    label: "Emerald Coast Metallic",
    paintColor: "#063B33",
    flopColor: "#14B8A6",
    flopStrength: 52,
    flakeIntensity: 48,
    clearcoatGloss: 94,
    fresnelRim: 68,
  },
  "guards-red": {
    label: "Concours Rosso Red",
    paintColor: "#9E0B16",
    flopColor: "#FF3B2F",
    flopStrength: 45,
    flakeIntensity: 18,
    clearcoatGloss: 95,
    fresnelRim: 64,
  },
  "miami-blue": {
    label: "Riviera Miami Blue",
    paintColor: "#0077B6",
    flopColor: "#38BDF8",
    flopStrength: 46,
    flakeIntensity: 26,
    clearcoatGloss: 93,
    fresnelRim: 62,
  },
  "pearl-white": {
    label: " Bianco Isis Pearl",
    paintColor: "#E8EEF2",
    flopColor: "#94A3B8",
    flopStrength: 35,
    flakeIntensity: 32,
    clearcoatGloss: 92,
    fresnelRim: 55,
  },
  "liquid-gunmetal": {
    label: "Grigio Liquid Gunmetal",
    paintColor: "#262B31",
    flopColor: "#64748B",
    flopStrength: 48,
    flakeIntensity: 56,
    clearcoatGloss: 92,
    fresnelRim: 70,
  },
  "midnight-sapphire": {
    label: "Midnight Sapphire Metallic",
    paintColor: "#0B1938",
    flopColor: "#2563EB",
    flopStrength: 54,
    flakeIntensity: 44,
    clearcoatGloss: 95,
    fresnelRim: 72,
  },
  "viola-parsifae": {
    label: "Viola Pearl Candy",
    paintColor: "#3B0A57",
    flopColor: "#C026D3",
    flopStrength: 58,
    flakeIntensity: 42,
    clearcoatGloss: 95,
    fresnelRim: 70,
  },
};

const PAINT_SWATCHES = [
  "#06080B", "#14181F", "#262B31", "#475569", "#CBD5E1", "#E8EEF2",
  "#063B33", "#0D9488", "#0B1938", "#1D4ED8", "#0077B6", "#38BDF8",
  "#9E0B16", "#DC2626", "#EA580C", "#D97706", "#3B0A57", "#7C3AED",
];

export function parseAutoPaintPopup<T extends object>(raw: unknown): Partial<T> {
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

function emitValue(props: any, nextObj: Record<string, any>) {
  if (typeof props?.updateValue === "function") props.updateValue(nextObj);
  if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) props.onChange(nextObj);
}

interface BoxRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const STORAGE_KEY_PREFIX = "ecmd_auto_paint_popup_v1:";

function useDraggablePaintWindow(key: string, open: boolean, fallback: BoxRect, minW = 350, minH = 340) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<BoxRect>(fallback);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_PREFIX + key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.width === "number") {
          setBox({
            top: Math.max(8, Math.min(parsed.top ?? fallback.top, window.innerHeight - 60)),
            left: Math.max(8, Math.min(parsed.left ?? fallback.left, window.innerWidth - 90)),
            width: Math.max(minW, parsed.width),
            height: Math.max(minH, parsed.height),
          });
        }
      }
    } catch {}
  }, [open, key, minW, minH]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(box));
    } catch {}
  }, [open, key, box]);

  const startDrag = (e: React.MouseEvent) => {
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
    if (tag === "button" || tag === "input" || tag === "select" || tag === "label") return;
    e.preventDefault();
    e.stopPropagation();
    const doc = popupRef.current?.ownerDocument || document;
    const win = doc.defaultView || window;
    const sx = e.clientX;
    const sy = e.clientY;
    const orig = { ...box };
    const onMove = (ev: MouseEvent) => {
      setBox((prev) => ({
        ...prev,
        left: Math.max(6, Math.min(orig.left + (ev.clientX - sx), win.innerWidth - 80)),
        top: Math.max(6, Math.min(orig.top + (ev.clientY - sy), win.innerHeight - 48)),
      }));
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove, true);
      doc.removeEventListener("mouseup", onUp, true);
    };
    doc.addEventListener("mousemove", onMove, true);
    doc.addEventListener("mouseup", onUp, true);
  };

  return { hostRef, popupRef, box, startDrag };
}

const triggerBtnStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "5px 9px",
  borderRadius: 6,
  border: "1px solid #CBD5E1",
  background: "#F8FAFC",
  color: "#0F172A",
  fontSize: 11.5,
  fontWeight: 600,
  cursor: "pointer",
};

const cardStyle: React.CSSProperties = {
  border: "1px solid #E2E8F0",
  borderRadius: 8,
  padding: "8px 10px",
  background: "#F8FAFC",
  display: "flex",
  flexDirection: "column",
  gap: 7,
};

const secTitleStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "#0F766E",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "4px 7px",
  fontSize: 11.5,
  borderRadius: 6,
  border: "1px solid #CBD5E1",
  background: "#FFFFFF",
  color: "#0F172A",
  outline: "none",
};

function SliderRow({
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

function ColorRow({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  onChange: (hex: string) => void;
}) {
  const [openSwatches, setOpenSwatches] = useState(false);
  const shown = value && value.trim() ? value.trim() : fallback;
  const picker = /^#[0-9a-fA-F]{6}$/.test(shown) ? shown : fallback;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "#334155" }}>{label}</span>
        <button
          type="button"
          onClick={() => setOpenSwatches((s) => !s)}
          style={{
            border: "1px solid #CBD5E1",
            background: openSwatches ? "rgba(13,148,136,0.14)" : "#FFFFFF",
            color: "#0F766E",
            borderRadius: 4,
            padding: "1px 6px",
            fontSize: 9.5,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {openSwatches ? "Hide Paint Chips" : "Paint Chips"}
        </button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          type="color"
          value={picker}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          style={{ width: 32, height: 26, padding: 0, border: "1px solid #CBD5E1", borderRadius: 6, cursor: "pointer" }}
        />
        <input
          type="text"
          value={value ?? ""}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputStyle, fontFamily: "ui-monospace, monospace" }}
        />
      </div>
      {openSwatches && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4 }}>
          {PAINT_SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              onClick={() => onChange(hex)}
              style={{
                height: 20,
                borderRadius: 4,
                border: shown.toUpperCase() === hex ? "2px solid #0D9488" : "1px solid #CBD5E1",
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

function PopupShell({
  open,
  title,
  badge,
  onClose,
  popupRef,
  box,
  startDrag,
  children,
}: {
  open: boolean;
  title: string;
  badge: string;
  onClose: () => void;
  popupRef: React.RefObject<HTMLDivElement | null>;
  box: BoxRect;
  startDrag: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      ref={popupRef}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: \`\${box.top}px\`,
        left: \`\${box.left}px\`,
        width: \`\${box.width}px\`,
        height: \`\${box.height}px\`,
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
        color: "#0F172A",
        borderRadius: 12,
        boxShadow: "0 24px 58px rgba(15, 23, 42, 0.36), 0 0 0 1px rgba(148, 163, 184, 0.45)",
        zIndex: 2147483560,
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: 12,
      }}
    >
      <div
        onMouseDown={startDrag}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 12px",
          borderBottom: "1px solid #E2E8F0",
          background: "#F8FAFC",
          borderRadius: "12px 12px 0 0",
          cursor: "grab",
          userSelect: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#0F766E" }}>{title}</span>
          <span style={{ fontSize: 9.5, fontWeight: 700, color: "#475569", background: "#E2E8F0", padding: "1px 6px", borderRadius: 999 }}>
            {badge}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            border: "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#0F172A",
            borderRadius: 6,
            padding: "2px 8px",
            fontSize: 11,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 14px 16px", display: "flex", flexDirection: "column", gap: 9 }}>
        {children}
      </div>
    </div>
  );
}

// POPUP 1: Paint Basecoat, Candy Flop, Metallic Flake & Clear-Coat Depth
export function EcmdAutoPaintFinishPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { hostRef, popupRef, box, startDrag } = useDraggablePaintWindow("paintFinish", open, {
    top: 72,
    left: 430,
    width: 386,
    height: 540,
  });
  const parsed = parseAutoPaintPopup<AutoPaintFinishPopupConfig>(props.value);
  const [local, setLocal] = useState<Partial<AutoPaintFinishPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocal({});
  }, [props.value]);
  const cur = { ...parsed, ...local };

  const update = (patch: Partial<AutoPaintFinishPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocal(next);
    emitValue(props, next);
  };

  const curPresetKey: AutoPaintPresetKey = cur.preset && AUTO_PAINT_PRESETS[cur.preset] ? cur.preset : "obsidian-black";
  const preset = AUTO_PAINT_PRESETS[curPresetKey];

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13,148,136,0.12)" : "#F8FAFC",
        }}
      >
        <span>Paint Color, Flake &amp; Clear-Coat</span>
        <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      <PopupShell
        open={open}
        onClose={() => setOpen(false)}
        title="Automotive Paint, Flake & Clear-Coat"
        badge="4-Stage Paint"
        popupRef={popupRef}
        box={box}
        startDrag={startDrag}
      >
        <div style={cardStyle}>
          <span style={secTitleStyle}>Showroom Paint Presets</span>
          <select
            value={curPresetKey}
            onChange={(e) => {
              const k = e.target.value as AutoPaintPresetKey;
              const p = AUTO_PAINT_PRESETS[k];
              if (p) {
                update({
                  preset: k,
                  paintColor: p.paintColor,
                  flopColor: p.flopColor,
                  flopStrength: p.flopStrength,
                  flakeIntensity: p.flakeIntensity,
                  clearcoatGloss: p.clearcoatGloss,
                  fresnelRim: p.fresnelRim,
                });
              }
            }}
            style={inputStyle}
          >
            {(Object.keys(AUTO_PAINT_PRESETS) as AutoPaintPresetKey[]).map((k) => (
              <option key={k} value={k}>
                {AUTO_PAINT_PRESETS[k].label}
              </option>
            ))}
          </select>
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(cur.transparentSurface)}
              onChange={(e) => update({ transparentSurface: e.target.checked })}
            />
            Transparent Surface (Disable Paint Renderer)
          </label>
        </div>

        <div style={cardStyle}>
          <span style={secTitleStyle}>Basecoat &amp; Grazing Pearl Flop</span>
          <ColorRow
            label="Deep Basecoat Paint Color"
            value={cur.paintColor ?? preset.paintColor}
            fallback={preset.paintColor}
            onChange={(hex) => update({ paintColor: hex })}
          />
          <ColorRow
            label="Pearl / Candy Flop Highlight Tint"
            value={cur.flopColor ?? preset.flopColor}
            fallback={preset.flopColor}
            onChange={(hex) => update({ flopColor: hex })}
          />
          <SliderRow
            label="Color-Travel Flop Strength"
            value={cur.flopStrength ?? preset.flopStrength}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ flopStrength: n })}
          />
        </div>

        <div style={cardStyle}>
          <span style={secTitleStyle}>Ceramic Clear-Coat &amp; Metallic Flake</span>
          <SliderRow
            label="Clear-Coat Wet Gloss"
            value={cur.clearcoatGloss ?? preset.clearcoatGloss}
            min={10}
            max={100}
            unit="%"
            onChange={(n) => update({ clearcoatGloss: n })}
          />
          <SliderRow
            label="Lacquer Depth (Dark Horizon Richness)"
            value={cur.clearcoatDepth ?? 84}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ clearcoatDepth: n })}
          />
          <SliderRow
            label="Fresnel Grazing Edge Sheen"
            value={cur.fresnelRim ?? preset.fresnelRim}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ fresnelRim: n })}
          />
          <SliderRow
            label="Metallic Sparkle Flake Density"
            value={cur.flakeIntensity ?? preset.flakeIntensity}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ flakeIntensity: n })}
          />
          <SliderRow
            label="Metallic Flake Grain Scale"
            value={cur.flakeScale ?? 1.2}
            min={0.5}
            max={3}
            step={0.1}
            unit="×"
            onChange={(n) => update({ flakeScale: Number(n.toFixed(1)) })}
          />
        </div>
      </PopupShell>
    </div>
  );
}

// POPUP 2: Chrome Bezel vs Sculpted Cushion vs Borderless Panel + Star Glints
export function EcmdAutoPaintBezelPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { hostRef, popupRef, box, startDrag } = useDraggablePaintWindow("paintBezel", open, {
    top: 98,
    left: 465,
    width: 386,
    height: 510,
  });
  const parsed = parseAutoPaintPopup<AutoPaintBezelPopupConfig>(props.value);
  const [local, setLocal] = useState<Partial<AutoPaintBezelPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocal({});
  }, [props.value]);
  const cur = { ...parsed, ...local };

  const update = (patch: Partial<AutoPaintBezelPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocal(next);
    emitValue(props, next);
  };

  const mode: AutoBezelMode = cur.bezelMode ?? "chrome-bezel";

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13,148,136,0.12)" : "#F8FAFC",
        }}
      >
        <span>Chrome Border &amp; Sculpted Bezel</span>
        <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      <PopupShell
        open={open}
        onClose={() => setOpen(false)}
        title="Chrome Border & Sculpted Panel Bezel"
        badge={mode === "chrome-bezel" ? "Chrome" : mode === "sculpted-cushion" ? "Sculpted" : "Flush"}
        popupRef={popupRef}
        box={box}
        startDrag={startDrag}
      >
        <div style={cardStyle}>
          <span style={secTitleStyle}>Edge Architecture Mode</span>
          <select
            value={mode}
            onChange={(e) => update({ bezelMode: e.target.value as AutoBezelMode })}
            style={inputStyle}
          >
            <option value="chrome-bezel">Tubular Mirror Chrome Border (Ref Image 2)</option>
            <option value="sculpted-cushion">Sculpted Painted Cushion + Seam (Ref Image 1)</option>
            <option value="flush-panel">Borderless Curved Car Panel (No Outer Frame)</option>
          </select>

          {mode !== "flush-panel" && (
            <SliderRow
              label={mode === "chrome-bezel" ? "Chrome Trim Width" : "Outer Cushion Bolster Width"}
              value={cur.bezelWidth ?? (mode === "chrome-bezel" ? 14 : 26)}
              min={2}
              max={72}
              step={1}
              unit="px"
              onChange={(n) => update({ bezelWidth: n })}
            />
          )}

          <SliderRow
            label="3D Edge Dome Curvature (Light Roll)"
            value={cur.panelDomeCurvature ?? 28}
            min={4}
            max={90}
            step={1}
            unit="px"
            onChange={(n) => update({ panelDomeCurvature: n })}
          />

          {mode !== "flush-panel" && (
            <SliderRow
              label="Inner Recessed Gasket / Seam Width"
              value={cur.innerGrooveWidth ?? 3}
              min={0}
              max={12}
              step={0.5}
              unit="px"
              onChange={(n) => update({ innerGrooveWidth: n })}
            />
          )}
        </div>

        {mode === "chrome-bezel" && (
          <div style={cardStyle}>
            <span style={secTitleStyle}>Tubular Chrome Optics &amp; Star Glints</span>
            <ColorRow
              label="Chrome Metal Tint (Silver / Gold / Black Chrome)"
              value={cur.chromeTint ?? "#F8FAFC"}
              fallback="#F8FAFC"
              onChange={(hex) => update({ chromeTint: hex })}
            />
            <SliderRow
              label="Chrome Horizon Band Contrast"
              value={cur.chromeContrast ?? 88}
              min={20}
              max={100}
              unit="%"
              onChange={(n) => update({ chromeContrast: n })}
            />
            <SliderRow
              label="Anamorphic Rail Star-Glints"
              value={cur.chromeGlintIntensity ?? 82}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => update({ chromeGlintIntensity: n })}
            />
            <SliderRow
              label="Star-Glint Flare Spread"
              value={cur.chromeGlintSize ?? 28}
              min={8}
              max={80}
              unit="px"
              onChange={(n) => update({ chromeGlintSize: n })}
            />
          </div>
        )}

        <div style={cardStyle}>
          <span style={secTitleStyle}>Grounding &amp; Showroom Floor Reflection</span>
          <SliderRow
            label="3D Elevation Shadow Depth"
            value={cur.dropShadowDepth ?? 26}
            min={0}
            max={80}
            unit="px"
            onChange={(n) => update({ dropShadowDepth: n })}
          />
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(cur.floorReflection)}
              onChange={(e) => update({ floorReflection: e.target.checked })}
            />
            Show Subtle Lower Showroom Floor Reflection Glow
          </label>
        </div>
      </PopupShell>
    </div>
  );
}

// POPUP 3: Studio Horizon Light Rig, Curved Edge Glare Math & Pointer Tracking
export function EcmdAutoPaintLightingPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { hostRef, popupRef, box, startDrag } = useDraggablePaintWindow("paintLighting", open, {
    top: 124,
    left: 500,
    width: 386,
    height: 490,
  });
  const parsed = parseAutoPaintPopup<AutoPaintLightingPopupConfig>(props.value);
  const [local, setLocal] = useState<Partial<AutoPaintLightingPopupConfig>>({});
  useEffect(() => {
    if (props.value !== undefined) setLocal({});
  }, [props.value]);
  const cur = { ...parsed, ...local };

  const update = (patch: Partial<AutoPaintLightingPopupConfig>) => {
    const next = { ...cur, ...patch };
    setLocal(next);
    emitValue(props, next);
  };

  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13,148,136,0.12)" : "#F8FAFC",
        }}
      >
        <span>Studio Light Glare &amp; Edge Bending</span>
        <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      <PopupShell
        open={open}
        onClose={() => setOpen(false)}
        title="Studio Softbox Glare & Edge-Bending Math"
        badge="Ray Normals"
        popupRef={popupRef}
        box={box}
        startDrag={startDrag}
      >
        <div style={cardStyle}>
          <span style={secTitleStyle}>Overhead Studio Softbox &amp; Horizon</span>
          <SliderRow
            label="Light Source Angle (Moves Shoulder Glare)"
            value={cur.lightAngle ?? 125}
            min={0}
            max={360}
            unit="°"
            onChange={(n) => update({ lightAngle: n })}
          />
          <SliderRow
            label="Horizon Reflection Line Height"
            value={cur.horizonPosition ?? 46}
            min={10}
            max={85}
            unit="%"
            onChange={(n) => update({ horizonPosition: n })}
          />
          <SliderRow
            label="Horizon Curvature (Body Panel Bow)"
            value={cur.horizonCurve ?? 18}
            min={-50}
            max={50}
            unit="%"
            onChange={(n) => update({ horizonCurve: n })}
          />
          <SliderRow
            label="Studio Softbox Reflection Brightness"
            value={cur.softboxIntensity ?? 78}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ softboxIntensity: n })}
          />
          <SliderRow
            label="Horizon Edge Crispness (Satin → Wet Mirror)"
            value={cur.softboxSharpness ?? 88}
            min={10}
            max={100}
            unit="%"
            onChange={(n) => update({ softboxSharpness: n })}
          />
        </div>

        <div style={cardStyle}>
          <span style={secTitleStyle}>Curved-Corner Light Bending &amp; Live Cursor Motion</span>
          <SliderRow
            label="Edge Normal Refraction / Glare Wrap"
            value={cur.edgeWarpStrength ?? 76}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ edgeWarpStrength: n })}
          />
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={cur.interactiveTiltGlare !== false}
              onChange={(e) => update({ interactiveTiltGlare: e.target.checked })}
            />
            Live Pointer Light-Glare Tracking (Reflections Move With Cursor)
          </label>
          <SliderRow
            label="Interactive Glare Motion Sensitivity"
            value={cur.interactiveStrength ?? 55}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ interactiveStrength: n })}
          />
        </div>
      </PopupShell>
    </div>
  );
}
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdAutomotivePaintPopupControls.tsx"), popupControlsCode, "utf8");
console.log("1. Created src/components/EcmdAutomotivePaintPopupControls.tsx");

// ============================================================================
// 2. Create src/components/EcmdAutomotivePaintSurface.tsx
//    Real-time HTML5 <canvas> Signed-Distance Field (SDF) 3D Surface-Normal
//    Clear-Coat, Metallic Flake, Sculpted Cushion & Tubular Chrome Renderer!
// ============================================================================
const paintSurfaceCode = `import React, { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { syncDeclarativeStickToAttributes } from "../lib/ecmdStickTo";
import {
  AUTO_PAINT_PRESETS,
  parseAutoPaintPopup,
  type AutoBezelMode,
  type AutoPaintBezelPopupConfig,
  type AutoPaintFinishPopupConfig,
  type AutoPaintLightingPopupConfig,
  type AutoPaintPresetKey,
} from "./EcmdAutomotivePaintPopupControls";

export interface EcmdAutomotivePaintSurfaceProps {
  id?: string | undefined;
  elementId?: string | undefined;
  customClass?: string | undefined;
  themeGroup?: string | undefined;
  stickTo?: string | undefined;
  "data-ecmd-stick-to"?: string | undefined;
  transparentSurface?: boolean | undefined;
  allowOverflow?: boolean | undefined;
  preset?: AutoPaintPresetKey | undefined;
  paintColor?: string | undefined;
  flopColor?: string | undefined;
  bezelMode?: AutoBezelMode | undefined;
  borderRadius?: string | number | undefined;
  padding?: string | number | undefined;
  minHeight?: string | number | undefined;
  textColor?: string | undefined;
  autoContrastText?: boolean | undefined;
  interactiveTiltGlare?: boolean | undefined;
  finishSettings?: AutoPaintFinishPopupConfig | string | undefined;
  bezelSettings?: AutoPaintBezelPopupConfig | string | undefined;
  lightingSettings?: AutoPaintLightingPopupConfig | string | undefined;
  children?: ReactNode | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function hexToRgbTuple(hex: string, fallback: Rgb = { r: 6, g: 8, b: 11 }): Rgb {
  const clean = (hex || "").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = edge1 - edge0;
  if (Math.abs(denom) < 1e-6) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / denom, 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Exact Signed Distance Field (SDF) & analytical 2D gradient for a rounded box
 * centered at (0,0) with half-extents (hx, hy) and corner radius r.
 * Negative inside, 0 on boundary, positive outside.
 */
export function sdRoundBoxWithGrad(
  px: number,
  py: number,
  hx: number,
  hy: number,
  r: number
): { dist: number; gx: number; gy: number } {
  const safeR = clamp(r, 0, Math.min(hx, hy));
  const bx = Math.max(0.001, hx - safeR);
  const by = Math.max(0.001, hy - safeR);
  const ax = Math.abs(px) - bx;
  const ay = Math.abs(py) - by;
  const sx = px < 0 ? -1 : 1;
  const sy = py < 0 ? -1 : 1;

  if (ax > 0 && ay > 0) {
    const len = Math.hypot(ax, ay) || 1e-6;
    return {
      dist: len - safeR,
      gx: (sx * ax) / len,
      gy: (sy * ay) / len,
    };
  }
  if (ax > ay) {
    return { dist: ax - safeR, gx: sx, gy: 0 };
  }
  return { dist: ay - safeR, gx: 0, gy: sy };
}

function parseRadiusPx(raw: string | number | undefined, w: number, h: number): number {
  const maxR = Math.max(0, Math.min(w, h) * 0.5);
  if (typeof raw === "number") return clamp(raw, 0, maxR);
  if (typeof raw === "string" && raw.trim()) {
    const t = raw.trim();
    if (t.endsWith("%")) {
      const pct = parseFloat(t);
      if (Number.isFinite(pct)) return clamp((pct / 100) * Math.min(w, h), 0, maxR);
    }
    const n = parseFloat(t);
    if (Number.isFinite(n)) return clamp(n, 0, maxR);
  }
  return clamp(28, 0, maxR);
}

function toCssMeasure(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") return Number.isFinite(val) ? \`\${val}px\` : fallback;
  if (typeof val === "string" && val.trim()) {
    const t = val.trim();
    return /^-?\\d+(\\.\\d+)?$/.test(t) ? \`\${t}px\` : t;
  }
  return fallback;
}

function normalizeExtraClasses(raw?: string): string {
  if (!raw || !raw.trim()) return "";
  return raw
    .split(/[\\s,]+/)
    .map((s) => s.trim().replace(/^\\.+/, ""))
    .filter((s) => s.length > 0 && s !== "none")
    .join(" ");
}

/** Deterministic high-frequency hash for sub-clearcoat metallic aluminum/pearl flakes */
function hashFlake(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export interface AutoPaintRenderParams {
  width: number;
  height: number;
  radiusPx: number;
  baseRgb: Rgb;
  flopRgb: Rgb;
  flopStrength: number;
  clearcoatGloss: number;
  clearcoatDepth: number;
  flakeIntensity: number;
  flakeScale: number;
  fresnelRim: number;
  bezelMode: AutoBezelMode;
  bezelWidth: number;
  innerGrooveWidth: number;
  panelDomeCurvature: number;
  chromeRgb: Rgb;
  chromeContrast: number;
  chromeGlintIntensity: number;
  chromeGlintSize: number;
  lightAngleDeg: number;
  horizonPositionPct: number;
  horizonCurvePct: number;
  softboxIntensity: number;
  softboxSharpness: number;
  edgeWarpStrength: number;
  pointerX: number; // -1 to 1
  pointerY: number; // -1 to 1
}

/**
 * Pure pixel-shader style clear-coat & chrome renderer onto ImageData.
 * Computes real 3D surface normals around rounded corners so reflections
 * curve, stretch, and slide around edges like physical automotive clear-coat.
 */
export function renderAutomotiveSurfaceBuffer(
  data: Uint8ClampedArray,
  bufW: number,
  bufH: number,
  p: AutoPaintRenderParams
): void {
  const scaleX = p.width / Math.max(1, bufW);
  const scaleY = p.height / Math.max(1, bufH);
  const hx = p.width * 0.5;
  const hy = p.height * 0.5;

  const rad = ((p.lightAngleDeg - 90) * Math.PI) / 180;
  const lxBase = Math.cos(rad) * 0.58 + p.pointerX * 0.38;
  const lyBase = Math.sin(rad) * 0.58 + p.pointerY * 0.34;
  const lzBase = 0.78;
  const lLen = Math.hypot(lxBase, lyBase, lzBase) || 1;
  const lx = lxBase / lLen;
  const ly = lyBase / lLen;
  const lz = lzBase / lLen;

  // Halfway vector H between Light L and Viewer V=(0,0,1)
  let hxVec = lx;
  let hyVec = ly;
  let hzVec = lz + 1;
  const hLen = Math.hypot(hxVec, hyVec, hzVec) || 1;
  hxVec /= hLen;
  hyVec /= hLen;
  hzVec /= hLen;

  const isChrome = p.bezelMode === "chrome-bezel";
  const isCushion = p.bezelMode === "sculpted-cushion";
  const bezelW = p.bezelMode === "flush-panel" ? 0 : clamp(p.bezelWidth, 2, Math.min(hx, hy) * 0.65);
  const grooveW = p.bezelMode === "flush-panel" ? 0 : clamp(p.innerGrooveWidth, 0, 14);
  const innerBoundary = bezelW + grooveW;
  const domeW = Math.max(4, p.panelDomeCurvature);

  const gloss01 = clamp(p.clearcoatGloss / 100, 0.05, 1);
  const specPower = 18 + gloss01 * gloss01 * 220;
  const softboxSharp = clamp(p.softboxSharpness / 100, 0.05, 1);
  const horizonTransition = Math.max(0.008, (1 - softboxSharp) * 0.22 + 0.006);
  const horizonYNorm = clamp(p.horizonPositionPct / 100, 0.08, 0.9) + p.pointerY * 0.08;
  const horizonBow = (p.horizonCurvePct / 100) * 0.24;
  const warpAmt = (p.edgeWarpStrength / 100) * 0.62;
  const softboxGain = (p.softboxIntensity / 100) * 0.92;
  const depthDarken = clamp(p.clearcoatDepth / 100, 0, 1);
  const flopAmt = clamp(p.flopStrength / 100, 0, 1);
  const fresnelGain = clamp(p.fresnelRim / 100, 0, 1);
  const flakeGain = clamp(p.flakeIntensity / 100, 0, 1);
  const flakeCell = Math.max(1, Math.round(2.2 * p.flakeScale));
  const chromeContrast01 = clamp(p.chromeContrast / 100, 0.2, 1);
  const glintGain = clamp(p.chromeGlintIntensity / 100, 0, 1);
  const glintSpread = Math.max(6, p.chromeGlintSize);

  // Two opposing rail star-glint centers that shift smoothly with light/pointer!
  const glintLeftY = hy * (0.12 - p.pointerY * 0.28 + Math.sin(rad) * 0.14);
  const glintRightY = hy * (0.04 + p.pointerY * 0.28 - Math.sin(rad) * 0.14);

  for (let iy = 0; iy < bufH; iy++) {
    const py = (iy + 0.5) * scaleY - hy;
    const vNorm = (iy + 0.5) / bufH; // 0 top -> 1 bottom

    for (let ix = 0; ix < bufW; ix++) {
      const px = (ix + 0.5) * scaleX - hx;
      const uNorm = (ix + 0.5) / bufW; // 0 left -> 1 right
      const idx = (iy * bufW + ix) * 4;

      const sdf = sdRoundBoxWithGrad(px, py, hx, hy, p.radiusPx);
      // Anti-aliased outer silhouette
      if (sdf.dist > 1.2) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      const outerAlpha = clamp(1 - smoothstep(-0.65, 0.85, sdf.dist), 0, 1);
      const inwardDist = Math.max(0, -sdf.dist); // 0 at outer edge, grows inward

      // ----------------------------------------------------------------------
      // MODE A: TUBULAR MIRROR CHROME BEZEL RING (Reference Image 2)
      // ----------------------------------------------------------------------
      if (isChrome && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          // Dark recessed rubber/machined inner gasket channel between chrome & paint
          const gT = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          const lipCatch = Math.pow(Math.max(0, -sdf.gy * 0.5 + 0.5), 3) * (1 - gT) * 38;
          data[idx] = clamp(8 + lipCatch, 0, 255);
          data[idx + 1] = clamp(10 + lipCatch, 0, 255);
          data[idx + 2] = clamp(14 + lipCatch, 0, 255);
          data[idx + 3] = Math.round(outerAlpha * 255);
          continue;
        }

        // Cylindrical cross-section across chrome tube: uTube in [-1, +1]
        const uTube = (inwardDist / Math.max(1, bezelW)) * 2 - 1;
        const profileSin = clamp(-uTube * 0.94, -0.98, 0.98);
        const nx = sdf.gx * profileSin;
        const ny = sdf.gy * profileSin;
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));

        // Reflect view ray V=(0,0,1) across N: R = (2*nz*nx, 2*nz*ny, 2*nz^2 - 1)
        const rx = 2 * nz * nx - p.pointerX * 0.25;
        const ry = 2 * nz * ny - p.pointerY * 0.25;

        // Studio chrome environment map: sky dome + sharp dark studio horizon + floor bounce
        const envPitch = ry * 0.65 + (vNorm - 0.48) * 0.72 + rx * 0.14;
        let chromeLuma = 0.88;
        const horizonCut = smoothstep(-0.06, 0.05, envPitch); // 0 = sky above, 1 = below horizon
        const skyGrad = 0.78 + 0.22 * (1 - Math.abs(rx) * 0.45);
        const darkBand = 0.08 + 0.18 * smoothstep(0.08, 0.42, envPitch);
        const lowerBounce = 0.74 * smoothstep(0.32, 0.68, envPitch) * (1 - smoothstep(0.72, 0.98, envPitch));
        chromeLuma = skyGrad * (1 - horizonCut) + (darkBand + lowerBounce) * horizonCut;

        // Specular tube crest highlight
        const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
        const tubeSpec = Math.pow(nDotH, 48) * 0.85;
        chromeLuma = clamp(0.5 + (chromeLuma - 0.5) * (0.55 + chromeContrast01 * 0.75) + tubeSpec, 0.03, 1.25);

        // Twin Anamorphic Rail Star-Glints on left & right vertical chrome rails!
        let starGlint = 0;
        if (glintGain > 0.01) {
          const leftRailDistX = Math.abs(px - (-hx + bezelW * 0.52));
          const leftRailDistY = Math.abs(py - glintLeftY);
          const rightRailDistX = Math.abs(px - (hx - bezelW * 0.52));
          const rightRailDistY = Math.abs(py - glintRightY);

          const gL =
            Math.exp(-(leftRailDistX * leftRailDistX) / (bezelW * bezelW * 0.45) - (leftRailDistY * leftRailDistY) / (glintSpread * glintSpread)) +
            0.65 * Math.exp(-(leftRailDistY * leftRailDistY) / 3.5 - (leftRailDistX * leftRailDistX) / (glintSpread * glintSpread * 0.55));
          const gR =
            Math.exp(-(rightRailDistX * rightRailDistX) / (bezelW * bezelW * 0.45) - (rightRailDistY * rightRailDistY) / (glintSpread * glintSpread)) +
            0.65 * Math.exp(-(rightRailDistY * rightRailDistY) / 3.5 - (rightRailDistX * rightRailDistX) / (glintSpread * glintSpread * 0.55));

          starGlint = (gL + gR) * glintGain * 1.15;
        }

        const cr = clamp(p.chromeRgb.r * chromeLuma + starGlint * 255, 0, 255);
        const cg = clamp(p.chromeRgb.g * chromeLuma + starGlint * 255, 0, 255);
        const cb = clamp(p.chromeRgb.b * chromeLuma + starGlint * 255, 0, 255);

        data[idx] = cr;
        data[idx + 1] = cg;
        data[idx + 2] = cb;
        data[idx + 3] = Math.round(outerAlpha * 255);
        continue;
      }

      // ----------------------------------------------------------------------
      // MODE B & C: SCULPTED CUSHION BOLSTER OR INNER CAR BODY CLEAR-COAT PANEL
      // ----------------------------------------------------------------------
      let nx = 0;
      let ny = 0;
      let seamShade = 1;
      let seamLipAdd = 0;

      if (isCushion && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          // Sharp machined groove between outer painted cushion & inner switch face (Ref Image 1!)
          const gPos = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          seamShade = 0.14 + 0.25 * Math.abs(gPos - 0.5) * 2;
          // Crisp specular catchlight on inner lip top edge
          seamLipAdd = Math.max(0, -sdf.gy) * (1 - Math.abs(gPos - 0.85) * 4) * 0.42;
        }
        // Outer cushion bolster curves strongly at outer perimeter AND rolls gently into the seam
        const outerRoll = Math.pow(clamp(1 - inwardDist / Math.max(4, bezelW * 0.92), 0, 1), 1.85);
        const innerRoll = Math.pow(clamp((inwardDist - bezelW * 0.65) / Math.max(2, bezelW * 0.35), 0, 1), 2) * 0.42;
        const slope = (outerRoll - innerRoll) * 0.86;
        nx = sdf.gx * slope;
        ny = sdf.gy * slope;
      } else {
        // Inner clear-coat panel (with 3D edge curvature rolling into the bezel or outer edge)
        const panelInward = inwardDist - innerBoundary;
        const edgeRoll = Math.pow(clamp(1 - panelInward / domeW, 0, 1), 2.15);
        // Subtle overall automotive hood crown across the entire container
        const crownX = (px / Math.max(1, hx)) * 0.08;
        const crownY = (py / Math.max(1, hy)) * 0.08;
        const slope = edgeRoll * 0.78;
        nx = sdf.gx * slope + crownX;
        ny = sdf.gy * slope + crownY;

        if (isCushion && panelInward < 2.2) {
          // Subtle inner panel perimeter catchlight right inside the groove (just like Image 1!)
          seamLipAdd = (1 - panelInward / 2.2) * Math.max(0.15, -sdf.gy * 0.65 + 0.35) * 0.34;
        }
      }

      const nSq = nx * nx + ny * ny;
      if (nSq > 0.94) {
        const inv = Math.sqrt(0.94 / nSq);
        nx *= inv;
        ny *= inv;
      }
      const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny));

      // 1. Deep Automotive Basecoat + Candy/Pearl Grazing Flop
      const nDotL = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
      const fresnel = Math.pow(1 - nz, 3.2);
      const lowerHorizonShade = 1 - depthDarken * 0.58 * smoothstep(0.28, 0.92, vNorm + ny * 0.35);
      const diffuse = (0.28 + 0.72 * nDotL) * lowerHorizonShade;

      const flopMix = clamp(flopAmt * (fresnel * 1.35 + Math.pow(nDotL, 2.2) * 0.35), 0, 1);
      let rCol = (p.baseRgb.r * (1 - flopMix) + p.flopRgb.r * flopMix) * diffuse;
      let gCol = (p.baseRgb.g * (1 - flopMix) + p.flopRgb.g * flopMix) * diffuse;
      let bCol = (p.baseRgb.b * (1 - flopMix) + p.flopRgb.b * flopMix) * diffuse;

      // 2. Sub-Clearcoat Metallic Sparkle Flake (lit by local surface normal & light angle)
      if (flakeGain > 0.005) {
        const cellX = Math.floor(ix / flakeCell);
        const cellY = Math.floor(iy / flakeCell);
        const h1 = hashFlake(cellX, cellY);
        const h2 = hashFlake(cellX + 97, cellY + 131);
        const fx = (h1 - 0.5) * 0.9 + nx;
        const fy = (h2 - 0.5) * 0.9 + ny;
        const fLen = Math.hypot(fx, fy, nz) || 1;
        const fDotH = Math.max(0, (fx * hxVec + fy * hyVec + nz * hzVec) / fLen);
        const sparkle = Math.pow(fDotH, 16) * flakeGain * (0.45 + 0.95 * h1);
        rCol += sparkle * (165 + p.flopRgb.r * 0.35);
        gCol += sparkle * (170 + p.flopRgb.g * 0.35);
        bCol += sparkle * (180 + p.flopRgb.b * 0.35);
      }

      // 3. Curved Studio Softbox Reflection (Warped by 3D Edge Normals!)
      //    Notice how ny & nx bend the reflection coordinate around rounded corners!
      const centeredU = (uNorm - 0.5) * 2;
      const bowOffset = horizonBow * (centeredU * centeredU);
      const reflU = uNorm + nx * warpAmt - p.pointerX * 0.14;
      const reflV = vNorm + ny * warpAmt + bowOffset - p.pointerY * 0.12;

      // Softbox bounds: crisp horizon cut across middle + gentle side falloff
      const aboveHorizon = 1 - smoothstep(horizonYNorm - horizonTransition, horizonYNorm + horizonTransition, reflV);
      const topFade = smoothstep(-0.08, 0.14, reflV + Math.abs(nx) * 0.18);
      const sideMask = smoothstep(-0.12, 0.06, reflU) * (1 - smoothstep(0.94, 1.12, reflU));
      // Vertical gradient inside the studio softbox (brightest near top/shoulder, smooth toward horizon)
      const softboxGrad = 0.32 + 0.68 * (1 - clamp(reflV / Math.max(0.12, horizonYNorm + 0.08), 0, 1));
      const clearcoatRefl = aboveHorizon * topFade * sideMask * softboxGrad * softboxGain * (0.52 + 0.48 * gloss01);

      // 4. Direct Sun / Studio Key-Light Specular Hot-Spot + Grazing Shoulder Ribbon
      const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
      const keySpec = Math.pow(nDotH, specPower) * gloss01 * 0.72;

      // Corner & Top-Shoulder Grazing Specular Ribbon (signature look in Reference Image 1!)
      const shoulderAlign = Math.max(0, -(nx * lx + ny * ly) * 0.5 + (1 - nz) * 1.15);
      const shoulderRibbon = Math.pow(clamp(shoulderAlign, 0, 1), 2.6) * fresnelGain * (0.45 + 0.55 * nDotL);

      // Subtle lower floor bounce catchlight near bottom curved edge
      const bottomBounce =
        Math.pow(clamp(ny * 0.85 + (vNorm - 0.78) * 1.4, 0, 1), 2.4) * fresnelGain * 0.24;

      const totalLightAdd = (clearcoatRefl + keySpec + shoulderRibbon + bottomBounce + seamLipAdd) * 255;

      rCol = rCol * seamShade + totalLightAdd;
      gCol = gCol * seamShade + totalLightAdd * 1.01;
      bCol = bCol * seamShade + totalLightAdd * 1.03;

      data[idx] = clamp(Math.round(rCol), 0, 255);
      data[idx + 1] = clamp(Math.round(gCol), 0, 255);
      data[idx + 2] = clamp(Math.round(bCol), 0, 255);
      data[idx + 3] = Math.round(outerAlpha * 255);
    }
  }
}

export function EcmdAutomotivePaintSurface(props: EcmdAutomotivePaintSurfaceProps) {
  const {
    id,
    elementId,
    customClass,
    themeGroup,
    stickTo,
    allowOverflow = false,
    borderRadius = 28,
    padding = 28,
    minHeight = 140,
    textColor,
    autoContrastText = true,
    children,
    className = "",
    style,
  } = props;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 420, h: 220 });
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const finCfg = useMemo(() => parseAutoPaintPopup<AutoPaintFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const bezCfg = useMemo(() => parseAutoPaintPopup<AutoPaintBezelPopupConfig>(props.bezelSettings), [props.bezelSettings]);
  const lgtCfg = useMemo(() => parseAutoPaintPopup<AutoPaintLightingPopupConfig>(props.lightingSettings), [props.lightingSettings]);

  const activePresetKey: AutoPaintPresetKey =
    (finCfg.preset && AUTO_PAINT_PRESETS[finCfg.preset] ? finCfg.preset : undefined) ??
    (props.preset && AUTO_PAINT_PRESETS[props.preset] ? props.preset : undefined) ??
    "obsidian-black";
  const preset = AUTO_PAINT_PRESETS[activePresetKey];

  const resolvedTransparent = Boolean(props.transparentSurface ?? finCfg.transparentSurface ?? false);
  const resolvedPaintHex = (finCfg.paintColor ?? props.paintColor ?? preset.paintColor).trim() || preset.paintColor;
  const resolvedFlopHex = (finCfg.flopColor ?? props.flopColor ?? preset.flopColor).trim() || preset.flopColor;
  const resolvedBezelMode: AutoBezelMode = bezCfg.bezelMode ?? props.bezelMode ?? "chrome-bezel";
  const resolvedInteractive = (props.interactiveTiltGlare ?? lgtCfg.interactiveTiltGlare) !== false;
  const interactiveGain = clamp((lgtCfg.interactiveStrength ?? 55) / 100, 0, 1);

  const resolvedId = (elementId || id || "").trim() || undefined;
  const resolvedStickTo = useMemo(() => {
    const raw = stickTo ?? props["data-ecmd-stick-to"];
    return typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
  }, [stickTo, props["data-ecmd-stick-to"]]);

  const combinedClassName = useMemo(
    () =>
      [
        "ecmd-automotive-paint-surface",
        normalizeExtraClasses(themeGroup),
        normalizeExtraClasses(customClass),
        className,
      ]
        .filter(Boolean)
        .join(" ")
        .trim(),
    [themeGroup, customClass, className]
  );

  // Declarative Stick-To sync
  useEffect(() => {
    if (!resolvedStickTo || !rootRef.current) return;
    try {
      const doc = rootRef.current.ownerDocument || (typeof document !== "undefined" ? document : undefined);
      if (doc) {
        (syncDeclarativeStickToAttributes as (root?: ParentNode | Document) => unknown)(doc);
      }
    } catch {}
  }, [resolvedStickTo]);

  // Track exact container size via ResizeObserver
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const nw = Math.max(32, Math.round(rect.width || el.clientWidth || 360));
      const nh = Math.max(32, Math.round(rect.height || el.clientHeight || 180));
      setSize((prev) => (prev.w === nw && prev.h === nh ? prev : { w: nw, h: nh }));
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => measure());
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, []);

  const baseRgb = useMemo(() => hexToRgbTuple(resolvedPaintHex, { r: 6, g: 8, b: 11 }), [resolvedPaintHex]);
  const flopRgb = useMemo(() => hexToRgbTuple(resolvedFlopHex, { r: 22, g: 32, b: 44 }), [resolvedFlopHex]);
  const chromeRgb = useMemo(() => hexToRgbTuple(bezCfg.chromeTint ?? "#F8FAFC", { r: 248, g: 250, b: 252 }), [bezCfg.chromeTint]);

  const renderParams: AutoPaintRenderParams = useMemo(
    () => ({
      width: size.w,
      height: size.h,
      radiusPx: parseRadiusPx(borderRadius, size.w, size.h),
      baseRgb,
      flopRgb,
      flopStrength: finCfg.flopStrength ?? preset.flopStrength,
      clearcoatGloss: finCfg.clearcoatGloss ?? preset.clearcoatGloss,
      clearcoatDepth: finCfg.clearcoatDepth ?? 84,
      flakeIntensity: finCfg.flakeIntensity ?? preset.flakeIntensity,
      flakeScale: finCfg.flakeScale ?? 1.2,
      fresnelRim: finCfg.fresnelRim ?? preset.fresnelRim,
      bezelMode: resolvedBezelMode,
      bezelWidth: bezCfg.bezelWidth ?? (resolvedBezelMode === "chrome-bezel" ? 14 : 26),
      innerGrooveWidth: bezCfg.innerGrooveWidth ?? 3,
      panelDomeCurvature: bezCfg.panelDomeCurvature ?? 28,
      chromeRgb,
      chromeContrast: bezCfg.chromeContrast ?? 88,
      chromeGlintIntensity: bezCfg.chromeGlintIntensity ?? 82,
      chromeGlintSize: bezCfg.chromeGlintSize ?? 28,
      lightAngleDeg: lgtCfg.lightAngle ?? 125,
      horizonPositionPct: lgtCfg.horizonPosition ?? 46,
      horizonCurvePct: lgtCfg.horizonCurve ?? 18,
      softboxIntensity: lgtCfg.softboxIntensity ?? 78,
      softboxSharpness: lgtCfg.softboxSharpness ?? 88,
      edgeWarpStrength: lgtCfg.edgeWarpStrength ?? 76,
      pointerX: resolvedInteractive ? pointer.x * interactiveGain : 0,
      pointerY: resolvedInteractive ? pointer.y * interactiveGain : 0,
    }),
    [
      size.w,
      size.h,
      borderRadius,
      baseRgb,
      flopRgb,
      finCfg,
      preset,
      resolvedBezelMode,
      bezCfg,
      chromeRgb,
      lgtCfg,
      resolvedInteractive,
      pointer.x,
      pointer.y,
      interactiveGain,
    ]
  );

  // Real-time Canvas clear-coat & chrome optical pass
  useEffect(() => {
    if (resolvedTransparent) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    // Adaptive super-crisp internal resolution (capped at ~420px max axis so 60fps cursor tracking stays silky-smooth!)
    const maxAxis = 420;
    const scale = Math.min(1, maxAxis / Math.max(renderParams.width, renderParams.height, 1));
    const bufW = Math.max(24, Math.round(renderParams.width * scale));
    const bufH = Math.max(24, Math.round(renderParams.height * scale));

    if (canvas.width !== bufW || canvas.height !== bufH) {
      canvas.width = bufW;
      canvas.height = bufH;
    }

    const imgData = ctx.createImageData(bufW, bufH);
    renderAutomotiveSurfaceBuffer(imgData.data, bufW, bufH, renderParams);
    ctx.putImageData(imgData, 0, 0);
  }, [resolvedTransparent, renderParams]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resolvedInteractive || resolvedTransparent || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
    }
    if (typeof requestAnimationFrame === "function") {
      rafRef.current = requestAnimationFrame(() => {
        setPointer({ x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) });
      });
    } else {
      setPointer({ x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) });
    }
  };

  const handlePointerLeave = () => {
    if (!resolvedInteractive) return;
    setPointer({ x: 0, y: 0 });
  };

  const resolvedTextColor = useMemo(() => {
    if (textColor && textColor.trim()) return textColor.trim();
    if (autoContrastText) {
      const luma = (baseRgb.r * 299 + baseRgb.g * 587 + baseRgb.b * 114) / 1000;
      return luma > 150 ? "#0F172A" : "#F8FAFC";
    }
    return "#F8FAFC";
  }, [textColor, autoContrastText, baseRgb]);

  const shadowDepth = resolvedTransparent ? 0 : (bezCfg.dropShadowDepth ?? 26);
  const showFloorGlow = !resolvedTransparent && Boolean(bezCfg.floorReflection);
  const cssRadius = toCssMeasure(borderRadius, "28px");

  // Extra inset padding so content naturally clears the chrome or sculpted bolster unless overridden
  const defaultPad =
    resolvedBezelMode === "flush-panel"
      ? 24
      : Math.max(20, (bezCfg.bezelWidth ?? (resolvedBezelMode === "chrome-bezel" ? 14 : 26)) + 14);

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      {...(resolvedStickTo ? { "data-ecmd-stick-to": resolvedStickTo } : {})}
      data-ecmd-auto-paint-preset={activePresetKey}
      data-ecmd-bezel-mode={resolvedBezelMode}
      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={combinedClassName}
      style={{
        position: "relative",
        isolation: "isolate",
        borderRadius: cssRadius,
        padding: toCssMeasure(padding, \`\${defaultPad}px\`),
        minHeight: toCssMeasure(minHeight, "140px"),
        color: resolvedTextColor,
        boxSizing: "border-box",
        overflow: allowOverflow ? "visible" : "hidden",
        background: resolvedTransparent
          ? "transparent"
          : \`radial-gradient(120% 95% at 50% 8%, \${resolvedFlopHex}33 0%, \${resolvedPaintHex} 62%, #040609 100%)\`,
        boxShadow:
          shadowDepth > 0
            ? \`0 \${Math.round(shadowDepth * 0.58)}px \${Math.round(shadowDepth * 1.45)}px -\${Math.round(shadowDepth * 0.25)}px rgba(0, 0, 0, 0.62), 0 \${Math.max(2, Math.round(shadowDepth * 0.16))}px \${Math.max(5, Math.round(shadowDepth * 0.35))}px rgba(0, 0, 0, 0.38)\`
            : "none",
        ...style,
      }}
    >
      {!resolvedTransparent && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            borderRadius: "inherit",
            pointerEvents: "none",
            zIndex: 0,
            display: "block",
          }}
        />
      )}

      {showFloorGlow && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "8%",
            right: "8%",
            bottom: "-18px",
            height: "24px",
            borderRadius: "50%",
            background: \`radial-gradient(ellipse at 50% 0%, \${resolvedPaintHex}88 0%, rgba(255,255,255,0.18) 35%, transparent 75%)\`,
            filter: "blur(8px)",
            pointerEvents: "none",
            zIndex: -1,
          }}
        />
      )}

      <div style={{ position: "relative", zIndex: 1, width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
}

export default EcmdAutomotivePaintSurface;
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdAutomotivePaintSurface.tsx"), paintSurfaceCode, "utf8");
console.log("2. Created src/components/EcmdAutomotivePaintSurface.tsx (SDF Ray-Normal Clear-Coat & Chrome Canvas Engine)");

// ============================================================================
// 3. Register AutomotivePaintSurface in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("EcmdAutomotivePaintSurface")) {
  initSrc = initSrc.replace(
    /import \{ EcmdBrushedMetalSurface \} from "\.\/components\/EcmdBrushedMetalSurface";/,
    `import { EcmdBrushedMetalSurface } from "./components/EcmdBrushedMetalSurface";
import { EcmdAutomotivePaintSurface } from "./components/EcmdAutomotivePaintSurface";
import {
  EcmdAutoPaintFinishPopupControl,
  EcmdAutoPaintBezelPopupControl,
  EcmdAutoPaintLightingPopupControl,
} from "./components/EcmdAutomotivePaintPopupControls";`
  );

  const autoRegistration = `

// === ECMD_AUTOMOTIVE_PAINT_SURFACE_START ===
registerEcmdComponent(EcmdAutomotivePaintSurface, {
  name: "AutomotivePaintSurface",
  displayName: "Automotive Paint Surface (Clear-Coat & Chrome)",
  importPath: "./src/components/EcmdAutomotivePaintSurface",
  props: {
    preset: {
      type: "choice",
      options: [
        { value: "obsidian-black", label: "Obsidian Piano Black" },
        { value: "emerald-metallic", label: "Emerald Coast Metallic" },
        { value: "guards-red", label: "Concours Rosso Red" },
        { value: "miami-blue", label: "Riviera Miami Blue" },
        { value: "pearl-white", label: "Bianco Isis Pearl" },
        { value: "liquid-gunmetal", label: "Grigio Liquid Gunmetal" },
        { value: "midnight-sapphire", label: "Midnight Sapphire Metallic" },
        { value: "viola-parsifae", label: "Viola Pearl Candy" },
      ],
      defaultValue: "obsidian-black",
      displayName: "Showroom Paint Preset",
    },
    paintColor: {
      type: "color",
      displayName: "Custom Paint Basecoat Color",
    },
    bezelMode: {
      type: "choice",
      options: [
        { value: "chrome-bezel", label: "Tubular Mirror Chrome Border" },
        { value: "sculpted-cushion", label: "Sculpted Painted Cushion + Seam" },
        { value: "flush-panel", label: "Borderless Curved Car Panel" },
      ],
      defaultValue: "chrome-bezel",
      displayName: "Chrome / Bezel Architecture",
    },
    finishSettings: {
      type: "custom",
      control: EcmdAutoPaintFinishPopupControl as any,
      displayName: "Paint Color, Flake & Clear-Coat (Popup)",
    },
    bezelSettings: {
      type: "custom",
      control: EcmdAutoPaintBezelPopupControl as any,
      displayName: "Chrome Border & Sculpted Bezel (Popup)",
    },
    lightingSettings: {
      type: "custom",
      control: EcmdAutoPaintLightingPopupControl as any,
      displayName: "Studio Light Glare & Edge Bending (Popup)",
    },
    interactiveTiltGlare: {
      type: "boolean",
      defaultValue: true,
      displayName: "Interactive Cursor Glare Motion",
    },
    transparentSurface: {
      type: "boolean",
      defaultValue: false,
      displayName: "Transparent Surface",
    },
    borderRadius: {
      type: "string",
      defaultValue: "28px",
      displayName: "Corner Radius (0px - 999px)",
    },
    padding: {
      type: "string",
      defaultValue: "28px",
      displayName: "Padding",
    },
    minHeight: {
      type: "string",
      defaultValue: "140px",
      displayName: "Min Height",
    },
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
    },
    textColor: {
      type: "color",
      displayName: "Text Color Override",
    },
    autoContrastText: {
      type: "boolean",
      defaultValue: true,
      displayName: "Auto Contrast Text",
    },
    allowOverflow: {
      type: "boolean",
      defaultValue: false,
      displayName: "Allow Child Dropdown Overflow",
    },
    children: {
      type: "slot",
      displayName: "Content",
    },
  } as any,
});
// === ECMD_AUTOMOTIVE_PAINT_SURFACE_END ===
`;

  initSrc += autoRegistration;
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("3. Registered AutomotivePaintSurface in src/plasmic-init.ts");
}

// ============================================================================
// 4. Add unit tests verifying SDF normal math, pixel shader buffer & component
// ============================================================================
const testCode = `import { describe, expect, it } from "vitest";
import React from "react";
import { render } from "@testing-library/react";
import {
  EcmdAutomotivePaintSurface,
  hexToRgbTuple,
  renderAutomotiveSurfaceBuffer,
  sdRoundBoxWithGrad,
} from "../components/EcmdAutomotivePaintSurface";

describe("EcmdAutomotivePaintSurface Optical Clear-Coat & Chrome Engine", () => {
  it("computes accurate signed distance and corner normals via sdRoundBoxWithGrad", () => {
    const center = sdRoundBoxWithGrad(0, 0, 100, 100, 24);
    expect(center.dist).toBeLessThan(0);

    const topRightOutside = sdRoundBoxWithGrad(105, -105, 100, 100, 24);
    expect(topRightOutside.dist).toBeGreaterThan(0);
    expect(topRightOutside.gx).toBeGreaterThan(0.5);
    expect(topRightOutside.gy).toBeLessThan(-0.5);
  });

  it("renders non-transparent clear-coat & tubular chrome pixels into RGBA buffer", () => {
    const w = 64;
    const h = 64;
    const buf = new Uint8ClampedArray(w * h * 4);
    renderAutomotiveSurfaceBuffer(buf, w, h, {
      width: 200,
      height: 200,
      radiusPx: 32,
      baseRgb: hexToRgbTuple("#063B33"),
      flopRgb: hexToRgbTuple("#14B8A6"),
      flopStrength: 50,
      clearcoatGloss: 95,
      clearcoatDepth: 85,
      flakeIntensity: 40,
      flakeScale: 1.2,
      fresnelRim: 70,
      bezelMode: "chrome-bezel",
      bezelWidth: 14,
      innerGrooveWidth: 3,
      panelDomeCurvature: 28,
      chromeRgb: hexToRgbTuple("#F8FAFC"),
      chromeContrast: 88,
      chromeGlintIntensity: 85,
      chromeGlintSize: 28,
      lightAngleDeg: 125,
      horizonPositionPct: 46,
      horizonCurvePct: 18,
      softboxIntensity: 80,
      softboxSharpness: 88,
      edgeWarpStrength: 78,
      pointerX: 0.2,
      pointerY: -0.15,
    });

    // Center pixel should be opaque painted clearcoat
    const midIdx = (32 * w + 32) * 4;
    expect(buf[midIdx + 3]).toBe(255);

    // Far corner outside rounded radius should be antialiased transparent
    expect(buf[3]).toBe(0);
  });

  it("mounts EcmdAutomotivePaintSurface with customClass, stickTo, bezelMode, and transparent toggle", () => {
    const { container, rerender } = render(
      <EcmdAutomotivePaintSurface
        preset="emerald-metallic"
        bezelMode="sculpted-cushion"
        customClass="showroom-card"
        stickTo="above:#siteFooter:0"
      >
        <div>Showroom Package</div>
      </EcmdAutomotivePaintSurface>
    );
    const root = container.querySelector(".ecmd-automotive-paint-surface") as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.classList.contains("showroom-card")).toBe(true);
    expect(root.getAttribute("data-ecmd-stick-to")).toBe("above:#siteFooter:0");
    expect(root.getAttribute("data-ecmd-bezel-mode")).toBe("sculpted-cushion");
    expect(container.querySelector("canvas")).not.toBeNull();

    rerender(
      <EcmdAutomotivePaintSurface transparentSurface={true}>
        <div>Clear Mode</div>
      </EcmdAutomotivePaintSurface>
    );
    expect(root.getAttribute("data-ecmd-transparent")).toBe("true");
    expect(container.querySelector("canvas")).toBeNull();
  });
});
`;

fs.writeFileSync(path.join(srcDir, "test", "automotive-paint-surface.test.tsx"), testCode, "utf8");
console.log("4. Created src/test/automotive-paint-surface.test.tsx");
