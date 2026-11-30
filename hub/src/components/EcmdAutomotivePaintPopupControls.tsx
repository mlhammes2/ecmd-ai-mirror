import React, { useEffect, useRef, useState } from "react";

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
        top: `${box.top}px`,
        left: `${box.left}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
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
