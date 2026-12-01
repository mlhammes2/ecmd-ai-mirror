import React, { useEffect, useState } from "react";
import {
  AUTO_PAINT_PRESETS,
  type AutoBezelMode,
  type AutoPaintPresetKey,
} from "./EcmdAutomotivePaintPopupControls";

export const AUTO_PAINT_PROFILE_ID = "automotive-paint-surface";
export const AUTO_PAINT_GROUPS_EVENT = "ecmd-auto-paint-groups-updated";

export interface AutoPaintPaletteSlice {
  preset?: AutoPaintPresetKey | undefined;
  paintColor?: string | undefined;
  flopColor?: string | undefined;
  flopStrength?: number | undefined;
  pigmentRichness?: number | undefined;
  clearcoatGloss?: number | undefined;
  clearcoatDepth?: number | undefined;
  fresnelRim?: number | undefined;
  flakeIntensity?: number | undefined;
  flakeScale?: number | undefined;
  transparentSurface?: boolean | undefined;
  chromeTint?: string | undefined;
  textColor?: string | undefined;
}

export interface AutoPaintGroupConfig extends AutoPaintPaletteSlice {
  enabled?: boolean | undefined;
  cl?: AutoPaintPaletteSlice | undefined;
  ms?: AutoPaintPaletteSlice | undefined;
  // Bezel / Chrome / Hood
  chromeBorder?: boolean | undefined;
  bezelMode?: AutoBezelMode | undefined;
  bezelWidth?: number | undefined;
  innerGrooveWidth?: number | undefined;
  panelDomeCurvature?: number | undefined;
  hoodCreaseIntensity?: number | undefined;
  hoodCreasePosition?: number | undefined;
  chromeContrast?: number | undefined;
  chromeGlintIntensity?: number | undefined;
  chromeGlintSize?: number | undefined;
  dropShadowDepth?: number | undefined;
  floorReflection?: boolean | undefined;
  // Lighting & WebGL2 Tubes
  lightAngle?: number | undefined;
  horizonPosition?: number | undefined;
  horizonCurve?: number | undefined;
  softboxIntensity?: number | undefined;
  softboxSharpness?: number | undefined;
  edgeWarpStrength?: number | undefined;
  interactiveTiltGlare?: boolean | undefined;
  interactiveStrength?: number | undefined;
  enableWebglTubes?: boolean | undefined;
  tubeCount?: number | undefined;
  tubeAngle?: number | undefined;
  tubeIntensity?: number | undefined;
  // Box & Typography
  borderRadius?: string | undefined;
  padding?: string | undefined;
  autoContrastText?: boolean | undefined;
  cascadeTextToChildren?: boolean | undefined;
  fontFamily?: string | undefined;
  fontSize?: string | undefined;
  fontWeight?: string | undefined;
  lineHeight?: string | undefined;
}

export interface ActiveAutoPaintThemeGroupEntry {
  id: number;
  selector: string;
  breakpointTarget?: "all" | "desktop" | "tablet" | "mobile" | undefined;
  config: AutoPaintGroupConfig;
}

interface AutoPaintStoreState {
  activePalette: "cl" | "ms";
  entries: ActiveAutoPaintThemeGroupEntry[];
}

const autoPaintStore: AutoPaintStoreState = {
  activePalette: "cl",
  entries: [],
};

export function publishActiveAutoPaintGroups(
  activePalette: "cl" | "ms",
  entries: ActiveAutoPaintThemeGroupEntry[],
  ownerDoc?: Document | null
): void {
  autoPaintStore.activePalette = activePalette;
  autoPaintStore.entries = Array.isArray(entries) ? entries : [];
  const detail = { activePalette, entries: autoPaintStore.entries };
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTO_PAINT_GROUPS_EVENT, { detail }));
  }
  const docWin = ownerDoc?.defaultView;
  if (docWin && docWin !== window) {
    try {
      docWin.dispatchEvent(new CustomEvent(AUTO_PAINT_GROUPS_EVENT, { detail }));
    } catch {}
  }
}

