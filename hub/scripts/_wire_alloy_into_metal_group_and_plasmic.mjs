import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade src/components/EcmdMetalButtonThemeGroupSection.tsx with 100% of
//    the Alloy Workbench attributes + Light/Dark palette support + Stage Preview
// ============================================================================
const groupSectionCode = `import React, { useState } from "react";
import {
  BUTTON_FINISH_PRESETS,
  type ButtonClickSelectionMode,
  type MetalButtonContentMode,
  type MetalButtonFinishPreset,
  type MetalButtonGrainStyle,
  type MetalButtonHoverDirection,
  type MetalButtonMountingMode,
  type MetalButtonSelectDirection,
} from "./EcmdMetalButtonPopupControls";

export const METAL_BUTTON_PROFILE_ID = "metal-button";
export const METAL_THEME_SYNC_EVENT = "ecmd-metal-theme-groups-sync";

export interface MetalButtonPaletteSlice {
  finish?: MetalButtonFinishPreset | undefined;
  tint?: string | undefined;
  highlight?: number | undefined;
  angle?: number | undefined;
  grain?: number | undefined;
  bevel?: number | undefined;
  matchSides?: boolean | undefined;
  labelColor?: string | undefined;
  contrast?: number | undefined;
  selectedColor?: string | undefined;
  idleColor?: string | undefined;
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
  glowShadowColor?: string | undefined;
  glowColor?: string | undefined;
  glowIntensity?: number | undefined;
  glowSize?: number | undefined;
  shadowColor?: string | undefined;
}

export interface MetalButtonGroupConfig {
  enabled?: boolean | undefined;
  grainStyle?: MetalButtonGrainStyle | undefined;
  mounting?: MetalButtonMountingMode | undefined;
  matchSides?: boolean | undefined;
  matchingStage?: boolean | undefined;
  lockPositionWhenSelected?: boolean | undefined;
  clickBehavior?: ButtonClickSelectionMode | undefined;
  defaultPressed?: boolean | undefined;
  pressed?: boolean | undefined;
  hoverDirection?: MetalButtonHoverDirection | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  selectDirection?: MetalButtonSelectDirection | undefined;
  selectDistance?: number | undefined;
  selectSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;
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
  labelGlow?: number | undefined;
  width?: string | undefined;
  height?: string | undefined;
  radius?: number | undefined;
  depth?: number | undefined;
  font?: string | undefined;
  fontSize?: number | undefined;
  fontWeight?: string | undefined;
  lineHeight?: string | number | undefined;
  shadowX?: number | undefined;
  shadowY?: number | undefined;
  shadowBlur?: number | undefined;
  shadowSpread?: number | undefined;
  cl?: MetalButtonPaletteSlice | undefined;
  ms?: MetalButtonPaletteSlice | undefined;
}

export interface ActiveMetalThemeGroupEntry {
  id: number;
  selector: string;
  breakpointTarget?: "all" | "desktop" | "tablet" | "mobile" | undefined;
  config: MetalButtonGroupConfig;
}

export interface ActiveMetalThemeRegistry {
  activeTheme: "cl" | "ms";
  groups: ActiveMetalThemeGroupEntry[];
}

declare global {
  interface Window {
    __ECMD_METAL_BUTTON_GROUPS__?: ActiveMetalThemeRegistry;
  }
}

export function publishActiveMetalButtonGroups(
  activeTheme: "cl" | "ms",
  groups: ActiveMetalThemeGroupEntry[],
  targetDoc?: Document | null
): void {
  if (typeof window === "undefined") return;
  const payload: ActiveMetalThemeRegistry = { activeTheme, groups };
  window.__ECMD_METAL_BUTTON_GROUPS__ = payload;
  try {
    const docWin = targetDoc?.defaultView;
    if (docWin && docWin !== window) {
      (docWin as Window).__ECMD_METAL_BUTTON_GROUPS__ = payload;
      docWin.dispatchEvent(new CustomEvent(METAL_THEME_SYNC_EVENT, { detail: payload }));
    }
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(METAL_THEME_SYNC_EVENT, { detail: payload }));
  } catch {}
}

function normalizeMetalSelectorList(groupId: number, rawSel?: string): string {
  const parts = (rawSel || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.startsWith(".") || s.startsWith("#") || s.startsWith("[") ? s : "." + s));
  return Array.from(new Set([".ecmd-group-" + groupId, ".gm-group-" + groupId, ...parts])).join(", ");
}

function matchesBreakpoint(bp: "all" | "desktop" | "tablet" | "mobile" | undefined, win: Window): boolean {
  if (!bp || bp === "all") return true;
  const w = win.innerWidth || 1440;
  if (bp === "desktop") return w >= 1025;
  if (bp === "tablet") return w >= 768 && w <= 1024;
  if (bp === "mobile") return w <= 767;
  return true;
}

export interface ResolvedMetalGroupProps {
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
  mounting?: MetalButtonMountingMode | undefined;
  matchSides?: boolean | undefined;
  hoverDirection?: MetalButtonHoverDirection | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  selectDirection?: MetalButtonSelectDirection | undefined;
  selectDistance?: number | undefined;
  selectSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;
  lockPositionWhenSelected?: boolean | undefined;
  grainStyle?: MetalButtonGrainStyle | undefined;
  clickBehavior?: ButtonClickSelectionMode | undefined;
  defaultPressed?: boolean | undefined;
  pressed?: boolean | undefined;
  width?: string | undefined;
  height?: string | undefined;
  radius?: number | undefined;
  depth?: number | undefined;
  font?: string | undefined;
  fontSize?: number | undefined;
  fontWeight?: string | undefined;
  lineHeight?: string | number | undefined;
  shadowX?: number | undefined;
  shadowY?: number | undefined;
  shadowBlur?: number | undefined;
  shadowSpread?: number | undefined;
  finish?: MetalButtonFinishPreset | undefined;
  tint?: string | undefined;
  highlight?: number | undefined;
  angle?: number | undefined;
  grain?: number | undefined;
  bevel?: number | undefined;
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
  glowShadowColor?: string | undefined;
  glowColor?: string | undefined;
  glowIntensity?: number | undefined;
  glowSize?: number | undefined;
  shadowColor?: string | undefined;
}

export function resolveMatchedMetalGroupForElement(
  rootEl: HTMLElement | null
): ResolvedMetalGroupProps | null {
  if (!rootEl || typeof window === "undefined") return null;
  const docWin = rootEl.ownerDocument?.defaultView || window;
  const reg = (docWin as Window).__ECMD_METAL_BUTTON_GROUPS__ || window.__ECMD_METAL_BUTTON_GROUPS__;
  if (!reg || !Array.isArray(reg.groups) || reg.groups.length === 0) return null;

  let merged: ResolvedMetalGroupProps | null = null;
  const btnChild = rootEl.querySelector("button.steel-button") as HTMLElement | null;

  for (const entry of reg.groups) {
    if (!entry || entry.config?.enabled === false) continue;
    if (!matchesBreakpoint(entry.breakpointTarget, docWin)) continue;
    const selList = normalizeMetalSelectorList(entry.id, entry.selector);
    let matched = false;
    try {
      matched =
        rootEl.matches(selList) ||
        Boolean(btnChild && btnChild.matches(selList)) ||
        Boolean(rootEl.closest(selList));
    } catch {
      matched = false;
    }
    if (!matched) continue;

    const cfg = entry.config;
    const pal: MetalButtonPaletteSlice =
      (reg.activeTheme === "ms" ? cfg.ms : cfg.cl) || cfg.cl || cfg.ms || {};
    const fallbackPal: MetalButtonPaletteSlice =
      (reg.activeTheme === "ms" ? cfg.cl : cfg.ms) || {};

    const pickPal = <K extends keyof MetalButtonPaletteSlice>(k: K): MetalButtonPaletteSlice[K] =>
      pal[k] !== undefined ? pal[k] : fallbackPal[k];

    const resolvedMatchSides = pickPal("matchSides") !== undefined ? pickPal("matchSides") : cfg.matchSides;
    const resolvedContrast = pickPal("contrast") !== undefined ? pickPal("contrast") : cfg.contrast;

    merged = {
      ...(merged || {}),
      ...(cfg.grainStyle !== undefined ? { grainStyle: cfg.grainStyle } : {}),
      ...(cfg.mounting !== undefined ? { mounting: cfg.mounting } : {}),
      ...(resolvedMatchSides !== undefined ? { matchSides: resolvedMatchSides } : {}),
      ...(cfg.lockPositionWhenSelected !== undefined ? { lockPositionWhenSelected: cfg.lockPositionWhenSelected } : {}),
      ...(cfg.clickBehavior !== undefined ? { clickBehavior: cfg.clickBehavior } : {}),
      ...(cfg.defaultPressed !== undefined ? { defaultPressed: cfg.defaultPressed } : {}),
      ...(cfg.pressed !== undefined ? { pressed: cfg.pressed } : {}),
      ...(cfg.hoverDirection !== undefined ? { hoverDirection: cfg.hoverDirection } : {}),
      ...(cfg.hoverDistance !== undefined ? { hoverDistance: cfg.hoverDistance } : {}),
      ...(cfg.hoverSpeed !== undefined ? { hoverSpeed: cfg.hoverSpeed } : {}),
      ...(cfg.selectDirection !== undefined ? { selectDirection: cfg.selectDirection } : {}),
      ...(cfg.selectDistance !== undefined ? { selectDistance: cfg.selectDistance } : {}),
      ...(cfg.selectSpeed !== undefined ? { selectSpeed: cfg.selectSpeed } : {}),
      ...(cfg.edgeGlow !== undefined ? { edgeGlow: cfg.edgeGlow } : {}),
      ...(cfg.contentMode !== undefined ? { contentMode: cfg.contentMode } : {}),
      ...(cfg.icon !== undefined ? { icon: cfg.icon } : {}),
      ...(cfg.iconSvg !== undefined ? { iconSvg: cfg.iconSvg } : {}),
      ...(cfg.iconSize !== undefined ? { iconSize: cfg.iconSize } : {}),
      ...(cfg.iconGap !== undefined ? { iconGap: cfg.iconGap } : {}),
      ...(cfg.iconPosition !== undefined ? { iconPosition: cfg.iconPosition } : {}),
      ...(cfg.engraveDepth !== undefined ? { engraveDepth: cfg.engraveDepth } : {}),
      ...(resolvedContrast !== undefined ? { contrast: resolvedContrast } : {}),
      ...(cfg.selectedGlow !== undefined ? { selectedGlow: cfg.selectedGlow } : {}),
      ...(cfg.deselectedGlow !== undefined ? { deselectedGlow: cfg.deselectedGlow } : {}),
      ...(cfg.hoverGlow !== undefined ? { hoverGlow: cfg.hoverGlow } : {}),
      ...(cfg.labelGlow !== undefined ? { labelGlow: cfg.labelGlow } : {}),
      ...(cfg.width !== undefined && cfg.width.trim() ? { width: cfg.width } : {}),
      ...(cfg.height !== undefined && cfg.height.trim() ? { height: cfg.height } : {}),
      ...(cfg.radius !== undefined ? { radius: cfg.radius } : {}),
      ...(cfg.depth !== undefined ? { depth: cfg.depth } : {}),
      ...(cfg.font !== undefined && cfg.font.trim() ? { font: cfg.font } : {}),
      ...(cfg.fontSize !== undefined ? { fontSize: cfg.fontSize } : {}),
      ...(cfg.fontWeight !== undefined && String(cfg.fontWeight).trim() ? { fontWeight: cfg.fontWeight } : {}),
      ...(cfg.lineHeight !== undefined && String(cfg.lineHeight).trim() ? { lineHeight: cfg.lineHeight } : {}),
      ...(cfg.shadowX !== undefined ? { shadowX: cfg.shadowX } : {}),
      ...(cfg.shadowY !== undefined ? { shadowY: cfg.shadowY } : {}),
      ...(cfg.shadowBlur !== undefined ? { shadowBlur: cfg.shadowBlur } : {}),
      ...(cfg.shadowSpread !== undefined ? { shadowSpread: cfg.shadowSpread } : {}),
      ...(pickPal("finish") !== undefined ? { finish: pickPal("finish") } : {}),
      ...(pickPal("tint") !== undefined ? { tint: pickPal("tint") } : {}),
      ...(pickPal("highlight") !== undefined ? { highlight: pickPal("highlight") } : {}),
      ...(pickPal("angle") !== undefined ? { angle: pickPal("angle") } : {}),
      ...(pickPal("grain") !== undefined ? { grain: pickPal("grain") } : {}),
      ...(pickPal("bevel") !== undefined ? { bevel: pickPal("bevel") } : {}),
      ...(pickPal("labelColor") !== undefined ? { labelColor: pickPal("labelColor") } : {}),
      ...(pickPal("selectedColor") !== undefined ? { selectedColor: pickPal("selectedColor") } : {}),
      ...(pickPal("idleColor") !== undefined ? { idleColor: pickPal("idleColor") } : {}),
      ...(pickPal("textInnerShadowOpacity") !== undefined ? { textInnerShadowOpacity: pickPal("textInnerShadowOpacity") } : {}),
      ...(pickPal("textInnerShadowColor") !== undefined ? { textInnerShadowColor: pickPal("textInnerShadowColor") } : {}),
      ...(pickPal("textInnerShadowX") !== undefined ? { textInnerShadowX: pickPal("textInnerShadowX") } : {}),
      ...(pickPal("textInnerShadowY") !== undefined ? { textInnerShadowY: pickPal("textInnerShadowY") } : {}),
      ...(pickPal("textInnerShadowBlur") !== undefined ? { textInnerShadowBlur: pickPal("textInnerShadowBlur") } : {}),
      ...(pickPal("textOuterShadowOpacity") !== undefined ? { textOuterShadowOpacity: pickPal("textOuterShadowOpacity") } : {}),
      ...(pickPal("textOuterShadowColor") !== undefined ? { textOuterShadowColor: pickPal("textOuterShadowColor") } : {}),
      ...(pickPal("textOuterShadowX") !== undefined ? { textOuterShadowX: pickPal("textOuterShadowX") } : {}),
      ...(pickPal("textOuterShadowY") !== undefined ? { textOuterShadowY: pickPal("textOuterShadowY") } : {}),
      ...(pickPal("textOuterShadowBlur") !== undefined ? { textOuterShadowBlur: pickPal("textOuterShadowBlur") } : {}),
      ...(pickPal("glowShadowColor") !== undefined ? { glowShadowColor: pickPal("glowShadowColor") } : {}),
      ...(pickPal("glowColor") !== undefined ? { glowColor: pickPal("glowColor") } : {}),
      ...(pickPal("glowIntensity") !== undefined ? { glowIntensity: pickPal("glowIntensity") } : {}),
      ...(pickPal("glowSize") !== undefined ? { glowSize: pickPal("glowSize") } : {}),
      ...(pickPal("shadowColor") !== undefined ? { shadowColor: pickPal("shadowColor") } : {}),
    };
  }
  return merged;
}

const HEX_SWATCH_GRID = [
  "#101613", "#202625", "#39393C", "#414A50", "#64748B", "#A8ADB2", "#D2D5D2", "#FFFFFF",
  "#54E9EA", "#D7F4FF", "#22D3EE", "#14B8A6", "#0D9488", "#10B981", "#84CC16", "#A3AD87",
  "#38BDF8", "#6366F1", "#A855F7", "#EC4899", "#F43F5E", "#F97316", "#F59E0B", "#000000",
];

const FONT_OPTIONS = [
  { label: "Inherit Button / Plasmic Default", value: "inherit" },
  { label: "No Group Override", value: "" },
  { label: "DM Sans", value: '"DM Sans", sans-serif' },
  { label: "Inter", value: '"Inter", sans-serif' },
  { label: "Manrope", value: '"Manrope", sans-serif' },
  { label: "IBM Plex Mono", value: '"IBM Plex Mono", monospace' },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "System UI", value: "system-ui, sans-serif" },
];

const BUILTIN_ICON_OPTIONS = ["Plus", "Check", "Arrow", "Power", "Star", "Sparkles", "Car", "Custom"];

const cardBox: React.CSSProperties = {
  border: "1px solid #E2E8F0",
  borderRadius: "8px",
  padding: "8px 10px",
  background: "#F8FAFC",
  display: "flex",
  flexDirection: "column",
  gap: "7px",
};

const secTitle: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "#0F766E",
};

const inpStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "4px 7px",
  fontSize: "11px",
  borderRadius: "6px",
  border: "1px solid #CBD5E1",
  background: "#FFFFFF",
  color: "#0F172A",
  outline: "none",
};

function MiniHexField({
  label,
  value,
  fallback,
  allowAuto = false,
  onChange,
}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  allowAuto?: boolean | undefined;
  onChange: (hex: string) => void;
}) {
  const [openSwatches, setOpenSwatches] = useState(false);
  const shown = value && value.trim() ? value.trim() : fallback;
  const pickerVal = /^#[0-9a-fA-F]{6}$/.test(shown) ? shown : fallback;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
        <span style={{ fontSize: 10.5, fontWeight: 600, color: "#334155" }}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {allowAuto && value && (
            <button
              type="button"
              onClick={() => onChange("")}
              style={{
                border: "1px solid #CBD5E1",
                background: "#FFFFFF",
                color: "#64748B",
                borderRadius: 4,
                padding: "1px 5px",
                fontSize: 9,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Auto
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpenSwatches((v) => !v)}
            style={{
              border: "1px solid #CBD5E1",
              background: openSwatches ? "rgba(13,148,136,0.14)" : "#FFFFFF",
              color: "#0F766E",
              borderRadius: 4,
              padding: "1px 6px",
              fontSize: 9,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {openSwatches ? "Hide Hex" : "Hex Grid"}
          </button>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <input
          type="color"
          value={pickerVal}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          style={{ width: 28, height: 24, padding: 0, border: "1px solid #CBD5E1", borderRadius: 5, cursor: "pointer", flexShrink: 0 }}
        />
        <input
          type="text"
          value={value ?? ""}
          placeholder={allowAuto ? \`Auto (\${fallback})\` : fallback}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          style={{ ...inpStyle, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
        />
      </div>
      {openSwatches && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 3, paddingTop: 2 }}>
          {HEX_SWATCH_GRID.map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              onClick={() => onChange(hex)}
              style={{
                height: 17,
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

function MiniSlider({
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
    <div style={{ display: "grid", gap: 2 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <span style={{ fontSize: 10.5, fontWeight: 600, color: "#334155" }}>{label}</span>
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
            onKeyDown={(e) => e.stopPropagation()}
            style={{
              width: 54,
              padding: "2px 4px",
              fontSize: 10.5,
              fontFamily: "ui-monospace, monospace",
              borderRadius: 5,
              border: "1px solid #CBD5E1",
              background: "#FFFFFF",
              color: "#0F172A",
              textAlign: "right",
            }}
          />
          {unit && <span style={{ fontSize: 10, color: "#64748B", minWidth: 11 }}>{unit}</span>}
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

export function EcmdMetalButtonThemeGroupSection({
  config,
  isMs,
  currentSelector,
  onQuickTargetAllButtons,
  onChangeConfig,
}: {
  config: MetalButtonGroupConfig | undefined;
  isMs: boolean;
  currentSelector?: string | undefined;
  onQuickTargetAllButtons?: (() => void) | undefined;
  onChangeConfig: (next: MetalButtonGroupConfig) => void;
}) {
  const [subTab, setSubTab] = useState<"finish" | "label" | "glow" | "depth">("finish");
  const [svgDraft, setSvgDraft] = useState("");
  const [svgNotice, setSvgNotice] = useState("");
  const cfg: MetalButtonGroupConfig = config || {};
  const themeKey: "cl" | "ms" = isMs ? "ms" : "cl";
  const pal: MetalButtonPaletteSlice = cfg[themeKey] || {};

  const activeFinish: MetalButtonFinishPreset =
    pal.finish === "Aluminum" || pal.finish === "Graphite" ? pal.finish : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];
  const activeMounting: MetalButtonMountingMode = cfg.mounting ?? "Raised / Extruded";
  const curContentMode: MetalButtonContentMode = cfg.contentMode ?? "Text only";

  const patchShared = (patch: Partial<MetalButtonGroupConfig>) => {
    onChangeConfig({ ...cfg, enabled: true, ...patch });
  };

  const patchPalette = (patch: Partial<MetalButtonPaletteSlice>) => {
    onChangeConfig({
      ...cfg,
      enabled: true,
      [themeKey]: {
        ...pal,
        ...patch,
      },
    });
  };

  const applyFinishPreset = (f: MetalButtonFinishPreset) => {
    const p = BUTTON_FINISH_PRESETS[f];
    patchPalette({
      finish: f,
      tint: p.tint,
      highlight: p.highlight,
      angle: p.angle,
      grain: p.grain,
      bevel: p.bevel,
    });
  };

  const copyPaletteToOtherTheme = () => {
    const otherKey: "cl" | "ms" = isMs ? "cl" : "ms";
    onChangeConfig({
      ...cfg,
      enabled: true,
      [otherKey]: { ...(cfg[otherKey] || {}), ...pal },
    });
  };

  const curLineHeight = cfg.lineHeight ?? 1.1;
  const numLineHeight = typeof curLineHeight === "number" ? curLineHeight : parseFloat(String(curLineHeight)) || 1.1;
  const targetsAllSteel = (currentSelector || "").includes(".ecmd-steel-button-root");
  const curTint = pal.tint ?? preset.tint;
  const curAngle = pal.angle ?? preset.angle;
  const curHi = (pal.highlight ?? preset.highlight) / 100;

  return (
    <div data-ecmd-metal-button-group-editor="true" style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 4 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 6,
          padding: "6px 8px",
          borderRadius: 7,
          background: "linear-gradient(135deg, rgba(13,148,136,0.12), rgba(15,23,42,0.06))",
          border: "1px solid rgba(13,148,136,0.35)",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, color: "#0F766E" }}>
            🔩 Alloy Metal Button Group ({isMs ? "Dark Theme" : "Light Theme"})
          </span>
          <span style={{ fontSize: 9.5, color: "#475569" }}>
            Controls Finish, Flush Mounting, SVG Icons, CNC Engraving, Motion &amp; Cavity Glow
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {onQuickTargetAllButtons && !targetsAllSteel && (
            <button
              type="button"
              onClick={onQuickTargetAllButtons}
              title="Add .ecmd-steel-button-root to CSS Selector so this group styles all Button: Brushed Steel components"
              style={{
                padding: "3px 7px",
                fontSize: 9.5,
                fontWeight: 700,
                borderRadius: 5,
                border: "1px solid #0D9488",
                background: "#FFFFFF",
                color: "#0F766E",
                cursor: "pointer",
              }}
            >
              Target All Metal Buttons
            </button>
          )}
          <button
            type="button"
            onClick={copyPaletteToOtherTheme}
            title={\`Copy current \${isMs ? "Dark" : "Light"} Metal Button colors/shadows to \${isMs ? "Light" : "Dark"} theme\`}
            style={{
              padding: "3px 7px",
              fontSize: 9.5,
              fontWeight: 700,
              borderRadius: 5,
              border: "1px solid #CBD5E1",
              background: "#FFFFFF",
              color: "#334155",
              cursor: "pointer",
            }}
          >
            Sync → {isMs ? "Light" : "Dark"}
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 3,
          padding: 3,
          borderRadius: 8,
          background: "#F1F5F9",
          border: "1px solid #E2E8F0",
        }}
      >
        {(
          [
            { id: "finish", label: "Finish/Mount" },
            { id: "label", label: "SVG/Engrave" },
            { id: "glow", label: "Motion/Glow" },
            { id: "depth", label: "3D/Shadow" },
          ] as const
        ).map((t) => {
          const act = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              style={{
                padding: "4px 4px",
                fontSize: 9.5,
                fontWeight: act ? 800 : 600,
                borderRadius: 6,
                border: act ? "1px solid #0D9488" : "1px solid transparent",
                background: act ? "#FFFFFF" : "transparent",
                color: act ? "#0F766E" : "#475569",
                cursor: "pointer",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === "finish" && (
        <>
          <div style={cardBox}>
            <span style={secTitle}>Surface Mounting &amp; Rim Sync</span>
            <label style={{ display: "grid", gap: 3, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Button Profile / Mounting Mode
              <select
                value={activeMounting}
                onChange={(e) => patchShared({ mounting: e.target.value as MetalButtonMountingMode })}
                style={inpStyle}
              >
                <option value="Raised / Extruded">Raised / Extruded (3D Rim &amp; Drop Shadow)</option>
                <option value="Flush with seam">Flush with Seam (0.25px Machined Seam, Flat)</option>
                <option value="Flush seamless">Flush Seamless (Blends Into Metal Panel)</option>
              </select>
            </label>
            {activeMounting === "Raised / Extruded" && (
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(pal.matchSides ?? cfg.matchSides)}
                  onChange={(e) => {
                    patchShared({ matchSides: e.target.checked });
                    patchPalette({ matchSides: e.target.checked });
                  }}
                  style={{ accentColor: "#0D9488" }}
                />
                Match 3D Rim &amp; Extrusion Sides to Metal Finish
              </label>
            )}
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.matchingStage)}
                onChange={(e) => patchShared({ matchingStage: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Show Matching Metal Stage Swatch Preview
            </label>
            {cfg.matchingStage && (
              <div
                style={{
                  padding: "10px",
                  borderRadius: 6,
                  border: "1px solid #CBD5E1",
                  background: \`linear-gradient(\${curAngle}deg, rgba(255,255,255,\${(0.45 * curHi).toFixed(2)}), transparent 55%, rgba(0,0,0,0.18)), \${curTint}\`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#1E293B",
                }}
              >
                <span>Matching {activeFinish} Stage ({(cfg.grainStyle ?? "radial") === "linear" ? "Linear grain" : "Circular grain"})</span>
                <span>{activeMounting}</span>
              </div>
            )}
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Grain Texture Engine</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
              {(["radial", "linear"] as const).map((gMode) => {
                const curMode = cfg.grainStyle ?? "radial";
                const isAct = curMode === gMode;
                return (
                  <button
                    key={gMode}
                    type="button"
                    onClick={() => patchShared({ grainStyle: gMode })}
                    style={{
                      padding: "5px 7px",
                      borderRadius: 6,
                      border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                      background: isAct ? "rgba(13,148,136,0.14)" : "#FFFFFF",
                      color: isAct ? "#0F766E" : "#334155",
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {gMode === "radial" ? "Circular / Radial Grain" : "Linear Brushed Sheet"}
                  </button>
                );
              })}
            </div>

            <span style={{ ...secTitle, marginTop: 3 }}>Metal Finish Presets ({isMs ? "Dark" : "Light"})</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5 }}>
              {(["Steel", "Aluminum", "Graphite"] as const).map((f) => {
                const isAct = activeFinish === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => applyFinishPreset(f)}
                    style={{
                      padding: "5px 6px",
                      borderRadius: 6,
                      border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                      background: isAct ? "rgba(13,148,136,0.14)" : "#FFFFFF",
                      color: isAct ? "#0F766E" : "#334155",
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {f}
                  </button>
                );
              })}
            </div>

            <MiniHexField
              label="Base Metal Tint"
              value={pal.tint ?? preset.tint}
              fallback={preset.tint}
              onChange={(hex) => patchPalette({ tint: hex })}
            />
            <MiniSlider
              label="Highlight Intensity"
              value={pal.highlight ?? preset.highlight}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => patchPalette({ highlight: n })}
            />
            <MiniSlider
              label="Sheen Angle"
              value={pal.angle ?? preset.angle}
              min={0}
              max={360}
              unit="°"
              onChange={(n) => patchPalette({ angle: n })}
            />
            <MiniSlider
              label="Grain Opacity"
              value={pal.grain ?? preset.grain}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => patchPalette({ grain: n })}
            />
            <MiniSlider
              label="Bevel Highlight"
              value={pal.bevel ?? preset.bevel}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => patchPalette({ bevel: n })}
            />
          </div>
        </>
      )}

      {subTab === "label" && (
        <>
          <div style={cardBox}>
            <span style={secTitle}>Content Mode &amp; Vector SVG Icon</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
              {(["Text only", "Icon only", "Icon + Text"] as const).map((mode) => {
                const isAct = curContentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => patchShared({ contentMode: mode })}
                    style={{
                      padding: "4px 5px",
                      borderRadius: 6,
                      border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                      background: isAct ? "rgba(13,148,136,0.14)" : "#FFFFFF",
                      color: isAct ? "#0F766E" : "#334155",
                      fontSize: 10,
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
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
                    Icon Preset
                    <select
                      value={cfg.icon ?? "Plus"}
                      onChange={(e) => patchShared({ icon: e.target.value })}
                      style={inpStyle}
                    >
                      {BUILTIN_ICON_OPTIONS.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic === "Custom" ? "Custom SVG" : ic}
                        </option>
                      ))}
                    </select>
                  </label>
                  {curContentMode === "Icon + Text" && (
                    <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
                      Icon Position
                      <select
                        value={cfg.iconPosition ?? "Left"}
                        onChange={(e) => patchShared({ iconPosition: e.target.value as "Left" | "Right" })}
                        style={inpStyle}
                      >
                        <option value="Left">Left</option>
                        <option value="Right">Right</option>
                      </select>
                    </label>
                  )}
                </div>
                <MiniSlider
                  label="Icon Size"
                  value={cfg.iconSize ?? 20}
                  min={10}
                  max={160}
                  unit="px"
                  onChange={(n) => patchShared({ iconSize: n })}
                />
                {curContentMode === "Icon + Text" && (
                  <MiniSlider
                    label="Icon-to-Text Gap"
                    value={cfg.iconGap ?? 8}
                    min={0}
                    max={48}
                    unit="px"
                    onChange={(n) => patchShared({ iconGap: n })}
                  />
                )}
                <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                  Upload Custom .svg File
                  <input
                    type="file"
                    accept=".svg,image/svg+xml"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const raw = await file.text();
                        setSvgDraft(raw);
                        patchShared({ iconSvg: raw, icon: "Custom" });
                        setSvgNotice(\`Applied "\${file.name}".\`);
                      }
                      e.target.value = "";
                    }}
                    style={{ fontSize: 10 }}
                  />
                </label>
                <textarea
                  rows={2}
                  value={svgDraft || cfg.iconSvg || ""}
                  onChange={(e) => setSvgDraft(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                  placeholder='Or paste <svg viewBox="0 0 24 24">...</svg>'
                  style={{ ...inpStyle, fontFamily: "ui-monospace, monospace", fontSize: 10 }}
                />
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 5 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const markup = (svgDraft || cfg.iconSvg || "").trim();
                      if (markup) {
                        patchShared({ iconSvg: markup, icon: "Custom" });
                        setSvgNotice("Custom SVG applied to group.");
                      }
                    }}
                    style={{
                      padding: "3px 8px",
                      fontSize: 10,
                      fontWeight: 700,
                      borderRadius: 5,
                      border: "1px solid #0D9488",
                      background: "rgba(13,148,136,0.12)",
                      color: "#0F766E",
                      cursor: "pointer",
                    }}
                  >
                    Apply Pasted SVG
                  </button>
                  {cfg.iconSvg && (
                    <button
                      type="button"
                      onClick={() => {
                        setSvgDraft("");
                        patchShared({ iconSvg: "", icon: "Plus" });
                        setSvgNotice("Cleared group SVG.");
                      }}
                      style={{
                        padding: "3px 7px",
                        fontSize: 10,
                        fontWeight: 600,
                        borderRadius: 5,
                        border: "1px solid #CBD5E1",
                        background: "#FFFFFF",
                        color: "#64748B",
                        cursor: "pointer",
                      }}
                    >
                      Clear SVG
                    </button>
                  )}
                </div>
                {svgNotice && <span style={{ fontSize: 9.5, color: "#0F766E", fontWeight: 600 }}>{svgNotice}</span>}
              </>
            )}
          </div>

          <div style={cardBox}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
              <span style={secTitle}>CNC Recessed Engraving (Text &amp; Icon)</span>
              <button
                type="button"
                onClick={() => patchShared({ engraveDepth: (cfg.engraveDepth ?? 0) > 0 ? 0 : 0.7 })}
                style={{
                  border: "1px solid #0D9488",
                  background: (cfg.engraveDepth ?? 0) > 0 ? "rgba(13,148,136,0.16)" : "#FFFFFF",
                  color: "#0F766E",
                  borderRadius: 4,
                  padding: "1px 6px",
                  fontSize: 9,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {(cfg.engraveDepth ?? 0) > 0 ? "Disable Engrave" : "CNC 0.7px"}
              </button>
            </div>
            <MiniSlider
              label="Engraving Carve Depth"
              value={cfg.engraveDepth ?? 0}
              min={0}
              max={3}
              step={0.1}
              unit="px"
              onChange={(n) => patchShared({ engraveDepth: Number(n.toFixed(2)) })}
            />
            <MiniSlider
              label="Cavity Ink Contrast"
              value={pal.contrast ?? cfg.contrast ?? 85}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => {
                patchShared({ contrast: n });
                patchPalette({ contrast: n });
              }}
            />
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Engraved Cavity Illumination ({isMs ? "Dark" : "Light"})</span>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.selectedGlow)}
                onChange={(e) => patchShared({ selectedGlow: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Illuminate Cavity When Selected
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.hoverGlow)}
                onChange={(e) => patchShared({ hoverGlow: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Illuminate Cavity On Hover
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.deselectedGlow)}
                onChange={(e) => patchShared({ deselectedGlow: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Illuminate Cavity When Deselected (Idle)
            </label>
            <MiniHexField
              label="Selected Cavity Glow Color"
              value={pal.selectedColor ?? "#54E9EA"}
              fallback="#54E9EA"
              onChange={(hex) => patchPalette({ selectedColor: hex })}
            />
            <MiniHexField
              label="Hover / Idle Cavity Glow Color"
              value={pal.idleColor ?? "#D7F4FF"}
              fallback="#D7F4FF"
              onChange={(hex) => patchPalette({ idleColor: hex })}
            />
            <MiniSlider
              label="Cavity Glow Intensity / Radius"
              value={cfg.labelGlow ?? 8}
              min={0}
              max={30}
              step={0.5}
              unit="px"
              onChange={(n) => patchShared({ labelGlow: n })}
            />
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Label Font, Size, Weight &amp; Line Height</span>
            <label style={{ display: "grid", gap: 3, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Font Family Preset
              <select
                value={FONT_OPTIONS.some((f) => f.value === (cfg.font ?? "")) ? (cfg.font ?? "") : "__custom__"}
                onChange={(e) => {
                  if (e.target.value !== "__custom__") patchShared({ font: e.target.value });
                }}
                style={inpStyle}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.label} value={f.value}>
                    {f.label}
                  </option>
                ))}
                <option value="__custom__">Custom Font Stack...</option>
              </select>
            </label>
            <input
              type="text"
              value={cfg.font ?? ""}
              placeholder={'Custom CSS font-family or "inherit"'}
              onChange={(e) => patchShared({ font: e.target.value })}
              onKeyDown={(e) => e.stopPropagation()}
              style={inpStyle}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <label style={{ display: "grid", gap: 3, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
                Font Weight
                <select
                  value={String(cfg.fontWeight ?? "700")}
                  onChange={(e) => patchShared({ fontWeight: e.target.value })}
                  style={inpStyle}
                >
                  {["400", "500", "600", "700", "800", "900"].map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: "grid", gap: 3, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
                Line Height
                <input
                  type="text"
                  value={String(curLineHeight)}
                  placeholder="1.1 or 18px"
                  onChange={(e) => patchShared({ lineHeight: e.target.value })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
            </div>
            <MiniSlider
              label="Label Text Size"
              value={cfg.fontSize ?? 19}
              min={8}
              max={120}
              unit="px"
              onChange={(n) => patchShared({ fontSize: n })}
            />
            <MiniSlider
              label="Line Height Scale"
              value={Number(numLineHeight.toFixed(2))}
              min={0.7}
              max={2.5}
              step={0.05}
              unit="×"
              onChange={(n) => patchShared({ lineHeight: Number(n.toFixed(2)) })}
            />
            <MiniHexField
              label="Custom Ink Override"
              value={pal.labelColor}
              fallback="#202625"
              allowAuto
              onChange={(hex) => patchPalette({ labelColor: hex })}
            />
          </div>
        </>
      )}

      {subTab === "glow" && (
        <>
          <div style={cardBox}>
            <span style={secTitle}>Click Selection Behavior</span>
            <label style={{ display: "grid", gap: 3, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              When Clicked
              <select
                value={cfg.clickBehavior ?? "auto"}
                onChange={(e) => patchShared({ clickBehavior: e.target.value as ButtonClickSelectionMode })}
                style={inpStyle}
              >
                <option value="auto">Auto (Smart By Button ID / Label)</option>
                <option value="toggle">Keep Selected / Toggle On &amp; Off</option>
                <option value="enable-on-click">Immediately Enable &amp; Stay Selected After Click</option>
                <option value="momentary">Momentary Action (Do Not Stay Selected)</option>
              </select>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.defaultPressed)}
                onChange={(e) => patchShared({ defaultPressed: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Start Enabled / Selected By Default
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.lockPositionWhenSelected)}
                onChange={(e) => patchShared({ lockPositionWhenSelected: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Lock Position (Disable Hover &amp; Click Movement)
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.pressed)}
                onChange={(e) => {
                  const next = { ...cfg, enabled: true };
                  if (e.target.checked) next.pressed = true;
                  else delete next.pressed;
                  onChangeConfig(next);
                }}
                style={{ accentColor: "#0D9488" }}
              />
              Force Selected Preview On Matching Buttons
            </label>
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Hover &amp; Select Motion Actuation</span>
            <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Hover Direction
              <select
                value={cfg.hoverDirection ?? "Raise"}
                onChange={(e) => patchShared({ hoverDirection: e.target.value as MetalButtonHoverDirection })}
                style={inpStyle}
              >
                <option value="Raise">Raise (Lift Up Off Surface)</option>
                <option value="Recess / Depress">Recess / Depress (Press Into Surface)</option>
                <option value="None">None (Stay Still on Hover)</option>
              </select>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <MiniSlider
                label="Hover Distance"
                value={cfg.hoverDistance ?? 2.4}
                min={0}
                max={12}
                step={0.1}
                unit="px"
                onChange={(n) => patchShared({ hoverDistance: Number(n.toFixed(1)) })}
              />
              <MiniSlider
                label="Hover Speed"
                value={cfg.hoverSpeed ?? 220}
                min={0}
                max={800}
                step={10}
                unit="ms"
                onChange={(n) => patchShared({ hoverSpeed: n })}
              />
            </div>

            <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155", marginTop: 3 }}>
              Selected / Latched Direction
              <select
                value={cfg.selectDirection ?? "Neutral / Flat"}
                onChange={(e) => patchShared({ selectDirection: e.target.value as MetalButtonSelectDirection })}
                style={inpStyle}
              >
                <option value="Recess / Latch In">Recess / Latch In (Stay Depressed)</option>
                <option value="Raise">Raise (Stay Elevated)</option>
                <option value="Neutral / Flat">Neutral / Flat (Resting Plane)</option>
              </select>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <MiniSlider
                label="Select Distance"
                value={cfg.selectDistance ?? 2}
                min={0}
                max={10}
                step={0.1}
                unit="px"
                onChange={(n) => patchShared({ selectDistance: Number(n.toFixed(1)) })}
              />
              <MiniSlider
                label="Select Speed"
                value={cfg.selectSpeed ?? 280}
                min={0}
                max={800}
                step={10}
                unit="ms"
                onChange={(n) => patchShared({ selectSpeed: n })}
              />
            </div>
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Active Selected Edge Rim Glow ({isMs ? "Dark" : "Light"})</span>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={cfg.edgeGlow !== false}
                onChange={(e) => patchShared({ edgeGlow: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Enable Outer Edge Glow When Selected
            </label>
            <MiniHexField
              label="Edge & Focus Glow Color"
              value={pal.glowShadowColor ?? "#54E9EA"}
              fallback="#54E9EA"
              onChange={(hex) => patchPalette({ glowShadowColor: hex })}
            />
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Ambient Stage Backdrop Light ({isMs ? "Dark" : "Light"})</span>
            <MiniHexField
              label="Stage Glow Color"
              value={pal.glowColor ?? "#A3AD87"}
              fallback="#A3AD87"
              onChange={(hex) => patchPalette({ glowColor: hex })}
            />
            <MiniSlider
              label="Stage Glow Intensity"
              value={pal.glowIntensity ?? 0}
              min={0}
              max={100}
              step={0.5}
              unit="%"
              onChange={(n) => patchPalette({ glowIntensity: n })}
            />
            <MiniSlider
              label="Stage Glow Spread"
              value={pal.glowSize ?? 260}
              min={80}
              max={1600}
              step={10}
              unit="px"
              onChange={(n) => patchPalette({ glowSize: n })}
            />
          </div>
        </>
      )}

      {subTab === "depth" && (
        <>
          <div style={cardBox}>
            <span style={secTitle}>Dimensions, Circle Radius (0–999px) &amp; 3D Depth</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
                Group Width Override
                <input
                  type="text"
                  value={cfg.width ?? ""}
                  placeholder="Inherit (or 220px / 100%)"
                  onChange={(e) => patchShared({ width: e.target.value })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
              <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
                Group Height Override
                <input
                  type="text"
                  value={cfg.height ?? ""}
                  placeholder="Inherit (or 35px)"
                  onChange={(e) => patchShared({ height: e.target.value })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
            </div>
            <MiniSlider
              label="Corner Radius"
              value={cfg.radius ?? 4}
              min={0}
              max={999}
              unit="px"
              onChange={(n) => patchShared({ radius: n })}
            />
            <MiniSlider
              label="Edge & Shadow Depth"
              value={cfg.depth ?? 0.5}
              min={0}
              max={24}
              step={0.5}
              unit="px"
              onChange={(n) => patchShared({ depth: n })}
            />
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Unselected Button Drop Shadow ({isMs ? "Dark" : "Light"})</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <MiniSlider
                label="X Offset"
                value={cfg.shadowX ?? 0}
                min={-60}
                max={60}
                unit="px"
                onChange={(n) => patchShared({ shadowX: n })}
              />
              <MiniSlider
                label="Y Offset"
                value={cfg.shadowY ?? 14}
                min={-60}
                max={100}
                unit="px"
                onChange={(n) => patchShared({ shadowY: n })}
              />
              <MiniSlider
                label="Blur"
                value={cfg.shadowBlur ?? 22}
                min={0}
                max={120}
                unit="px"
                onChange={(n) => patchShared({ shadowBlur: n })}
              />
              <MiniSlider
                label="Spread"
                value={cfg.shadowSpread ?? -8}
                min={-40}
                max={60}
                unit="px"
                onChange={(n) => patchShared({ shadowSpread: n })}
              />
            </div>
            <MiniHexField
              label="Button Shadow Color"
              value={pal.shadowColor ?? "#000000"}
              fallback="#000000"
              onChange={(hex) => patchPalette({ shadowColor: hex })}
            />
          </div>
        </>
      )}
    </div>
  );
}
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx"), groupSectionCode, "utf8");
console.log("1. Upgraded EcmdMetalButtonThemeGroupSection.tsx with 100% of Alloy attributes & live group sync");

// ============================================================================
// 2. Expose iconSlot + quick top-level Alloy props on EcmdBrushedSteelButton
//    in src/plasmic-init.ts (while keeping the sidebar clean & organized)
// ============================================================================
const plasmicInitPath = path.join(srcDir, "plasmic-init.ts");
if (fs.existsSync(plasmicInitPath)) {
  let initSrc = fs.readFileSync(plasmicInitPath, "utf8").replace(/\r\n/g, "\n");
  const compIdx = initSrc.indexOf("component: EcmdBrushedSteelButton") !== -1
    ? initSrc.indexOf("component: EcmdBrushedSteelButton")
    : initSrc.indexOf("EcmdBrushedSteelButton,");

  if (compIdx !== -1) {
    const propsIdx = initSrc.indexOf("props:", compIdx);
    const openBraceIdx = propsIdx !== -1 ? initSrc.indexOf("{", propsIdx) : -1;
    if (openBraceIdx !== -1 && openBraceIdx - compIdx < 800) {
      const checkWindow = initSrc.slice(openBraceIdx, openBraceIdx + 1800);
      if (!checkWindow.includes("contentMode:")) {
        const extraPlasmicProps = `
      contentMode: {
        type: "choice",
        displayName: "Content Mode",
        options: ["Text only", "Icon only", "Icon + Text"],
        defaultValueHint: "Text only",
      },
      mounting: {
        type: "choice",
        displayName: "Mounting Profile",
        options: ["Raised / Extruded", "Flush with seam", "Flush seamless"],
        defaultValueHint: "Raised / Extruded",
      },
      engraveDepth: {
        type: "number",
        displayName: "CNC Engrave Depth (px)",
        min: 0,
        max: 3,
        step: 0.1,
        defaultValueHint: 0,
      },
      iconSlot: {
        type: "slot",
        displayName: "Custom Icon Slot",
        hidePlaceholder: true,
      },`;
        initSrc =
          initSrc.slice(0, openBraceIdx + 1) +
          extraPlasmicProps +
          initSrc.slice(openBraceIdx + 1);
        fs.writeFileSync(plasmicInitPath, initSrc, "utf8");
        console.log("2. Added Content Mode, Mounting Profile, CNC Engrave Depth & Custom Icon Slot to EcmdBrushedSteelButton in src/plasmic-init.ts");
      } else {
        console.log("2. EcmdBrushedSteelButton in src/plasmic-init.ts already has Alloy top-level props");
      }
    }
  }
}
