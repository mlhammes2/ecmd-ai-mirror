import fs from "node:fs";
import path from "node:path";

try {
  const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
  const compDir = path.join(hubDir, "src", "components");

  const attrModalPath = path.join(compDir, "EcmdAttributeProfilesModal.tsx");
  const dynMgrPath = path.join(compDir, "EcmdDynamicGroupManager.tsx");
  const themeCtrlPath = path.join(compDir, "EcmdThemeGroupController.tsx");
  const steelBtnPath = path.join(compDir, "EcmdBrushedSteelButton.tsx");
  const metalThemeHelperPath = path.join(compDir, "EcmdMetalButtonThemeGroupSection.tsx");

  const readLf = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");

  for (const p of [attrModalPath, dynMgrPath, themeCtrlPath, steelBtnPath]) {
    if (!fs.existsSync(p)) throw new Error(`Missing expected file: ${p}`);
  }

  // -------------------------------------------------------------------------
  // 1. Write EcmdMetalButtonThemeGroupSection.tsx (already created or refresh)
  // -------------------------------------------------------------------------
  const helperCode = `import React, { useState } from "react";
import {
  BUTTON_FINISH_PRESETS,
  type ButtonClickSelectionMode,
  type MetalButtonFinishPreset,
  type MetalButtonGrainStyle,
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

export interface MetalButtonGroupConfig {
  enabled?: boolean | undefined;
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

    merged = {
      ...(merged || {}),
      ...(cfg.grainStyle !== undefined ? { grainStyle: cfg.grainStyle } : {}),
      ...(cfg.clickBehavior !== undefined ? { clickBehavior: cfg.clickBehavior } : {}),
      ...(cfg.defaultPressed !== undefined ? { defaultPressed: cfg.defaultPressed } : {}),
      ...(cfg.pressed !== undefined ? { pressed: cfg.pressed } : {}),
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
  "#54E9EA", "#22D3EE", "#14B8A6", "#0D9488", "#10B981", "#84CC16", "#A3AD87", "#F8FAFC",
  "#38BDF8", "#6366F1", "#A855F7", "#EC4899", "#F43F5E", "#F97316", "#F59E0B", "#000000",
];

const FONT_OPTIONS = [
  { label: "Inherit Button Default", value: "" },
  { label: "DM Sans", value: '"DM Sans", sans-serif' },
  { label: "Inter", value: '"Inter", sans-serif' },
  { label: "Manrope", value: '"Manrope", sans-serif' },
  { label: "IBM Plex Mono", value: '"IBM Plex Mono", monospace' },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "System UI", value: "system-ui, sans-serif" },
];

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
  step?: number;
  unit?: string;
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
  const cfg: MetalButtonGroupConfig = config || {};
  const themeKey: "cl" | "ms" = isMs ? "ms" : "cl";
  const pal: MetalButtonPaletteSlice = cfg[themeKey] || {};

  const activeFinish: MetalButtonFinishPreset =
    pal.finish === "Aluminum" || pal.finish === "Graphite" ? pal.finish : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];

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
            🔩 Metal Button Attribute Group ({isMs ? "Dark Theme" : "Light Theme"})
          </span>
          <span style={{ fontSize: 9.5, color: "#475569" }}>
            Applies all Brushed Steel / Metal Button props to matching buttons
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
            { id: "finish", label: "Finish" },
            { id: "label", label: "Label" },
            { id: "glow", label: "Click/Glow" },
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
                fontSize: 10,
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
                  {gMode === "radial" ? "Radial Spun Grain" : "Linear Sheet Grain"}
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
      )}

      {subTab === "label" && (
        <>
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
              placeholder={'Custom CSS font-family (e.g. "DM Sans", sans-serif)'}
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
              label="Label Text Color"
              value={pal.labelColor}
              fallback="#202625"
              allowAuto
              onChange={(hex) => patchPalette({ labelColor: hex })}
            />
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Inner Label Shadow (Engraved Inside Letters)</span>
            <MiniSlider
              label="Inner Shadow Opacity"
              value={pal.textInnerShadowOpacity ?? 0}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => patchPalette({ textInnerShadowOpacity: n })}
            />
            <MiniHexField
              label="Inner Shadow Color"
              value={pal.textInnerShadowColor ?? "#000000"}
              fallback="#000000"
              onChange={(hex) => patchPalette({ textInnerShadowColor: hex })}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 5 }}>
              <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                X (px)
                <input
                  type="number"
                  step="0.25"
                  value={pal.textInnerShadowX ?? 0}
                  onChange={(e) => patchPalette({ textInnerShadowX: Number(e.target.value) || 0 })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
              <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                Y (px)
                <input
                  type="number"
                  step="0.25"
                  value={pal.textInnerShadowY ?? 1}
                  onChange={(e) => patchPalette({ textInnerShadowY: Number(e.target.value) || 0 })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
              <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                Blur (px)
                <input
                  type="number"
                  min="0"
                  step="0.2"
                  value={pal.textInnerShadowBlur ?? 0.8}
                  onChange={(e) => patchPalette({ textInnerShadowBlur: Number(e.target.value) || 0 })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
            </div>
          </div>

          <div style={cardBox}>
            <span style={secTitle}>Outer Label Shadow (Drop / Rim Around Letters)</span>
            <MiniSlider
              label="Outer Shadow Opacity"
              value={pal.textOuterShadowOpacity ?? 0}
              min={0}
              max={100}
              unit="%"
              onChange={(n) => patchPalette({ textOuterShadowOpacity: n })}
            />
            <MiniHexField
              label="Outer Shadow Color"
              value={pal.textOuterShadowColor ?? "#FFFFFF"}
              fallback="#FFFFFF"
              onChange={(hex) => patchPalette({ textOuterShadowColor: hex })}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 5 }}>
              <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                X (px)
                <input
                  type="number"
                  step="0.25"
                  value={pal.textOuterShadowX ?? 0}
                  onChange={(e) => patchPalette({ textOuterShadowX: Number(e.target.value) || 0 })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
              <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                Y (px)
                <input
                  type="number"
                  step="0.25"
                  value={pal.textOuterShadowY ?? 1}
                  onChange={(e) => patchPalette({ textOuterShadowY: Number(e.target.value) || 0 })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
              <label style={{ display: "grid", gap: 2, fontSize: 10, fontWeight: 600, color: "#334155" }}>
                Blur (px)
                <input
                  type="number"
                  min="0"
                  step="0.2"
                  value={pal.textOuterShadowBlur ?? 0.8}
                  onChange={(e) => patchPalette({ textOuterShadowBlur: Number(e.target.value) || 0 })}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={inpStyle}
                />
              </label>
            </div>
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
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.defaultPressed)}
                onChange={(e) => patchShared({ defaultPressed: e.target.checked })}
                style={{ accentColor: "#0D9488" }}
              />
              Start Enabled / Selected By Default
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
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
            <span style={secTitle}>Active Selected Glow Shadow ({isMs ? "Dark" : "Light"})</span>
            <MiniHexField
              label="Glow Shadow Color (Selected Rim)"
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
            <span style={secTitle}>Dimensions, Corner Radius &amp; 3D Rim Depth</span>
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
              max={100}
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
            <span style={secTitle}>Unselected Button Drop Shadow</span>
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
  fs.writeFileSync(metalThemeHelperPath, helperCode, "utf8");
  console.log("Step A: Wrote EcmdMetalButtonThemeGroupSection.tsx");

  // -------------------------------------------------------------------------
  // 2. Patch EcmdAttributeProfilesModal.tsx (LF normalized)
  // -------------------------------------------------------------------------
  let attrModalSrc = readLf(attrModalPath);
  if (!attrModalSrc.includes('id: "metal-button"')) {
    attrModalSrc = attrModalSrc.replace(
      "export const BUILTIN_ATTRIBUTE_PROFILES: AttributeProfile[] = [",
      `export const BUILTIN_ATTRIBUTE_PROFILES: AttributeProfile[] = [
  {
    id: "metal-button",
    name: "Metal Button",
    builtIn: true,
    enabledAttrs: makeAttrMap([])
  },`
    );
    fs.writeFileSync(attrModalPath, attrModalSrc, "utf8");
    console.log("Step B: Added Metal Button built-in profile to EcmdAttributeProfilesModal.tsx");
  } else {
    console.log("Step B: Metal Button profile already present in EcmdAttributeProfilesModal.tsx");
  }

  // -------------------------------------------------------------------------
  // 3. Patch EcmdDynamicGroupManager.tsx (LF normalized)
  // -------------------------------------------------------------------------
  let dynSrc = readLf(dynMgrPath);

  if (!dynSrc.includes("EcmdMetalButtonThemeGroupSection")) {
    dynSrc =
      `import { EcmdMetalButtonThemeGroupSection, METAL_BUTTON_PROFILE_ID, type MetalButtonGroupConfig } from "./EcmdMetalButtonThemeGroupSection";\n` +
      dynSrc;
  }

  if (!dynSrc.includes("metalButtonConfig?:")) {
    dynSrc = dynSrc.replace(
      "  attributeProfileId?: string | undefined;",
      "  attributeProfileId?: string | undefined;\n  metalButtonConfig?: MetalButtonGroupConfig | undefined;"
    );
  }

  if (!dynSrc.includes("profile?.id === METAL_BUTTON_PROFILE_ID")) {
    dynSrc = dynSrc.replace(
      'selector: prev?.selector && prev.selector.trim() ? prev.selector : (".gm-group-" + slotId),',
      `selector: prev?.selector && prev.selector.trim()
      ? prev.selector
      : profile?.id === METAL_BUTTON_PROFILE_ID
        ? (".ecmd-steel-button-root, .gm-group-" + slotId)
        : (".gm-group-" + slotId),`
    );
    dynSrc = dynSrc.replace(
      `    attributeProfileId: profile?.id,
    disabledProps: profileDisabled
  };`,
      `    attributeProfileId: profile?.id,
    disabledProps: profileDisabled,
    ...(profile?.id === METAL_BUTTON_PROFILE_ID
      ? {
          metalButtonConfig: prev?.metalButtonConfig || {
            enabled: true,
            grainStyle: "radial",
            clickBehavior: "auto",
          },
        }
      : {}),
  };`
    );
  }

  if (!dynSrc.includes("profile.id === METAL_BUTTON_PROFILE_ID")) {
    dynSrc = dynSrc.replace(
      `    updateSingleGroup(id, {
      attributeProfileId: profile.id,
      disabledProps: applyAttributeProfileToDisabledProps(cur.disabledProps, profile)
    });`,
      `    updateSingleGroup(id, {
      attributeProfileId: profile.id,
      disabledProps: applyAttributeProfileToDisabledProps(cur.disabledProps, profile),
      ...(profile.id === METAL_BUTTON_PROFILE_ID
        ? {
            metalButtonConfig: cur.metalButtonConfig || {
              enabled: true,
              grainStyle: "radial",
              clickBehavior: "auto",
            },
          }
        : {}),
    });`
    );
  }

  const singleStateBarNeedle = `{/* 6-State Interactive Variant Bar + Live Canvas State Preview Toggle */}
            {renderLiveStatePreviewRow()}`;
  const singleCloseNeedle = `                      </div>
                    )}
                  </div>
                );
              })}
            </div>`;

  if (!dynSrc.includes("singleGroup.attributeProfileId === METAL_BUTTON_PROFILE_ID")) {
    if (!dynSrc.includes(singleStateBarNeedle)) {
      throw new Error("Missing singleStateBarNeedle in EcmdDynamicGroupManager.tsx");
    }
    if (!dynSrc.includes(singleCloseNeedle)) {
      throw new Error("Missing singleCloseNeedle in EcmdDynamicGroupManager.tsx");
    }
    dynSrc = dynSrc.replace(
      singleStateBarNeedle,
      `{singleGroup.attributeProfileId === METAL_BUTTON_PROFILE_ID ? (
              <EcmdMetalButtonThemeGroupSection
                config={singleGroup.metalButtonConfig}
                isMs={isMs}
                currentSelector={singleGroup.selector}
                onQuickTargetAllButtons={() => {
                  const existing = (singleGroup.selector || "").trim();
                  const nextSel = existing
                    ? ".ecmd-steel-button-root, " + existing
                    : ".ecmd-steel-button-root";
                  updateSingleGroup(singleGroup.id, { selector: nextSel });
                }}
                onChangeConfig={(nextCfg) =>
                  updateSingleGroup(singleGroup.id, { metalButtonConfig: nextCfg })
                }
              />
            ) : (
              <>
            ` + singleStateBarNeedle
    );
    dynSrc = dynSrc.replace(
      singleCloseNeedle,
      `            </>
            )}