function matchesBreakpoint(bp?: "all" | "desktop" | "tablet" | "mobile"): boolean {
  if (!bp || bp === "all" || typeof window === "undefined") return true;
  const w = window.innerWidth || 1280;
  if (bp === "desktop") return w > 1024;
  if (bp === "tablet") return w >= 768 && w <= 1024;
  if (bp === "mobile") return w < 768;
  return true;
}

function resolveGroupForElement(
  el: HTMLElement | null,
  themeGroup?: string,
  customClass?: string
): AutoPaintGroupConfig | null {
  const { activePalette, entries } = autoPaintStore;
  if (!entries.length) return null;

  const classTokens = new Set(
    [themeGroup || "", customClass || ""]
      .join(" ")
      .split(/[\s,]+/)
      .map((s) => s.trim().replace(/^\.+/, "").toLowerCase())
      .filter(Boolean)
  );

  let matched: ActiveAutoPaintThemeGroupEntry | null = null;
  for (const entry of entries) {
    if (!entry?.config || entry.config.enabled === false) continue;
    if (!matchesBreakpoint(entry.breakpointTarget)) continue;

    const selTokens = [
      `.ecmd-group-${entry.id}`,
      ...(entry.selector || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => (s.startsWith(".") || s.startsWith("#") || s.startsWith("[") ? s : `.${s}`)),
    ];

    const domMatch =
      el &&
      selTokens.some((tok) => {
        try {
          return el.matches(tok);
        } catch {
          return false;
        }
      });

    const defaultSurfaceMatch = selTokens.includes(".ecmd-automotive-paint-surface");
    const classMatch = defaultSurfaceMatch || selTokens.some((tok) => {
      if (!tok.startsWith(".")) return false;
      return classTokens.has(tok.slice(1).toLowerCase());
    });

    if (domMatch || classMatch) {
      matched = entry;
    }
  }

  if (!matched) return null;
  const cfg = matched.config;
  const pal = (activePalette === "ms" ? cfg.ms : cfg.cl) || {};
  return {
    ...cfg,
    ...pal,
  };
}

export function useResolvedAutoPaintGroup(
  elRef: React.RefObject<HTMLElement | null>,
  themeGroup?: string,
  customClass?: string
): AutoPaintGroupConfig | null {
  const [, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    setTick((t) => t + 1); // post-mount
    if (typeof window !== "undefined") {
      window.addEventListener(AUTO_PAINT_GROUPS_EVENT, bump);
      window.addEventListener("resize", bump);
    }
    const docWin = elRef.current?.ownerDocument?.defaultView;
    if (docWin && docWin !== window) {
      docWin.addEventListener(AUTO_PAINT_GROUPS_EVENT, bump);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener(AUTO_PAINT_GROUPS_EVENT, bump);
        window.removeEventListener("resize", bump);
      }
      if (docWin && docWin !== window) {
        docWin.removeEventListener(AUTO_PAINT_GROUPS_EVENT, bump);
      }
    };
  }, [elRef]);

  return resolveGroupForElement(elRef.current, themeGroup, customClass);
}

// ---- Native-Looking Paint Selector Popup Button ----

const LOCAL_PAINT_SWATCHES = [
  "#9FA4A2", "#6B7275", "#CBD5E1", "#E5EAEB", "#262B31", "#0B0E13",
  "#0A5C4E", "#0D9488", "#58B927", "#0E87CC", "#1D4ED8", "#10285E",
  "#B8141E", "#EA580C", "#EAB308", "#D97706", "#581687", "#9333EA",
];

function localHexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = (hex || "").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return { h: 200, s: 10, l: 45 };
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
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function localHslToHex(hDeg: number, sPct: number, lPct: number): string {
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
  const toH = (x: number) => Math.round(Math.max(0, Math.min(255, x * 255))).toString(16).padStart(2, "0").toUpperCase();
  return `#${toH(r)}${toH(g)}${toH(b)}`;
}

