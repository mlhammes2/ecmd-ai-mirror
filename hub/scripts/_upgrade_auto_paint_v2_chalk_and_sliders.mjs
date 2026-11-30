import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade src/components/EcmdAutomotivePaintPopupControls.tsx
//    - Adds Nardo / Grigio Telesto Chalk & Lamborghini Showroom presets
//    - Adds EcmdInlinePaintColorSliderControl (Inline Hex Block + Color Picker +
//      Rainbow Hue Slider + Saturation Slider + Brightness/Value Slider + Quick Chips!)
//    - Adds Hood Crown & Sculpted Body Line controls in Lighting/Bezel popups
// ============================================================================
const popupControlsCode = `import React, { useEffect, useRef, useState } from "react";

export type AutoPaintPresetKey =
  | "nardo-chalk"
  | "grigio-telesto"
  | "obsidian-black"
  | "emerald-metallic"
  | "guards-red"
  | "miami-blue"
  | "verde-mantis"
  | "pearl-white"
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
  pigmentRichness?: number | undefined;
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
  hoodCreaseIntensity?: number | undefined;
  hoodCreasePosition?: number | undefined;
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
    clearcoatDepth: number;
    fresnelRim: number;
  }
> = {
  "nardo-chalk": {
    label: "Lamborghini Chalk / Nardo Grey",
    paintColor: "#9FA4A2",
    flopColor: "#CFD5D3",
    flopStrength: 24,
    flakeIntensity: 0,
    clearcoatGloss: 96,
    clearcoatDepth: 48,
    fresnelRim: 78,
  },
  "grigio-telesto": {
    label: "Grigio Telesto Ceramic Grey",
    paintColor: "#6B7275",
    flopColor: "#9CA5A9",
    flopStrength: 28,
    flakeIntensity: 6,
    clearcoatGloss: 97,
    clearcoatDepth: 54,
    fresnelRim: 80,
  },
  "obsidian-black": {
    label: "Obsidian Piano Black",
    paintColor: "#0B0E13",
    flopColor: "#1E293B",
    flopStrength: 26,
    flakeIntensity: 0,
    clearcoatGloss: 98,
    clearcoatDepth: 82,
    fresnelRim: 76,
  },
  "emerald-metallic": {
    label: "Emerald Coast Metallic",
    paintColor: "#0A5C4E",
    flopColor: "#2DD4BF",
    flopStrength: 42,
    flakeIntensity: 36,
    clearcoatGloss: 95,
    clearcoatDepth: 58,
    fresnelRim: 72,
  },
  "guards-red": {
    label: "Rosso Mars Concours Red",
    paintColor: "#B8141E",
    flopColor: "#FF4D3D",
    flopStrength: 38,
    flakeIntensity: 10,
    clearcoatGloss: 96,
    clearcoatDepth: 56,
    fresnelRim: 70,
  },
  "miami-blue": {
    label: "Blu Cepheus / Miami Blue",
    paintColor: "#0E87CC",
    flopColor: "#67E8F9",
    flopStrength: 38,
    flakeIntensity: 14,
    clearcoatGloss: 95,
    clearcoatDepth: 52,
    fresnelRim: 70,
  },
  "verde-mantis": {
    label: "Verde Mantis Pearl",
    paintColor: "#58B927",
    flopColor: "#BEF264",
    flopStrength: 40,
    flakeIntensity: 22,
    clearcoatGloss: 95,
    clearcoatDepth: 50,
    fresnelRim: 70,
  },
  "pearl-white": {
    label: "Bianco Isis Ceramic White",
    paintColor: "#E5EAEB",
    flopColor: "#FFFFFF",
    flopStrength: 22,
    flakeIntensity: 18,
    clearcoatGloss: 94,
    clearcoatDepth: 38,
    fresnelRim: 65,
  },
  "midnight-sapphire": {
    label: "Midnight Sapphire Metallic",
    paintColor: "#10285E",
    flopColor: "#3B82F6",
    flopStrength: 46,
    flakeIntensity: 38,
    clearcoatGloss: 96,
    clearcoatDepth: 62,
    fresnelRim: 74,
  },
  "viola-parsifae": {
    label: "Viola Parsifae Pearl",
    paintColor: "#581687",
    flopColor: "#D946EF",
    flopStrength: 48,
    flakeIntensity: 34,
    clearcoatGloss: 96,
    clearcoatDepth: 60,
    fresnelRim: 74,
  },
};

const PAINT_SWATCHES = [
  "#9FA4A2", "#6B7275", "#CBD5E1", "#E5EAEB", "#262B31", "#0B0E13",
  "#0A5C4E", "#0D9488", "#58B927", "#0E87CC", "#1D4ED8", "#10285E",
  "#B8141E", "#EA580C", "#EAB308", "#D97706", "#581687", "#9333EA",
];

// ---- Color math helpers for live Hex <-> HSL sliders ----
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = (hex || "").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return { h: 160, s: 4, l: 63 };
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(hDeg: number, sPct: number, lPct: number): string {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  const toHex = (x: number) =>
    Math.round(Math.max(0, Math.min(255, x * 255)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return \`#\${toHex(r)}\${toHex(g)}\${toHex(b)}\`;
}

/**
 * INLINE PLASMIC SIDEBAR CONTROL:
 * Live Hex Swatch Block + Native Color Picker + Hex Text Input +
 * Rainbow Hue Slider + Saturation Slider + Brightness Slider + Showroom Chips!
 */
export function EcmdInlinePaintColorSliderControl(props: any) {
  const fallbackHex = "#9FA4A2";
  const rawVal = typeof props?.value === "string" && props.value.trim() ? props.value.trim() : "";
  const activeHex = /^#[0-9a-fA-F]{6}$/.test(rawVal) ? rawVal.toUpperCase() : fallbackHex;
  const derived = hexToHsl(activeHex);

  const [hexDraft, setHexDraft] = useState<string>(rawVal || fallbackHex);
  const [hueKeep, setHueKeep] = useState<number>(derived.h);
  const [showChips, setShowChips] = useState<boolean>(false);

  useEffect(() => {
    setHexDraft(rawVal || fallbackHex);
    const d = hexToHsl(/^#[0-9a-fA-F]{6}$/.test(rawVal) ? rawVal : fallbackHex);
    if (d.s > 0) setHueKeep(d.h);
  }, [rawVal]);

  const emitHex = (nextHex: string) => {
    setHexDraft(nextHex);
    if (typeof props?.updateValue === "function") props.updateValue(nextHex);
    if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) props.onChange(nextHex);
  };

  const effHue = derived.s === 0 ? hueKeep : derived.h;

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: "8px 9px",
        borderRadius: 8,
        border: "1px solid #CBD5E1",
        background: "#F8FAFC",
        display: "flex",
        flexDirection: "column",
        gap: 7,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Top Row: Live Glossy Paint Block + Native Picker + Hex Input + Clear/Chips */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <label
          title="Click swatch block to open system color picker"
          style={{
            position: "relative",
            width: 38,
            height: 30,
            borderRadius: 7,
            border: "1px solid rgba(15,23,42,0.28)",
            background: \`linear-gradient(155deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.06) 44%, rgba(0,0,0,0.24) 100%), \${activeHex}\`,
            boxShadow: "inset 0 1px 1px rgba(255,255,255,0.65), 0 2px 5px rgba(15,23,42,0.16)",
            cursor: "pointer",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          <input
            type="color"
            aria-label="Paint color swatch picker"
            value={activeHex}
            onChange={(e) => emitHex(e.target.value.toUpperCase())}
            style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }}
          />
        </label>

        <input
          type="text"
          aria-label="Paint color hex input"
          value={hexDraft}
          placeholder="#9FA4A2 (or Preset)"
          onChange={(e) => {
            const v = e.target.value;
            setHexDraft(v);
            const normalized = v.startsWith("#") ? v.trim() : \`#\${v.trim()}\`;
            if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
              emitHex(normalized.toUpperCase());
            } else if (v.trim() === "") {
              emitHex("");
            }
          }}
          onKeyDown={(e) => e.stopPropagation()}
          style={{
            flex: 1,
            minWidth: 0,
            padding: "5px 7px",
            fontSize: 11.5,
            fontWeight: 700,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            borderRadius: 6,
            border: "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#0F172A",
            outline: "none",
          }}
        />

        <button
          type="button"
          onClick={() => setShowChips((s) => !s)}
          style={{
            border: "1px solid #CBD5E1",
            background: showChips ? "rgba(13,148,136,0.14)" : "#FFFFFF",
            color: "#0F766E",
            borderRadius: 5,
            padding: "4px 6px",
            fontSize: 9.5,
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          {showChips ? "Hide" : "Chips"}
        </button>

        {rawVal && (
          <button
            type="button"
            title="Reset to selected Showroom Paint Preset color"
            onClick={() => emitHex("")}
            style={{
              border: "1px solid #CBD5E1",
              background: "#FFFFFF",
              color: "#64748B",
              borderRadius: 5,
              padding: "4px 6px",
              fontSize: 9.5,
              fontWeight: 700,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            Preset
          </button>
        )}
      </div>

      {/* Rainbow Hue Slider */}
      <div style={{ display: "grid", gap: 2 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
          <span>Color Hue</span>
          <span style={{ fontFamily: "ui-monospace, monospace" }}>{effHue}°</span>
        </div>
        <input
          type="range"
          aria-label="Paint Hue Slider"
          min={0}
          max={360}
          value={effHue}
          onChange={(e) => {
            const nextH = Number(e.target.value);
            setHueKeep(nextH);
            const nextS = derived.s < 8 ? 65 : derived.s;
            const nextL = derived.l < 8 || derived.l > 94 ? 52 : derived.l;
            emitHex(hslToHex(nextH, nextS, nextL));
          }}
          style={{
            width: "100%",
            height: 10,
            borderRadius: 999,
            appearance: "auto",
            background: "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
            cursor: "pointer",
            margin: 0,
          }}
        />
      </div>

      {/* Saturation & Lightness Sliders Side-by-Side */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div style={{ display: "grid", gap: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
            <span>Chalk ↔ Rich</span>
            <span style={{ fontFamily: "ui-monospace, monospace" }}>{derived.s}%</span>
          </div>
          <input
            type="range"
            aria-label="Paint Saturation Slider"
            min={0}
            max={100}
            value={derived.s}
            onChange={(e) => emitHex(hslToHex(effHue, Number(e.target.value), derived.l))}
            style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
          />
        </div>

        <div style={{ display: "grid", gap: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
            <span>Dark ↔ Light</span>
            <span style={{ fontFamily: "ui-monospace, monospace" }}>{derived.l}%</span>
          </div>
          <input
            type="range"
            aria-label="Paint Brightness Slider"
            min={3}
            max={96}
            value={derived.l}
            onChange={(e) => emitHex(hslToHex(effHue, derived.s, Number(e.target.value)))}
            style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
          />
        </div>
      </div>

      {showChips && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4, paddingTop: 2 }}>
          {PAINT_SWATCHES.map((chip) => (
            <button
              key={chip}
              type="button"
              title={chip}
              onClick={() => emitHex(chip)}
              style={{
                height: 19,
                borderRadius: 4,
                border: activeHex === chip ? "2px solid #0D9488" : "1px solid #CBD5E1",
                background: \`linear-gradient(155deg, rgba(255,255,255,0.4) 0%, transparent 55%), \${chip}\`,
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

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
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: "#334155" }}>{label}</span>
      <EcmdInlinePaintColorSliderControl value={value || fallback} onChange={onChange} />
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
    width: 396,
    height: 580,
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

  const curPresetKey: AutoPaintPresetKey = cur.preset && AUTO_PAINT_PRESETS[cur.preset] ? cur.preset : "nardo-chalk";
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
        badge="Ceramic Gloss"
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
                  clearcoatDepth: p.clearcoatDepth,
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
          <span style={secTitleStyle}>Basecoat Pigment &amp; Grazing Pearl Flop</span>
          <ColorRow
            label="Basecoat Paint Color (Hex + Sliders)"
            value={cur.paintColor ?? preset.paintColor}
            fallback={preset.paintColor}
            onChange={(hex) => update({ paintColor: hex })}
          />
          <SliderRow
            label="True-to-Color Pigment Body (Chalk ↔ Deep)"
            value={cur.pigmentRichness ?? 88}
            min={30}
            max={100}
            unit="%"
            onChange={(n) => update({ pigmentRichness: n })}
          />
          <ColorRow
            label="Grazing Angle Flop / Highlight Tint"
            value={cur.flopColor ?? preset.flopColor}
            fallback={preset.flopColor}
            onChange={(hex) => update({ flopColor: hex })}
          />
          <SliderRow
            label="Grazing Flop Shift"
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
            label="Ceramic Clear-Coat Wetness"
            value={cur.clearcoatGloss ?? preset.clearcoatGloss}
            min={10}
            max={100}
            unit="%"
            onChange={(n) => update({ clearcoatGloss: n })}
          />
          <SliderRow
            label="Lower Horizon Reflection Contrast"
            value={cur.clearcoatDepth ?? preset.clearcoatDepth}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ clearcoatDepth: n })}
          />
          <SliderRow
            label="Fresnel Curved-Edge Liquid Sheen"
            value={cur.fresnelRim ?? preset.fresnelRim}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ fresnelRim: n })}
          />
          <SliderRow
            label="Metallic Sparkle Flake (0% = Pure Solid/Chalk)"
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

// POPUP 2: Chrome Bezel vs Sculpted Cushion vs Borderless Panel + Hood Crease
export function EcmdAutoPaintBezelPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { hostRef, popupRef, box, startDrag } = useDraggablePaintWindow("paintBezel", open, {
    top: 98,
    left: 465,
    width: 392,
    height: 540,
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

  const mode: AutoBezelMode = cur.bezelMode ?? "flush-panel";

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
        <span>Chrome Border, Bezel &amp; Hood Contours</span>
        <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      <PopupShell
        open={open}
        onClose={() => setOpen(false)}
        title="Chrome Border, Bezel & Hood Contours"
        badge={mode === "chrome-bezel" ? "Chrome" : mode === "sculpted-cushion" ? "Sculpted" : "Hood Panel"}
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
            <option value="flush-panel">Borderless Sculpted Car Hood Panel (Lamborghini Look)</option>
            <option value="chrome-bezel">Tubular Mirror Chrome Border + Car Paint</option>
            <option value="sculpted-cushion">Sculpted Painted Cushion Bolster + Seam</option>
          </select>

          {mode !== "flush-panel" && (
            <SliderRow
              label={mode === "chrome-bezel" ? "Chrome Trim Width" : "Outer Cushion Bolster Width"}
              value={cur.bezelWidth ?? (mode === "chrome-bezel" ? 14 : 24)}
              min={2}
              max={72}
              step={1}
              unit="px"
              onChange={(n) => update({ bezelWidth: n })}
            />
          )}

          <SliderRow
            label="3D Fender / Edge Roll Curvature"
            value={cur.panelDomeCurvature ?? 44}
            min={6}
            max={140}
            step={1}
            unit="px"
            onChange={(n) => update({ panelDomeCurvature: n })}
          />

          <SliderRow
            label="Stamped Hood Body Crease Line (0 = Smooth)"
            value={cur.hoodCreaseIntensity ?? 28}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ hoodCreaseIntensity: n })}
          />

          <SliderRow
            label="Hood Crease Vertical Position"
            value={cur.hoodCreasePosition ?? 64}
            min={15}
            max={88}
            unit="%"
            onChange={(n) => update({ hoodCreasePosition: n })}
          />

          {mode !== "flush-panel" && (
            <SliderRow
              label="Inner Recessed Gasket / Seam Width"
              value={cur.innerGrooveWidth ?? 2.5}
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
            value={cur.dropShadowDepth ?? 24}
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
        badge="Fresnel Optics"
        popupRef={popupRef}
        box={box}
        startDrag={startDrag}
      >
        <div style={cardStyle}>
          <span style={secTitleStyle}>Detail Bay Ceiling Softbox &amp; Horizon</span>
          <SliderRow
            label="Light Source Angle (Moves Fender Glare)"
            value={cur.lightAngle ?? 132}
            min={0}
            max={360}
            unit="°"
            onChange={(n) => update({ lightAngle: n })}
          />
          <SliderRow
            label="Lower Horizon Reflection Line"
            value={cur.horizonPosition ?? 68}
            min={10}
            max={92}
            unit="%"
            onChange={(n) => update({ horizonPosition: n })}
          />
          <SliderRow
            label="Horizon Curvature (Hood Sweep)"
            value={cur.horizonCurve ?? 22}
            min={-50}
            max={50}
            unit="%"
            onChange={(n) => update({ horizonCurve: n })}
          />
          <SliderRow
            label="Overhead Softbox Sheen Intensity"
            value={cur.softboxIntensity ?? 64}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ softboxIntensity: n })}
          />
          <SliderRow
            label="Reflection Crispness (Diffused Shop ↔ Mirror)"
            value={cur.softboxSharpness ?? 72}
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
            value={cur.edgeWarpStrength ?? 82}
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
console.log("1. Upgraded EcmdAutomotivePaintPopupControls.tsx with Inline Hex + HSL Color Sliders & Nardo/Lamborghini presets");

// ============================================================================
// 2. Upgrade src/components/EcmdAutomotivePaintSurface.tsx:
//    True Dielectric Schlick-Fresnel Clear-Coat Physics:
//    - Preserves rich, creamy solid/chalk pigment across the entire body (like
//      the Lamborghini Grigio Telesto/Nardo photo!) instead of blacking out!
//    - Adds 3D sculpted hood crown + subtle angled body character crease line
//    - Crisp horizon silhouette reflection on the lower curved bumper roll
//    - Optional Tubular Chrome Border (toggleable directly or via Bezel Mode!)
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
  chromeBorder?: boolean | undefined;
  bezelMode?: AutoBezelMode | undefined;
  hoodCreaseIntensity?: number | undefined;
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

export function hexToRgbTuple(hex: string, fallback: Rgb = { r: 159, g: 164, b: 162 }): Rgb {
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
  pigmentRichness: number;
  clearcoatGloss: number;
  clearcoatDepth: number;
  flakeIntensity: number;
  flakeScale: number;
  fresnelRim: number;
  bezelMode: AutoBezelMode;
  bezelWidth: number;
  innerGrooveWidth: number;
  panelDomeCurvature: number;
  hoodCreaseIntensity: number;
  hoodCreasePosition: number;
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
  pointerX: number;
  pointerY: number;
}

/**
 * Physical Dielectric Ceramic Clear-Coat + Sculpted Car Hood Renderer (v2):
 * - Preserves true basecoat pigment across the body (Chalk, Red, Blue, Emerald, Black)
 *   using Schlick's Fresnel clear-coat equation: R(theta) = 0.04 + 0.96*(1 - N.V)^5.
 * - Models a 3D crowned automotive hood + optional Lamborghini-style sculpted character crease
 *   that bends studio ceiling softboxes and dark shop-floor reflections realistically!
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
  const lxBase = Math.cos(rad) * 0.54 + p.pointerX * 0.36;
  const lyBase = Math.sin(rad) * 0.54 + p.pointerY * 0.32;
  const lzBase = 0.82;
  const lLen = Math.hypot(lxBase, lyBase, lzBase) || 1;
  const lx = lxBase / lLen;
  const ly = lyBase / lLen;
  const lz = lzBase / lLen;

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
  const domeW = Math.max(6, p.panelDomeCurvature);

  const gloss01 = clamp(p.clearcoatGloss / 100, 0.05, 1);
  const specPower = 24 + gloss01 * gloss01 * 240;
  const softboxSharp = clamp(p.softboxSharpness / 100, 0.05, 1);
  const horizonTransition = Math.max(0.012, (1 - softboxSharp) * 0.26 + 0.01);
  const horizonYNorm = clamp(p.horizonPositionPct / 100, 0.12, 0.94) + p.pointerY * 0.07;
  const horizonBow = (p.horizonCurvePct / 100) * 0.24;
  const warpAmt = (p.edgeWarpStrength / 100) * 0.68;
  const softboxGain = (p.softboxIntensity / 100) * 0.72;
  const horizonContrast = clamp(p.clearcoatDepth / 100, 0, 1);
  const pigmentBody = clamp((p.pigmentRichness ?? 88) / 100, 0.3, 1);
  const flopAmt = clamp(p.flopStrength / 100, 0, 1);
  const fresnelGain = clamp(p.fresnelRim / 100, 0, 1);
  const flakeGain = clamp(p.flakeIntensity / 100, 0, 1);
  const flakeCell = Math.max(1, Math.round(2.2 * p.flakeScale));
  const creaseGain = clamp((p.hoodCreaseIntensity ?? 28) / 100, 0, 1);
  const creaseYNorm = clamp((p.hoodCreasePosition ?? 64) / 100, 0.12, 0.9);

  const chromeContrast01 = clamp(p.chromeContrast / 100, 0.2, 1);
  const glintGain = clamp(p.chromeGlintIntensity / 100, 0, 1);
  const glintSpread = Math.max(6, p.chromeGlintSize);
  const glintLeftY = hy * (0.12 - p.pointerY * 0.28 + Math.sin(rad) * 0.14);
  const glintRightY = hy * (0.04 + p.pointerY * 0.28 - Math.sin(rad) * 0.14);

  // Detect whether basecoat is light/chalk vs dark obsidian so reflections scale naturally
  const baseLuma01 = (p.baseRgb.r * 0.299 + p.baseRgb.g * 0.587 + p.baseRgb.b * 0.114) / 255;

  for (let iy = 0; iy < bufH; iy++) {
    const py = (iy + 0.5) * scaleY - hy;
    const vNorm = (iy + 0.5) / bufH;

    for (let ix = 0; ix < bufW; ix++) {
      const px = (ix + 0.5) * scaleX - hx;
      const uNorm = (ix + 0.5) / bufW;
      const idx = (iy * bufW + ix) * 4;

      const sdf = sdRoundBoxWithGrad(px, py, hx, hy, p.radiusPx);
      if (sdf.dist > 1.2) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      const outerAlpha = clamp(1 - smoothstep(-0.65, 0.85, sdf.dist), 0, 1);
      const inwardDist = Math.max(0, -sdf.dist);

      // ----------------------------------------------------------------------
      // OPTIONAL TUBULAR MIRROR CHROME BORDER
      // ----------------------------------------------------------------------
      if (isChrome && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          const gT = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          const lipCatch = Math.pow(Math.max(0, -sdf.gy * 0.5 + 0.5), 3) * (1 - gT) * 42;
          data[idx] = clamp(12 + lipCatch, 0, 255);
          data[idx + 1] = clamp(14 + lipCatch, 0, 255);
          data[idx + 2] = clamp(18 + lipCatch, 0, 255);
          data[idx + 3] = Math.round(outerAlpha * 255);
          continue;
        }

        const uTube = (inwardDist / Math.max(1, bezelW)) * 2 - 1;
        const profileSin = clamp(-uTube * 0.94, -0.98, 0.98);
        const nx = sdf.gx * profileSin;
        const ny = sdf.gy * profileSin;
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));

        const rx = 2 * nz * nx - p.pointerX * 0.25;
        const ry = 2 * nz * ny - p.pointerY * 0.25;
        const envPitch = ry * 0.65 + (vNorm - 0.48) * 0.72 + rx * 0.14;

        const horizonCut = smoothstep(-0.06, 0.05, envPitch);
        const skyGrad = 0.8 + 0.2 * (1 - Math.abs(rx) * 0.45);
        const darkBand = 0.09 + 0.18 * smoothstep(0.08, 0.42, envPitch);
        const lowerBounce = 0.76 * smoothstep(0.32, 0.68, envPitch) * (1 - smoothstep(0.72, 0.98, envPitch));
        let chromeLuma = skyGrad * (1 - horizonCut) + (darkBand + lowerBounce) * horizonCut;

        const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
        const tubeSpec = Math.pow(nDotH, 52) * 0.88;
        chromeLuma = clamp(0.5 + (chromeLuma - 0.5) * (0.55 + chromeContrast01 * 0.75) + tubeSpec, 0.04, 1.28);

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

        data[idx] = clamp(p.chromeRgb.r * chromeLuma + starGlint * 255, 0, 255);
        data[idx + 1] = clamp(p.chromeRgb.g * chromeLuma + starGlint * 255, 0, 255);
        data[idx + 2] = clamp(p.chromeRgb.b * chromeLuma + starGlint * 255, 0, 255);
        data[idx + 3] = Math.round(outerAlpha * 255);
        continue;
      }

      // ----------------------------------------------------------------------
      // SCULPTED AUTOMOTIVE BODY PANEL + DIELECTRIC CERAMIC CLEAR-COAT
      // ----------------------------------------------------------------------
      let nx = 0;
      let ny = 0;
      let seamShade = 1;
      let creaseCatchAdd = 0;

      const centeredU = (uNorm - 0.5) * 2;
      const centeredV = (vNorm - 0.5) * 2;

      if (isCushion && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          const gPos = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          seamShade = 0.28 + 0.42 * Math.abs(gPos - 0.5) * 2;
          creaseCatchAdd = Math.max(0, -sdf.gy) * (1 - Math.abs(gPos - 0.85) * 4) * 0.34;
        }
        const outerRoll = Math.pow(clamp(1 - inwardDist / Math.max(4, bezelW * 0.92), 0, 1), 1.85);
        const innerRoll = Math.pow(clamp((inwardDist - bezelW * 0.65) / Math.max(2, bezelW * 0.35), 0, 1), 2) * 0.42;
        const slope = (outerRoll - innerRoll) * 0.82;
        nx = sdf.gx * slope;
        ny = sdf.gy * slope;
      } else {
        const panelInward = inwardDist - innerBoundary;
        // Smooth fender roll around all rounded edges
        const edgeRoll = Math.pow(clamp(1 - panelInward / domeW, 0, 1), 2.1);
        // Sculpted 3D hood crown (gentle compound automotive surface curvature across the whole panel)
        const crownX = centeredU * 0.16;
        const crownY = centeredV * 0.14 - 0.04;
        nx = sdf.gx * edgeRoll * 0.76 + crownX;
        ny = sdf.gy * edgeRoll * 0.76 + crownY;

        // Optional Lamborghini-style stamped hood contour / character crease!
        if (creaseGain > 0.01) {
          // Subtle V-swept automotive character crease across the lower-mid hood
          const sweepCurve = creaseYNorm - 0.08 * (1 - centeredU * centeredU) + 0.03 * centeredU;
          const distToCrease = (vNorm - sweepCurve) / 0.028;
          if (Math.abs(distToCrease) < 2.6) {
            // Sharp normal inflection across the stamped body crease + crisp upper catchlight
            const creaseWave = Math.exp(-distToCrease * distToCrease * 0.85);
            ny += creaseWave * (distToCrease < 0 ? -0.34 : 0.42) * creaseGain;
            nx += creaseWave * centeredU * 0.12 * creaseGain;
            // Razor-thin ceramic specular catchlight right on the crease ridge!
            const ridgePeak = Math.exp(-Math.pow(distToCrease - 0.35, 2) * 3.5);
            creaseCatchAdd += ridgePeak * creaseGain * gloss01 * 0.26;
          }
        }

        if (isCushion && panelInward < 2.2) {
          creaseCatchAdd += (1 - panelInward / 2.2) * Math.max(0.15, -sdf.gy * 0.65 + 0.35) * 0.28;
        }
      }

      const nSq = nx * nx + ny * ny;
      if (nSq > 0.94) {
        const inv = Math.sqrt(0.94 / nSq);
        nx *= inv;
        ny *= inv;
      }
      const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny));

      // 1. TRUE AUTOMOTIVE PIGMENT BODY (Stays rich & faithful to chosen Hex color!)
      //    Soft studio wrap lighting (hemisphere dome) so Nardo Grey / Red / Blue looks creamy, never muddy!
      const nDotL = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
      const wrapLight = 0.62 + 0.38 * clamp(nx * lx * 0.75 + ny * ly * 0.75 + nz * 0.85, 0, 1);
      const bodyShade = pigmentBody * wrapLight + (1 - pigmentBody) * (0.35 + 0.65 * nDotL);

      // Grazing-angle pearl/flop color travel
      const oneMinusNz = 1 - nz;
      const schlick5 = oneMinusNz * oneMinusNz * oneMinusNz * oneMinusNz * oneMinusNz;
      const flopMix = clamp(flopAmt * (Math.pow(oneMinusNz, 2.2) * 1.15 + Math.pow(nDotL, 3) * 0.25), 0, 1);

      let pigR = (p.baseRgb.r * (1 - flopMix) + p.flopRgb.r * flopMix) * bodyShade;
      let pigG = (p.baseRgb.g * (1 - flopMix) + p.flopRgb.g * flopMix) * bodyShade;
      let pigB = (p.baseRgb.b * (1 - flopMix) + p.flopRgb.b * flopMix) * bodyShade;

      // 2. Sub-Clearcoat Metallic Flake (0% = pure non-metallic Lamborghini Chalk / Piano Black)
      if (flakeGain > 0.005) {
        const cellX = Math.floor(ix / flakeCell);
        const cellY = Math.floor(iy / flakeCell);
        const h1 = hashFlake(cellX, cellY);
        const h2 = hashFlake(cellX + 97, cellY + 131);
        const fx = (h1 - 0.5) * 0.85 + nx;
        const fy = (h2 - 0.5) * 0.85 + ny;
        const fLen = Math.hypot(fx, fy, nz) || 1;
        const fDotH = Math.max(0, (fx * hxVec + fy * hyVec + nz * hzVec) / fLen);
        const sparkle = Math.pow(fDotH, 16) * flakeGain * (0.4 + 0.9 * h1);
        pigR += sparkle * (155 + p.flopRgb.r * 0.38);
        pigG += sparkle * (160 + p.flopRgb.g * 0.38);
        pigB += sparkle * (170 + p.flopRgb.b * 0.38);
      }

      // 3. DIELECTRIC CLEAR-COAT ENVIRONMENT REFLECTION (Detail Shop Softbox + Dark Horizon Silhouette!)
      const bowOffset = horizonBow * (centeredU * centeredU);
      const reflU = uNorm + nx * warpAmt - p.pointerX * 0.15;
      const reflV = vNorm + ny * warpAmt + bowOffset - p.pointerY * 0.13;

      // Above horizon = bright detail-bay ceiling light banks; Below horizon = dark shop/car reflection silhouette
      const belowHorizon = smoothstep(horizonYNorm - horizonTransition, horizonYNorm + horizonTransition, reflV);
      const aboveHorizon = 1 - belowHorizon;
      const topFade = smoothstep(-0.12, 0.1, reflV + Math.abs(nx) * 0.2);
      const sideMask = smoothstep(-0.15, 0.04, reflU) * (1 - smoothstep(0.96, 1.15, reflU));

      // Softbox glow intensity (warps around curved fenders & body crease)
      const softboxGrad = 0.42 + 0.58 * (1 - clamp(reflV / Math.max(0.15, horizonYNorm + 0.1), 0, 1));
      const fresnelBoost = 0.06 + (0.94 * schlick5 + 0.38 * Math.pow(oneMinusNz, 2.4)) * fresnelGain;
      const skyReflAmount =
        aboveHorizon * topFade * sideMask * softboxGrad * softboxGain * (0.36 + 0.64 * gloss01) * (0.45 + 0.85 * fresnelBoost);

      // Subtle dark detail-shop silhouette reflection below the horizon / crease (just like the dark reflection on the Lamborghini bumper!)
      const darkSilhouetteShadow =
        belowHorizon *
        horizonContrast *
        gloss01 *
        (0.18 + 0.44 * Math.pow(clamp((reflV - horizonYNorm) / Math.max(0.12, 1 - horizonYNorm), 0, 1), 0.85) + 0.25 * fresnelBoost) *
        (0.55 + 0.45 * baseLuma01);

      // Apply dark horizon reflection attenuation to pigment before adding bright specular clearcoat light
      pigR *= 1 - clamp(darkSilhouetteShadow, 0, 0.72);
      pigG *= 1 - clamp(darkSilhouetteShadow, 0, 0.72);
      pigB *= 1 - clamp(darkSilhouetteShadow, 0, 0.72);

      // 4. Direct Studio Key-Light Specular + Liquid Fresnel Fender Ribbon
      const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
      const keySpec = Math.pow(nDotH, specPower) * gloss01 * 0.68;

      const shoulderAlign = Math.max(0, -(nx * lx + ny * ly) * 0.48 + oneMinusNz * 1.12);
      const fenderRibbon = Math.pow(clamp(shoulderAlign, 0, 1), 2.5) * fresnelGain * (0.35 + 0.65 * nDotL) * 0.78;
      const bottomEdgeCatch = Math.pow(clamp(ny * 0.85 + (vNorm - 0.82) * 1.4, 0, 1), 2.5) * fresnelGain * 0.22;

      const clearcoatWhiteAdd = (skyReflAmount + keySpec + fenderRibbon + bottomEdgeCatch + creaseCatchAdd) * 255;

      const outR = pigR * seamShade + clearcoatWhiteAdd;
      const outG = pigG * seamShade + clearcoatWhiteAdd * 1.005;
      const outB = pigB * seamShade + clearcoatWhiteAdd * 1.015;

      data[idx] = clamp(Math.round(outR), 0, 255);
      data[idx + 1] = clamp(Math.round(outG), 0, 255);
      data[idx + 2] = clamp(Math.round(outB), 0, 255);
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
    "nardo-chalk";
  const preset = AUTO_PAINT_PRESETS[activePresetKey];

  const resolvedTransparent = Boolean(props.transparentSurface ?? finCfg.transparentSurface ?? false);

  // Top-level inline color slider (`props.paintColor`) takes immediate priority when set!
  const topPaintColor = typeof props.paintColor === "string" && props.paintColor.trim() ? props.paintColor.trim() : "";
  const popupPaintColor = typeof finCfg.paintColor === "string" && finCfg.paintColor.trim() ? finCfg.paintColor.trim() : "";
  const resolvedPaintHex = topPaintColor || popupPaintColor || preset.paintColor;

  // Auto-harmonize grazing flop highlight tint when user picks a custom color with the slider!
  const resolvedFlopHex = useMemo(() => {
    const explicitFlop = (props.flopColor || finCfg.flopColor || "").trim();
    if (explicitFlop) return explicitFlop;
    if (topPaintColor) {
      const c = hexToRgbTuple(topPaintColor);
      const lift = (v: number) => Math.min(255, Math.round(v + (255 - v) * 0.36));
      const toH = (v: number) => lift(v).toString(16).padStart(2, "0").toUpperCase();
      return \`#\${toH(c.r)}\${toH(c.g)}\${toH(c.b)}\`;
    }
    return preset.flopColor;
  }, [props.flopColor, finCfg.flopColor, topPaintColor, preset.flopColor]);

  // Support quick Chrome Border toggle OR full Bezel Mode selector
  const resolvedBezelMode: AutoBezelMode = useMemo(() => {
    if (props.chromeBorder === true) return "chrome-bezel";
    if (props.chromeBorder === false && !props.bezelMode && !bezCfg.bezelMode) return "flush-panel";
    return bezCfg.bezelMode ?? props.bezelMode ?? "flush-panel";
  }, [props.chromeBorder, props.bezelMode, bezCfg.bezelMode]);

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

  useEffect(() => {
    if (!resolvedStickTo || !rootRef.current) return;
    try {
      const doc = rootRef.current.ownerDocument || (typeof document !== "undefined" ? document : undefined);
      if (doc) {
        (syncDeclarativeStickToAttributes as (root?: ParentNode | Document) => unknown)(doc);
      }
    } catch {}
  }, [resolvedStickTo]);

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

  const baseRgb = useMemo(() => hexToRgbTuple(resolvedPaintHex, { r: 159, g: 164, b: 162 }), [resolvedPaintHex]);
  const flopRgb = useMemo(() => hexToRgbTuple(resolvedFlopHex, { r: 207, g: 213, b: 211 }), [resolvedFlopHex]);
  const chromeRgb = useMemo(() => hexToRgbTuple(bezCfg.chromeTint ?? "#F8FAFC", { r: 248, g: 250, b: 252 }), [bezCfg.chromeTint]);

  const renderParams: AutoPaintRenderParams = useMemo(
    () => ({
      width: size.w,
      height: size.h,
      radiusPx: parseRadiusPx(borderRadius, size.w, size.h),
      baseRgb,
      flopRgb,
      flopStrength: finCfg.flopStrength ?? preset.flopStrength,
      pigmentRichness: finCfg.pigmentRichness ?? 88,
      clearcoatGloss: finCfg.clearcoatGloss ?? preset.clearcoatGloss,
      clearcoatDepth: finCfg.clearcoatDepth ?? preset.clearcoatDepth,
      flakeIntensity: finCfg.flakeIntensity ?? preset.flakeIntensity,
      flakeScale: finCfg.flakeScale ?? 1.2,
      fresnelRim: finCfg.fresnelRim ?? preset.fresnelRim,
      bezelMode: resolvedBezelMode,
      bezelWidth: bezCfg.bezelWidth ?? (resolvedBezelMode === "chrome-bezel" ? 14 : 24),
      innerGrooveWidth: bezCfg.innerGrooveWidth ?? 2.5,
      panelDomeCurvature: bezCfg.panelDomeCurvature ?? 44,
      hoodCreaseIntensity: props.hoodCreaseIntensity ?? bezCfg.hoodCreaseIntensity ?? 28,
      hoodCreasePosition: bezCfg.hoodCreasePosition ?? 64,
      chromeRgb,
      chromeContrast: bezCfg.chromeContrast ?? 88,
      chromeGlintIntensity: bezCfg.chromeGlintIntensity ?? 82,
      chromeGlintSize: bezCfg.chromeGlintSize ?? 28,
      lightAngleDeg: lgtCfg.lightAngle ?? 132,
      horizonPositionPct: lgtCfg.horizonPosition ?? 68,
      horizonCurvePct: lgtCfg.horizonCurve ?? 22,
      softboxIntensity: lgtCfg.softboxIntensity ?? 64,
      softboxSharpness: lgtCfg.softboxSharpness ?? 72,
      edgeWarpStrength: lgtCfg.edgeWarpStrength ?? 82,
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
      props.hoodCreaseIntensity,
      chromeRgb,
      lgtCfg,
      resolvedInteractive,
      pointer.x,
      pointer.y,
      interactiveGain,
    ]
  );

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

    const maxAxis = 440;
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
      return luma > 138 ? "#0F172A" : "#F8FAFC";
    }
    return "#F8FAFC";
  }, [textColor, autoContrastText, baseRgb]);

  const shadowDepth = resolvedTransparent ? 0 : (bezCfg.dropShadowDepth ?? 24);
  const showFloorGlow = !resolvedTransparent && Boolean(bezCfg.floorReflection);
  const cssRadius = toCssMeasure(borderRadius, "28px");
  const defaultPad =
    resolvedBezelMode === "flush-panel"
      ? 24
      : Math.max(20, (bezCfg.bezelWidth ?? (resolvedBezelMode === "chrome-bezel" ? 14 : 24)) + 14);

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      {...(resolvedStickTo ? { "data-ecmd-stick-to": resolvedStickTo } : {})}
      data-ecmd-auto-paint-preset={activePresetKey}
      data-ecmd-paint-hex={resolvedPaintHex}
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
          : \`linear-gradient(165deg, \${resolvedFlopHex} 0%, \${resolvedPaintHex} 58%, \${resolvedPaintHex} 100%)\`,
        boxShadow:
          shadowDepth > 0
            ? \`0 \${Math.round(shadowDepth * 0.55)}px \${Math.round(shadowDepth * 1.4)}px -\${Math.round(shadowDepth * 0.25)}px rgba(0, 0, 0, 0.52), 0 \${Math.max(2, Math.round(shadowDepth * 0.16))}px \${Math.max(5, Math.round(shadowDepth * 0.35))}px rgba(0, 0, 0, 0.3)\`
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
console.log("2. Upgraded EcmdAutomotivePaintSurface.tsx (Dielectric Ceramic Clear-Coat + Sculpted Hood Crease)");

// ============================================================================
// 3. Update src/plasmic-init.ts so Paint Color uses EcmdInlinePaintColorSliderControl
//    directly in the right-hand Settings panel + Optional Chrome Border toggle!
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

initSrc = initSrc.replace(
  /import \{\n\s*EcmdAutoPaintFinishPopupControl,\n\s*EcmdAutoPaintBezelPopupControl,\n\s*EcmdAutoPaintLightingPopupControl,\n\} from "\.\/components\/EcmdAutomotivePaintPopupControls";/,
  `import {
  EcmdInlinePaintColorSliderControl,
  EcmdAutoPaintFinishPopupControl,
  EcmdAutoPaintBezelPopupControl,
  EcmdAutoPaintLightingPopupControl,
} from "./components/EcmdAutomotivePaintPopupControls";`
);

const updatedAutoReg = `// === ECMD_AUTOMOTIVE_PAINT_SURFACE_START ===
registerEcmdComponent(EcmdAutomotivePaintSurface, {
  name: "AutomotivePaintSurface",
  displayName: "Automotive Paint Surface (Clear-Coat & Chrome)",
  importPath: "./src/components/EcmdAutomotivePaintSurface",
  props: {
    preset: {
      type: "choice",
      options: [
        { value: "nardo-chalk", label: "Lamborghini Chalk / Nardo Grey" },
        { value: "grigio-telesto", label: "Grigio Telesto Ceramic Grey" },
        { value: "obsidian-black", label: "Obsidian Piano Black" },
        { value: "emerald-metallic", label: "Emerald Coast Metallic" },
        { value: "guards-red", label: "Rosso Mars Concours Red" },
        { value: "miami-blue", label: "Blu Cepheus / Miami Blue" },
        { value: "verde-mantis", label: "Verde Mantis Pearl" },
        { value: "pearl-white", label: "Bianco Isis Ceramic White" },
        { value: "midnight-sapphire", label: "Midnight Sapphire Metallic" },
        { value: "viola-parsifae", label: "Viola Parsifae Pearl" },
      ],
      defaultValue: "nardo-chalk",
      displayName: "Showroom Paint Preset",
    },
    paintColor: {
      type: "custom",
      control: EcmdInlinePaintColorSliderControl as any,
      displayName: "Paint Color (Hex Block & Live Sliders)",
    },
    chromeBorder: {
      type: "boolean",
      defaultValue: false,
      displayName: "Enable Optional Mirror Chrome Border",
    },
    bezelMode: {
      type: "choice",
      options: [
        { value: "flush-panel", label: "Borderless Sculpted Car Hood Panel" },
        { value: "chrome-bezel", label: "Tubular Mirror Chrome Border" },
        { value: "sculpted-cushion", label: "Sculpted Painted Cushion + Seam" },
      ],
      defaultValue: "flush-panel",
      displayName: "Edge / Bezel Architecture",
    },
    hoodCreaseIntensity: {
      type: "number",
      defaultValue: 28,
      min: 0,
      max: 100,
      displayName: "Hood Body Crease Line (0-100%)",
    },
    finishSettings: {
      type: "custom",
      control: EcmdAutoPaintFinishPopupControl as any,
      displayName: "Paint Flake & Ceramic Clear-Coat (Popup)",
    },
    bezelSettings: {
      type: "custom",
      control: EcmdAutoPaintBezelPopupControl as any,
      displayName: "Chrome Border & Hood Contours (Popup)",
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
// === ECMD_AUTOMOTIVE_PAINT_SURFACE_END ===`;

initSrc = initSrc.replace(
  /\/\/ === ECMD_AUTOMOTIVE_PAINT_SURFACE_START ===[\s\S]*?\/\/ === ECMD_AUTOMOTIVE_PAINT_SURFACE_END ===/,
  updatedAutoReg
);

fs.writeFileSync(initPath, initSrc, "utf8");
console.log("3. Registered Inline Paint Hex Block + Live Color Sliders & Chrome Border Toggle in src/plasmic-init.ts");

// ============================================================================
// 4. Expand unit tests in src/test/automotive-paint-surface.test.tsx
// ============================================================================
const testCode = `import { describe, expect, it } from "vitest";
import React from "react";
import { render, fireEvent } from "@testing-library/react";
import {
  EcmdAutomotivePaintSurface,
  hexToRgbTuple,
  renderAutomotiveSurfaceBuffer,
  sdRoundBoxWithGrad,
} from "../components/EcmdAutomotivePaintSurface";
import {
  EcmdInlinePaintColorSliderControl,
  hexToHsl,
  hslToHex,
} from "../components/EcmdAutomotivePaintPopupControls";

describe("EcmdAutomotivePaintSurface v2 Ceramic Chalk & Inline Color Sliders", () => {
  it("converts Hex <-> HSL accurately and updates via inline Hue/Saturation/Brightness sliders", () => {
    const nardo = hexToHsl("#9FA4A2");
    expect(nardo.s).toBeLessThan(10);
    expect(nardo.l).toBeGreaterThan(55);

    const redHex = hslToHex(0, 85, 48);
    expect(redHex).toMatch(/^#[0-9A-F]{6}$/);

    let emitted = "";
    const ctrl = render(
      <EcmdInlinePaintColorSliderControl
        value="#9FA4A2"
        updateValue={(v: string) => {
          emitted = v;
        }}
      />
    );
    const hueSlider = ctrl.getByLabelText("Paint Hue Slider");
    fireEvent.change(hueSlider, { target: { value: "205" } });
    expect(emitted).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("preserves rich chalk/pigment luminance across the body while carving clear-coat Fresnel & hood crease", () => {
    const w = 64;
    const h = 64;
    const buf = new Uint8ClampedArray(w * h * 4);
    const chalk = hexToRgbTuple("#9FA4A2");
    renderAutomotiveSurfaceBuffer(buf, w, h, {
      width: 240,
      height: 240,
      radiusPx: 28,
      baseRgb: chalk,
      flopRgb: hexToRgbTuple("#CFD5D3"),
      flopStrength: 24,
      pigmentRichness: 90,
      clearcoatGloss: 96,
      clearcoatDepth: 48,
      flakeIntensity: 0,
      flakeScale: 1.2,
      fresnelRim: 78,
      bezelMode: "flush-panel",
      bezelWidth: 0,
      innerGrooveWidth: 0,
      panelDomeCurvature: 44,
      hoodCreaseIntensity: 32,
      hoodCreasePosition: 64,
      chromeRgb: hexToRgbTuple("#F8FAFC"),
      chromeContrast: 88,
      chromeGlintIntensity: 82,
      chromeGlintSize: 28,
      lightAngleDeg: 132,
      horizonPositionPct: 68,
      horizonCurvePct: 22,
      softboxIntensity: 64,
      softboxSharpness: 72,
      edgeWarpStrength: 82,
      pointerX: 0,
      pointerY: 0,
    });

    // Center of Nardo Chalk hood should stay bright chalk grey (>130 RGB), not dark black!
    const midIdx = (28 * w + 32) * 4;
    expect(buf[midIdx]).toBeGreaterThan(130);
    expect(buf[midIdx + 3]).toBe(255);
    expect(sdRoundBoxWithGrad(0, 0, 100, 100, 20).dist).toBeLessThan(0);
  });

  it("supports optional chromeBorder toggle and custom paintColor prop", () => {
    const { container } = render(
      <EcmdAutomotivePaintSurface paintColor="#0E87CC" chromeBorder={true}>
        <div>Miami Blue + Chrome</div>
      </EcmdAutomotivePaintSurface>
    );
    const root = container.querySelector(".ecmd-automotive-paint-surface") as HTMLElement;
    expect(root.getAttribute("data-ecmd-paint-hex")).toBe("#0E87CC");
    expect(root.getAttribute("data-ecmd-bezel-mode")).toBe("chrome-bezel");
  });
});
`;

fs.writeFileSync(path.join(srcDir, "test", "automotive-paint-surface.test.tsx"), testCode, "utf8");
console.log("4. Updated src/test/automotive-paint-surface.test.tsx");