` + singleCloseNeedle
    );
  }

  const multiStateBarNeedle = `{/* 6-State Interactive Variant Bar + Live Canvas State Preview Toggle */}
              {renderLiveStatePreviewRow()}`;
  const multiCloseNeedle = `                  </div>
                );
              })()}
            </div>
          )`;

  if (!dynSrc.includes("multiTargetGroups.every((g) => g.attributeProfileId === METAL_BUTTON_PROFILE_ID)")) {
    if (dynSrc.includes(multiStateBarNeedle) && dynSrc.includes(multiCloseNeedle)) {
      dynSrc = dynSrc.replace(
        multiStateBarNeedle,
        `{multiTargetGroups.length > 0 && multiTargetGroups.every((g) => g.attributeProfileId === METAL_BUTTON_PROFILE_ID) ? (
                <EcmdMetalButtonThemeGroupSection
                  config={multiTargetGroups[0]?.metalButtonConfig}
                  isMs={isMs}
                  onChangeConfig={(nextCfg) => updateMultipleGroups({ metalButtonConfig: nextCfg })}
                />
              ) : (
                <>
              ` + multiStateBarNeedle
      );
      dynSrc = dynSrc.replace(
        multiCloseNeedle,
        `                  </div>
                );
              })()}
                </>
              )}
            </div>
          )`
      );
    }
  }

  fs.writeFileSync(dynMgrPath, dynSrc, "utf8");
  console.log("Step C: Patched EcmdDynamicGroupManager.tsx");

  // -------------------------------------------------------------------------
  // 4. Patch EcmdThemeGroupController.tsx (LF normalized)
  // -------------------------------------------------------------------------
  let ctrlSrc = readLf(themeCtrlPath);
  if (!ctrlSrc.includes("publishActiveMetalButtonGroups")) {
    ctrlSrc =
      `import { METAL_BUTTON_PROFILE_ID, publishActiveMetalButtonGroups, type ActiveMetalThemeGroupEntry } from "./EcmdMetalButtonThemeGroupSection";\n` +
      ctrlSrc;

    const hookAnchor = `const activeThemeRef = useRef(activeTheme);
  activeThemeRef.current = activeTheme;`;
    if (!ctrlSrc.includes(hookAnchor)) {
      throw new Error("Missing hookAnchor in EcmdThemeGroupController.tsx");
    }
    ctrlSrc = ctrlSrc.replace(
      hookAnchor,
      `${hookAnchor}

  const metalButtonEntries: ActiveMetalThemeGroupEntry[] = Object.values(resolvedDynGroups)
    .filter((g): g is NonNullable<typeof g> => Boolean(g && g.enabled && g.attributeProfileId === METAL_BUTTON_PROFILE_ID && g.metalButtonConfig))
    .sort((a, b) => a.id - b.id)
    .map((g) => ({
      id: g.id,
      selector: g.selector,
      breakpointTarget: g.breakpointTarget,
      config: g.metalButtonConfig!,
    }));

  useLayoutEffect(() => {
    const ownerDoc = wrapRef.current?.ownerDocument || (typeof document !== "undefined" ? document : null);
    publishActiveMetalButtonGroups(isMs ? "ms" : "cl", metalButtonEntries, ownerDoc);
  }, [isMs, JSON.stringify(metalButtonEntries)]);`
    );

    ctrlSrc = ctrlSrc.replace(
      `.filter((g): g is NonNullable<typeof g> => Boolean(g))`,
      `.filter((g): g is NonNullable<typeof g> => Boolean(g && g.attributeProfileId !== METAL_BUTTON_PROFILE_ID))`
    );

    fs.writeFileSync(themeCtrlPath, ctrlSrc, "utf8");
    console.log("Step D: Patched EcmdThemeGroupController.tsx");
  } else {
    console.log("Step D: EcmdThemeGroupController.tsx already patched");
  }

  // -------------------------------------------------------------------------
  // 5. Patch EcmdBrushedSteelButton.tsx (LF normalized)
  // -------------------------------------------------------------------------
  let steelSrc = readLf(steelBtnPath);
  if (!steelSrc.includes("resolveMatchedMetalGroupForElement")) {
    steelSrc = steelSrc.replace(
      'import "../styles/ecmd-brushed-steel-button.css";',
      'import "../styles/ecmd-brushed-steel-button.css";\nimport { METAL_THEME_SYNC_EVENT, resolveMatchedMetalGroupForElement, type ResolvedMetalGroupProps } from "./EcmdMetalButtonThemeGroupSection";'
    );

    steelSrc = steelSrc.replace(
      `  const {
    id,
    elementId,
    label = "Exterior",
    width = "220px",
    height = "35px",
    useCustomSlot = false,
    onPressedChange,
    onAction,
    onClick,
    children,
    className = "",
    style,
  } = props;`,
      `  const {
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
  } = props;`
    );

    steelSrc = steelSrc.replace(
      `  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;`,
      `  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;
  const [grpCfg, setGrpCfg] = useState<ResolvedMetalGroupProps | null>(null);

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

  const width =
    props.width !== undefined && String(props.width) !== "220px"
      ? props.width
      : grpCfg?.width ?? props.width ?? "220px";
  const height =
    props.height !== undefined && String(props.height) !== "35px"
      ? props.height
      : grpCfg?.height ?? props.height ?? "35px";`
    );

    steelSrc = steelSrc
      .replace(
        `(finCfg.grainStyle ?? props.grainStyle ?? "radial")`,
        `(finCfg.grainStyle ?? (props.grainStyle !== undefined && props.grainStyle !== "radial" ? props.grainStyle : undefined) ?? grpCfg?.grainStyle ?? props.grainStyle ?? "radial")`
      )
      .replace(
        `behCfg.clickBehavior ?? props.clickBehavior ?? props.buttonMode ?? "auto"`,
        `behCfg.clickBehavior ?? props.clickBehavior ?? (props.buttonMode !== undefined && props.buttonMode !== "auto" ? props.buttonMode : undefined) ?? grpCfg?.clickBehavior ?? props.buttonMode ?? "auto"`
      )
      .replace(
        `behCfg.defaultPressed ?? props.defaultPressed ?? false`,
        `behCfg.defaultPressed ?? props.defaultPressed ?? grpCfg?.defaultPressed ?? false`
      )
      .replace(
        `behCfg.pressed !== undefined ? behCfg.pressed : props.pressed`,
        `behCfg.pressed !== undefined ? behCfg.pressed : props.pressed !== undefined ? props.pressed : grpCfg?.pressed`
      )
      .replace(
        `const finishRaw = finCfg.finish ?? props.finish ?? "Steel";`,
        `const finishRaw = finCfg.finish ?? props.finish ?? grpCfg?.finish ?? "Steel";`
      )
      .replace(
        `const rawTint = String(finCfg.tint ?? props.tint ?? "").trim();`,
        `const rawTint = String(finCfg.tint ?? props.tint ?? grpCfg?.tint ?? "").trim();`
      )
      .replace(
        `const rawHighlight = finCfg.highlight ?? props.highlight;`,
        `const rawHighlight = finCfg.highlight ?? props.highlight ?? grpCfg?.highlight;`
      )
      .replace(
        `const rawAngle = finCfg.angle ?? props.angle;`,
        `const rawAngle = finCfg.angle ?? props.angle ?? grpCfg?.angle;`
      )
      .replace(
        `const rawGrain = finCfg.grain ?? props.grain;`,
        `const rawGrain = finCfg.grain ?? props.grain ?? grpCfg?.grain;`
      )
      .replace(
        `const rawBevel = finCfg.bevel ?? props.bevel;`,
        `const rawBevel = finCfg.bevel ?? props.bevel ?? grpCfg?.bevel;`
      )
      .replace(
        `const resolvedRadius = geoCfg.radius ?? props.radius;`,
        `const resolvedRadius = geoCfg.radius ?? props.radius ?? grpCfg?.radius;`
      )
      .replace(
        `const resolvedDepth = clampNum(geoCfg.depth ?? props.depth, defaultDepth, 0, 24);`,
        `const resolvedDepth = clampNum(geoCfg.depth ?? props.depth ?? grpCfg?.depth, defaultDepth, 0, 24);`
      )
      .replace(
        `const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX, 0, -100, 100);`,
        `const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX ?? grpCfg?.shadowX, 0, -100, 100);`
      )
      .replace(
        `const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY, 14, -100, 150);`,
        `const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY ?? grpCfg?.shadowY, 14, -100, 150);`
      )
      .replace(
        `const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur, 22, 0, 160);`,
        `const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur ?? grpCfg?.shadowBlur, 22, 0, 160);`
      )
      .replace(
        `const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread, -8, -50, 100);`,
        `const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread ?? grpCfg?.shadowSpread, -8, -50, 100);`
      )
      .replace(
        `const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? "#000000").trim() || "#000000";`,
        `const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? grpCfg?.shadowColor ?? "#000000").trim() || "#000000";`
      )
      .replace(
        `const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";`,
        `const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? grpCfg?.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";`
      )
      .replace(
        `const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity, 0, 0, 100);`,
        `const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity ?? grpCfg?.glowIntensity, 0, 0, 100);`
      )
      .replace(
        `const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize, 260, 80, 3840);`,
        `const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize ?? grpCfg?.glowSize, 260, 80, 3840);`
      )
      .replace(
        `const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? "#a3ad87").trim() || "#a3ad87";`,
        `const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? grpCfg?.glowColor ?? "#a3ad87").trim() || "#a3ad87";`
      )
      .replace(
        `const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity, 0, 0, 100) / 100;`,
        `const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity ?? grpCfg?.textInnerShadowOpacity, 0, 0, 100) / 100;`
      )
      .replace(
        `const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity, defaultOutOpacity, 0, 100) / 100;`,
        `const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity ?? grpCfg?.textOuterShadowOpacity, defaultOutOpacity, 0, 100) / 100;`
      )
      .replace(
        `const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX, 0, -50, 50);`,
        `const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX ?? grpCfg?.textInnerShadowX, 0, -50, 50);`
      )
      .replace(
        `const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY, isLinearGrain ? 1 : 0.65, -50, 50);`,
        `const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY ?? grpCfg?.textInnerShadowY, isLinearGrain ? 1 : 0.65, -50, 50);`
      )
      .replace(
        `const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));`,
        `const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur ?? grpCfg?.textInnerShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));`
      )
      .replace(
        `const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? (isLinearGrain ? "#000000" : "#161618")).trim() || "#161618";`,
        `const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? grpCfg?.textInnerShadowColor ?? (isLinearGrain ? "#000000" : "#161618")).trim() || "#161618";`
      )
      .replace(
        `const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX, 0, -50, 50);`,
        `const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX ?? grpCfg?.textOuterShadowX, 0, -50, 50);`
      )
      .replace(
        `const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY, isLinearGrain ? 1 : 0.65, -50, 50);`,
        `const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY ?? grpCfg?.textOuterShadowY, isLinearGrain ? 1 : 0.65, -50, 50);`
      )
      .replace(
        `const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));`,
        `const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur ?? grpCfg?.textOuterShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));`
      )
      .replace(
        `const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";`,
        `const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? grpCfg?.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";`
      )
      .replace(
        `const rawLabelColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? "").trim();`,
        `const rawLabelColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? grpCfg?.labelColor ?? "").trim();`
      )
      .replace(
        `const resolvedFont = lblCfg.font ?? props.font ?? (isLinearGrain ? '"DM Sans", sans-serif' : undefined);`,
        `const resolvedFont = lblCfg.font ?? props.font ?? grpCfg?.font ?? (isLinearGrain ? '"DM Sans", sans-serif' : undefined);`
      )
      .replace(
        `const resolvedFontSize = lblCfg.fontSize ?? props.fontSize ?? (isLinearGrain ? 19 : undefined);`,
        `const resolvedFontSize = lblCfg.fontSize ?? props.fontSize ?? grpCfg?.fontSize ?? (isLinearGrain ? 19 : undefined);`
      )
      .replace(
        `const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight;`,
        `const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight ?? grpCfg?.fontWeight;`
      )
      .replace(
        `const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight;`,
        `const resolvedLineHeight = lblCfg.lineHeight ?? props.fontWeight && props.lineHeight ? props.lineHeight : (props.lineHeight ?? grpCfg?.lineHeight);`
      );

    fs.writeFileSync(steelBtnPath, steelSrc, "utf8");
    console.log("Step E: Patched EcmdBrushedSteelButton.tsx");
  } else {
    console.log("Step E: EcmdBrushedSteelButton.tsx already patched");
  }

  console.log("SUCCESS: Added Metal Button group type to Site Themes!");
} catch (err) {
  console.log("NODE SCRIPT ERROR:", err && err.stack ? err.stack : String(err));
  process.exit(1);
}