function LocalPaintColorSlider({ value, fallback, onChange }: { value: string; fallback: string; onChange: (hex: string) => void }) {
  const activeHex = /^#[0-9a-fA-F]{6}$/.test(value.trim()) ? value.trim().toUpperCase() : fallback;
  const hsl = localHexToHsl(activeHex);
  const [hueKeep, setHueKeep] = useState(hsl.h);
  const effHue = hsl.s === 0 ? hueKeep : hsl.h;

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{ padding: 8, borderRadius: 8, border: "1px solid #0D9488", background: "#FFFFFF", display: "flex", flexDirection: "column", gap: 6 }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          type="color"
          value={activeHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          style={{ width: 32, height: 26, padding: 0, border: "1px solid #CBD5E1", borderRadius: 5, cursor: "pointer", flexShrink: 0 }}
        />
        <input
          type="text"
          value={value}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          style={{ flex: 1, minWidth: 0, padding: "4px 7px", fontSize: 11, fontFamily: "ui-monospace, monospace", borderRadius: 5, border: "1px solid #CBD5E1", outline: "none" }}
        />
      </div>
      <div style={{ display: "grid", gap: 2 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
          <span>Color Hue</span>
          <span>{effHue}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={effHue}
          onChange={(e) => {
            const nh = Number(e.target.value);
            setHueKeep(nh);
            onChange(localHslToHex(nh, hsl.s < 8 ? 65 : hsl.s, hsl.l < 8 || hsl.l > 94 ? 50 : hsl.l));
          }}
          style={{ width: "100%", height: 10, borderRadius: 999, background: "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)", cursor: "pointer", margin: 0 }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        <div style={{ display: "grid", gap: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
            <span>Chalk ↔ Rich</span>
            <span>{hsl.s}%</span>
          </div>
          <input type="range" min={0} max={100} value={hsl.s} onChange={(e) => onChange(localHslToHex(effHue, Number(e.target.value), hsl.l))} style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }} />
        </div>
        <div style={{ display: "grid", gap: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
            <span>Dark ↔ Light</span>
            <span>{hsl.l}%</span>
          </div>
          <input type="range" min={3} max={96} value={hsl.l} onChange={(e) => onChange(localHslToHex(effHue, hsl.s, Number(e.target.value)))} style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4 }}>
        {LOCAL_PAINT_SWATCHES.map((chip) => (
          <button
            key={chip}
            type="button"
            title={chip}
            onClick={() => onChange(chip)}
            style={{ height: 18, borderRadius: 4, border: activeHex === chip ? "2px solid #0D9488" : "1px solid #CBD5E1", background: chip, cursor: "pointer" }}
          />
        ))}
      </div>
    </div>
  );
}

function PaintColorPopupPicker({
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
  const [open, setOpen] = useState(false);
  const shown = (value && value.trim()) || fallback;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <span style={{ fontSize: 10.5, fontWeight: 600, color: "#334155" }}>{label}</span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "3px 7px",
            borderRadius: 6,
            border: open ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#0F172A",
            fontSize: 10.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <span
            style={{
              width: 18,
              height: 14,
              borderRadius: 4,
              border: "1px solid rgba(15,23,42,0.28)",
              background: `linear-gradient(155deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.05) 45%, rgba(0,0,0,0.22) 100%), ${shown}`,
              flexShrink: 0,
            }}
          />
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10 }}>{shown}</span>
          <span style={{ fontSize: 9.5, color: "#0F766E", fontWeight: 700 }}>{open ? "Done" : "Pick"}</span>
        </button>
      </div>
      {open && (
        <div
          style={{
            borderRadius: 8,
            boxShadow: "0 10px 24px rgba(15, 23, 42, 0.16)",
          }}
        >
          <LocalPaintColorSlider value={value ?? ""} fallback={fallback} onChange={onChange} />
        </div>
      )}
    </div>
  );
}

function CompactSlider({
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
    <div style={{ display: "grid", gap: 2 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
        <span>{label}</span>
        <span style={{ fontFamily: "ui-monospace, monospace", color: "#0F766E" }}>
          {value}
          {unit}
        </span>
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

const boxStyle: React.CSSProperties = {
  border: "1px solid #E2E8F0",
  borderRadius: 8,
  padding: "8px 9px",
  background: "#F8FAFC",
  display: "flex",
  flexDirection: "column",
  gap: 7,
};

const secTitle: React.CSSProperties = {
  fontSize: 9.5,
  fontWeight: 800,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "#0F766E",
};

const inpStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "4px 7px",
  fontSize: 11,
  borderRadius: 6,
  border: "1px solid #CBD5E1",
  background: "#FFFFFF",
  color: "#0F172A",
  outline: "none",
};

export function EcmdAutomotivePaintThemeGroupSection({
  config,
  isMs,
  currentSelector,
  onQuickTargetAllSurfaces,
  onChangeConfig,
}: {
  config?: AutoPaintGroupConfig | undefined;
  isMs: boolean;
  currentSelector?: string | undefined;
  onQuickTargetAllSurfaces?: (() => void) | undefined;
  onChangeConfig: (next: AutoPaintGroupConfig) => void;
}) {
  const [tab, setTab] = useState<"paint" | "bezel" | "lighting" | "text">("paint");
  const cfg: AutoPaintGroupConfig = config || { enabled: true };
  const themeKey: "cl" | "ms" = isMs ? "ms" : "cl";
  const pal: AutoPaintPaletteSlice = cfg[themeKey] || {};

  const patchShared = (patch: Partial<AutoPaintGroupConfig>) => {
    onChangeConfig({ ...cfg, enabled: true, ...patch });
  };

  const patchPalette = (patch: Partial<AutoPaintPaletteSlice>) => {
    onChangeConfig({
      ...cfg,
      enabled: true,
      [themeKey]: { ...pal, ...patch },
    });
  };

  const activePresetKey: AutoPaintPresetKey =
    (pal.preset && AUTO_PAINT_PRESETS[pal.preset] ? pal.preset : undefined) ??
    (cfg.preset && AUTO_PAINT_PRESETS[cfg.preset] ? cfg.preset : undefined) ??
    "obsidian-black";
  const preset = AUTO_PAINT_PRESETS[activePresetKey];
  const bezelMode: AutoBezelMode = cfg.bezelMode ?? (cfg.chromeBorder ? "chrome-bezel" : "flush-panel");

  return (
    <div
      data-ecmd-auto-paint-group-section="true"
      style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 4 }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <span style={{ fontSize: 10.5, fontWeight: 800, color: "#0F766E" }}>
          Automotive Paint Surface ({isMs ? "Dark Theme" : "Light Theme"})
        </span>
        {onQuickTargetAllSurfaces && !(currentSelector || "").includes(".ecmd-automotive-paint-surface") && (
          <button
            type="button"
            onClick={onQuickTargetAllSurfaces}
            style={{
              padding: "2px 6px",
              fontSize: 9.5,
              fontWeight: 700,
              borderRadius: 5,
              border: "1px solid #0D9488",
              background: "rgba(13,148,136,0.10)",
              color: "#0F766E",
              cursor: "pointer",
            }}
          >
            + Target All Paint Surfaces
          </button>
        )}
      </div>

      {/* 4 Compact Sub-Tabs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 3, padding: 2, borderRadius: 7, background: "#E2E8F0" }}>
        {(
          [
            { id: "paint", label: "Paint" },
            { id: "bezel", label: "Chrome" },
            { id: "lighting", label: "Light" },
            { id: "text", label: "Text/Box" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={{
              padding: "4px 4px",
              fontSize: 10,
              fontWeight: 700,
              borderRadius: 5,
              border: "none",
              background: tab === t.id ? "#FFFFFF" : "transparent",
              color: tab === t.id ? "#0F766E" : "#475569",
              cursor: "pointer",
              boxShadow: tab === t.id ? "0 1px 2px rgba(15,23,42,0.10)" : "none",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "paint" && (
        <div style={boxStyle}>
          <span style={secTitle}>Showroom Paint &amp; Clear-Coat ({isMs ? "Dark" : "Light"})</span>
          <select
            value={activePresetKey}
            onChange={(e) => {
              const k = e.target.value as AutoPaintPresetKey;
              const p = AUTO_PAINT_PRESETS[k];
              if (p) {
                patchPalette({
                  preset: k,
                  paintColor: p.paintColor,
                  flopColor: p.flopColor,
                  flopStrength: p.flopStrength,
                  flakeIntensity: p.flakeIntensity,
                  clearcoatGloss: p.clearcoatGloss,
                  clearcoatDepth: ((p as any).clearcoatDepth ?? 84),
                  fresnelRim: p.fresnelRim,
                });
              }
            }}
            style={inpStyle}
          >
            {(Object.keys(AUTO_PAINT_PRESETS) as AutoPaintPresetKey[]).map((k) => (
              <option key={k} value={k}>
                {AUTO_PAINT_PRESETS[k].label}
              </option>
            ))}
          </select>

          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(pal.transparentSurface ?? cfg.transparentSurface)}
              onChange={(e) => patchPalette({ transparentSurface: e.target.checked })}
              style={{ accentColor: "#0D9488" }}
            />
            Transparent Surface (Hide Paint Renderer)
          </label>

          <PaintColorPopupPicker
            label="Basecoat Paint Color"
            value={pal.paintColor ?? cfg.paintColor}
            fallback={preset.paintColor}
            onChange={(hex) => patchPalette({ paintColor: hex })}
          />
          <PaintColorPopupPicker
            label="Grazing Flop / Highlight Tint"
            value={pal.flopColor ?? cfg.flopColor}
            fallback={preset.flopColor}
            onChange={(hex) => patchPalette({ flopColor: hex })}
          />

          <CompactSlider
            label="Pigment Body (Chalk ↔ Deep)"
            value={pal.pigmentRichness ?? cfg.pigmentRichness ?? 88}
            min={30}
            max={100}
            unit="%"
            onChange={(n) => patchPalette({ pigmentRichness: n })}
          />
          <CompactSlider
            label="Flop Color-Travel Shift"
            value={pal.flopStrength ?? cfg.flopStrength ?? preset.flopStrength}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchPalette({ flopStrength: n })}
          />
          <CompactSlider
            label="Clear-Coat Wet Gloss"
            value={pal.clearcoatGloss ?? cfg.clearcoatGloss ?? preset.clearcoatGloss}
            min={10}
            max={100}
            unit="%"
            onChange={(n) => patchPalette({ clearcoatGloss: n })}
          />
          <CompactSlider
            label="Horizon Reflection Depth"
            value={pal.clearcoatDepth ?? cfg.clearcoatDepth ?? ((preset as any).clearcoatDepth ?? 84)}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchPalette({ clearcoatDepth: n })}
          />
          <CompactSlider
            label="Fresnel Curved-Edge Sheen"
            value={pal.fresnelRim ?? cfg.fresnelRim ?? preset.fresnelRim}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchPalette({ fresnelRim: n })}
          />
          <CompactSlider
            label="Metallic Sparkle Flake"
            value={pal.flakeIntensity ?? cfg.flakeIntensity ?? preset.flakeIntensity}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchPalette({ flakeIntensity: n })}
          />
          <CompactSlider
            label="Metallic Flake Scale"
            value={pal.flakeScale ?? cfg.flakeScale ?? 1.2}
            min={0.5}
            max={3}
            step={0.1}
            unit="×"
            onChange={(n) => patchPalette({ flakeScale: Number(n.toFixed(1)) })}
          />
        </div>
      )}

      {tab === "bezel" && (
        <div style={boxStyle}>
          <span style={secTitle}>Chrome Border &amp; Sculpted Hood Contours</span>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(cfg.chromeBorder || bezelMode === "chrome-bezel")}
              onChange={(e) =>
                patchShared({
                  chromeBorder: e.target.checked,
                  bezelMode: e.target.checked ? "chrome-bezel" : "flush-panel",
                })
              }
              style={{ accentColor: "#0D9488" }}
            />
            Enable Mirror Chrome Border
          </label>
          <select
            value={bezelMode}
            onChange={(e) => {
              const m = e.target.value as AutoBezelMode;
              patchShared({ bezelMode: m, chromeBorder: m === "chrome-bezel" });
            }}
            style={inpStyle}
          >
            <option value="flush-panel">Borderless Sculpted Car Hood Panel</option>
            <option value="chrome-bezel">Tubular Mirror Chrome Border</option>
            <option value="sculpted-cushion">Sculpted Painted Cushion + Seam</option>
          </select>

          {bezelMode !== "flush-panel" && (
            <>
              <CompactSlider
                label="Bezel / Chrome Width"
                value={cfg.bezelWidth ?? (bezelMode === "chrome-bezel" ? 14 : 24)}
                min={2}
                max={72}
                unit="px"
                onChange={(n) => patchShared({ bezelWidth: n })}
              />
              <CompactSlider
                label="Inner Gasket / Seam Width"
                value={cfg.innerGrooveWidth ?? 2.5}
                min={0}
                max={12}
                step={0.5}
                unit="px"
                onChange={(n) => patchShared({ innerGrooveWidth: n })}
              />
            </>
          )}

          <CompactSlider
            label="3D Fender Edge Curvature"
            value={cfg.panelDomeCurvature ?? 44}
            min={6}
            max={140}
            unit="px"
            onChange={(n) => patchShared({ panelDomeCurvature: n })}
          />
          <CompactSlider
            label="Hood Body Crease Line"
            value={cfg.hoodCreaseIntensity ?? 28}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchShared({ hoodCreaseIntensity: n })}
          />
          <CompactSlider
            label="Hood Crease Position"
            value={cfg.hoodCreasePosition ?? 64}
            min={15}
            max={88}
            unit="%"
            onChange={(n) => patchShared({ hoodCreasePosition: n })}
          />

          {bezelMode === "chrome-bezel" && (
            <>
              <PaintColorPopupPicker
                label="Chrome Metal Tint"
                value={pal.chromeTint ?? cfg.chromeTint}
                fallback="#F8FAFC"
                onChange={(hex) => patchPalette({ chromeTint: hex })}
              />
              <CompactSlider
                label="Chrome Band Contrast"
                value={cfg.chromeContrast ?? 88}
                min={20}
                max={100}
                unit="%"
                onChange={(n) => patchShared({ chromeContrast: n })}
              />
              <CompactSlider
                label="Rail Star-Glint Intensity"
                value={cfg.chromeGlintIntensity ?? 82}
                min={0}
                max={100}
                unit="%"
                onChange={(n) => patchShared({ chromeGlintIntensity: n })}
              />
              <CompactSlider
                label="Star-Glint Spread"
                value={cfg.chromeGlintSize ?? 28}
                min={8}
                max={80}
                unit="px"
                onChange={(n) => patchShared({ chromeGlintSize: n })}
              />
            </>
          )}

          <CompactSlider
            label="3D Elevation Shadow Depth"
            value={cfg.dropShadowDepth ?? 24}
            min={0}
            max={80}
            unit="px"
            onChange={(n) => patchShared({ dropShadowDepth: n })}
          />
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(cfg.floorReflection)}
              onChange={(e) => patchShared({ floorReflection: e.target.checked })}
              style={{ accentColor: "#0D9488" }}
            />
            Show Showroom Floor Reflection Glow
          </label>
        </div>
      )}

      {tab === "lighting" && (
        <div style={boxStyle}>
          <span style={secTitle}>Studio Softbox &amp; WebGL2 Showroom Light-Tubes</span>
          <CompactSlider
            label="Light Source Angle"
            value={cfg.lightAngle ?? 132}
            min={0}
            max={360}
            unit="°"
            onChange={(n) => patchShared({ lightAngle: n })}
          />
          <CompactSlider
            label="Horizon Reflection Height"
            value={cfg.horizonPosition ?? 68}
            min={10}
            max={92}
            unit="%"
            onChange={(n) => patchShared({ horizonPosition: n })}
          />
          <CompactSlider
            label="Horizon Curvature (Hood Bow)"
            value={cfg.horizonCurve ?? 22}
            min={-50}
            max={50}
            unit="%"
            onChange={(n) => patchShared({ horizonCurve: n })}
          />
          <CompactSlider
            label="Overhead Softbox Brightness"
            value={cfg.softboxIntensity ?? 64}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchShared({ softboxIntensity: n })}
          />
          <CompactSlider
            label="Reflection Crispness"
            value={cfg.softboxSharpness ?? 72}
            min={10}
            max={100}
            unit="%"
            onChange={(n) => patchShared({ softboxSharpness: n })}
          />
          <CompactSlider
            label="Edge Normal Refraction Wrap"
            value={cfg.edgeWarpStrength ?? 82}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchShared({ edgeWarpStrength: n })}
          />
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={cfg.interactiveTiltGlare !== false}
              onChange={(e) => patchShared({ interactiveTiltGlare: e.target.checked })}
              style={{ accentColor: "#0D9488" }}
            />
            Interactive Cursor Glare Motion
          </label>
          <CompactSlider
            label="Cursor Motion Sensitivity"
            value={cfg.interactiveStrength ?? 55}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => patchShared({ interactiveStrength: n })}
          />
          <div style={{ borderTop: "1px dashed #CBD5E1", paddingTop: 6, display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={cfg.enableWebglTubes !== false}
                onChange={(e) => patchShared({ enableWebglTubes: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              WebGL2 60fps Showroom Light-Tubes
            </label>
            <CompactSlider
              label="Showroom Tube Count"
              value={cfg.tubeCount ?? 3}
              min={1}
              max={8}
              onChange={(n) => patchShared({ tubeCount: n })}
            />
            <CompactSlider
              label="Showroom Tube Angle"
              value={cfg.tubeAngle ?? 125}
              min={0}
              max={360}
              unit="°"
              onChange={(n) => patchShared({ tubeAngle: n })}
            />
            <CompactSlider
              label="Showroom Tube Intensity"
              value={cfg.tubeIntensity ?? 75}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => patchShared({ tubeIntensity: n })}
            />
          </div>
        </div>
      )}

      {tab === "text" && (
        <div style={boxStyle}>
          <span style={secTitle}>Container Box &amp; Text Cascade</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Corner Radius
              <input
                type="text"
                value={cfg.borderRadius ?? ""}
                placeholder="28px"
                onChange={(e) => patchShared({ borderRadius: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
            <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Padding
              <input
                type="text"
                value={cfg.padding ?? ""}
                placeholder="28px"
                onChange={(e) => patchShared({ padding: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
          </div>

          <PaintColorPopupPicker
            label="Text Color Override"
            value={pal.textColor ?? cfg.textColor}
            fallback={isMs ? "#F8FAFC" : "#0F172A"}
            onChange={(hex) => patchPalette({ textColor: hex })}
          />

          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={cfg.autoContrastText !== false}
              onChange={(e) => patchShared({ autoContrastText: e.target.checked })}
              style={{ accentColor: "#0D9488" }}
            />
            Auto Contrast Text
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={cfg.cascadeTextToChildren !== false}
              onChange={(e) => patchShared({ cascadeTextToChildren: e.target.checked })}
              style={{ accentColor: "#0D9488" }}
            />
            Cascade Text Attributes to Children
          </label>

          <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
            Cascade Font Family
            <input
              type="text"
              value={cfg.fontFamily ?? ""}
              placeholder='e.g. "DM Sans", sans-serif'
              onChange={(e) => patchShared({ fontFamily: e.target.value })}
              onKeyDown={(e) => e.stopPropagation()}
              style={inpStyle}
            />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
            <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
              Font Size
              <input
                type="text"
                value={cfg.fontSize ?? ""}
                placeholder="16px"
                onChange={(e) => patchShared({ fontSize: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
            <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
              Weight
              <input
                type="text"
                value={cfg.fontWeight ?? ""}
                placeholder="600"
                onChange={(e) => patchShared({ fontWeight: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
            <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
              Line Ht
              <input
                type="text"
                value={cfg.lineHeight ?? ""}
                placeholder="1.4"
                onChange={(e) => patchShared({ lineHeight: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
