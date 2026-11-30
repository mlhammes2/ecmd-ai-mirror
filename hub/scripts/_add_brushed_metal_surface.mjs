import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const compDir = path.join(hubDir, "src", "components");
const metalCompPath = path.join(compDir, "EcmdBrushedMetalSurface.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(compDir)) {
  throw new Error(`Missing components folder: ${compDir}`);
}

const metalCompCode = `import React, { useEffect, useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";

export type MetalFinishPreset = "steel" | "aluminum" | "graphite";

export interface EcmdBrushedMetalSurfaceProps {
  finishPreset?: MetalFinishPreset;
  baseMetalTint?: string;
  highlightIntensity?: number;
  sheenAngle?: number;
  grainOpacity?: number;
  bevelHighlight?: number;
  textColor?: string;
  autoContrastText?: boolean;
  borderRadius?: string | number;
  padding?: string | number;
  minHeight?: string | number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export const METAL_FINISH_PRESETS: Record<
  MetalFinishPreset,
  {
    label: string;
    tint: string;
    text: string;
    highlightIntensity: number;
    sheenAngle: number;
    grainOpacity: number;
    bevelHighlight: number;
  }
> = {
  steel: {
    label: "Steel",
    tint: "#A8ADB2",
    text: "#202625",
    highlightIntensity: 65,
    sheenAngle: 110,
    grainOpacity: 18,
    bevelHighlight: 60,
  },
  aluminum: {
    label: "Aluminum",
    tint: "#D2D5D2",
    text: "#252D29",
    highlightIntensity: 75,
    sheenAngle: 110,
    grainOpacity: 14,
    bevelHighlight: 75,
  },
  graphite: {
    label: "Graphite",
    tint: "#414A50",
    text: "#F1F3EE",
    highlightIntensity: 36,
    sheenAngle: 110,
    grainOpacity: 22,
    bevelHighlight: 35,
  },
};

const GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\\")";

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isLightHex(hex: string): boolean {
  const clean = (hex || "").trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return true;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 135;
}

function toCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") return Number.isFinite(val) && val >= 0 ? \`\${val}px\` : fallback;
  if (typeof val === "string" && val.trim()) {
    const t = val.trim();
    return /^-?\\d+(\\.\\d+)?$/.test(t) ? \`\${t}px\` : t;
  }
  return fallback;
}

export function EcmdBrushedMetalSurface({
  finishPreset = "steel",
  baseMetalTint,
  highlightIntensity = 65,
  sheenAngle = 110,
  grainOpacity = 18,
  bevelHighlight = 60,
  textColor,
  autoContrastText = true,
  borderRadius = 12,
  padding = 24,
  minHeight,
  children,
  className = "",
  style,
}: EcmdBrushedMetalSurfaceProps) {
  const uid = "ecmd-metal-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const preset = METAL_FINISH_PRESETS[finishPreset] || METAL_FINISH_PRESETS.steel;

  const resolvedTint = (baseMetalTint && baseMetalTint.trim()) || preset.tint;
  const resolvedHighlight = clampNum(highlightIntensity, preset.highlightIntensity, 0, 100) / 100;
  const resolvedAngle = clampNum(sheenAngle, preset.sheenAngle, 0, 360);
  const resolvedGrain = clampNum(grainOpacity, preset.grainOpacity, 0, 100) / 100;
  const resolvedBevel = clampNum(bevelHighlight, preset.bevelHighlight, 0, 100) / 100;

  const resolvedText = useMemo(() => {
    if (textColor && textColor.trim()) return textColor.trim();
    if (autoContrastText) {
      return isLightHex(resolvedTint) ? "#202625" : "#F1F3EE";
    }
    return preset.text;
  }, [textColor, autoContrastText, resolvedTint, preset.text]);

  const cssBlock = useMemo(() => {
    const bevelTop = \`inset 0 1px 0 rgb(255 255 255 / \${resolvedBevel})\`;
    const bevelLeft = \`inset 1px 0 0 rgb(255 255 255 / \${(resolvedBevel * 0.55).toFixed(3)})\`;
    const bevelBottom = "inset 0 -1px 0 #00000024";
    const dropShadow = "0 3px 8px #00000018";

    return \`
[data-ecmd-metal-id="\${uid}"] {
  --metal-tint: \${resolvedTint};
  --highlight-intensity: \${resolvedHighlight};
  --sheen-angle: \${resolvedAngle}deg;
  --grain-opacity: \${resolvedGrain};
  --bevel-highlight: \${resolvedBevel};
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background-color: var(--metal-tint);
  background-image:
    linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a),
    linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026);
  border: 1px solid #00000026;
  box-shadow: \${bevelTop}, \${bevelLeft}, \${bevelBottom}, \${dropShadow};
}
[data-ecmd-metal-id="\${uid}"]::before,
[data-ecmd-metal-id="\${uid}"]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
}
[data-ecmd-metal-id="\${uid}"]::before {
  background: linear-gradient(var(--sheen-angle), transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent);
  opacity: var(--highlight-intensity);
}
[data-ecmd-metal-id="\${uid}"]::after {
  background-image: \${GRAIN_DATA_URI};
  background-repeat: repeat;
  background-size: 180px 180px;
  mix-blend-mode: multiply;
  opacity: var(--grain-opacity);
}
\`;
  }, [uid, resolvedTint, resolvedHighlight, resolvedAngle, resolvedGrain, resolvedBevel]);

  const rootStyle: CSSProperties = {
    borderRadius: toCssSize(borderRadius, "12px"),
    padding: toCssSize(padding, "24px"),
    ...(minHeight !== undefined ? { minHeight: toCssSize(minHeight, "auto") } : {}),
    color: resolvedText,
    boxSizing: "border-box",
    ...style,
  };

  return (
    <div
      data-ecmd-metal-id={uid}
      data-ecmd-finish={finishPreset}
      className={\`ecmd-brushed-metal-surface \${className}\`.trim()}
      style={rootStyle}
    >
      <style dangerouslySetInnerHTML={{ __html: cssBlock }} />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}

export function EcmdBrushedMetalStudioControl(props: any) {
  const raw = props?.value;
  const parsed = useMemo(() => {
    if (!raw) return {};
    if (typeof raw === "object") return raw;
    if (typeof raw === "string") {
      try {
        const p = JSON.parse(raw);
        return p && typeof p === "object" ? p : {};
      } catch {
        return {};
      }
    }
    return {};
  }, [raw]);

  const [localState, setLocalState] = useState<Record<string, any>>({});
  useEffect(() => {
    if (raw !== undefined) setLocalState({});
  }, [raw]);

  const cur = { ...parsed, ...localState };
  const finish: MetalFinishPreset =
    cur.finishPreset === "aluminum" || cur.finishPreset === "graphite" ? cur.finishPreset : "steel";
  const preset = METAL_FINISH_PRESETS[finish];

  const tint = typeof cur.baseMetalTint === "string" && cur.baseMetalTint.trim() ? cur.baseMetalTint : preset.tint;
  const pickerHex = /^#[0-9a-fA-F]{6}$/.test(tint.trim()) ? tint.trim() : preset.tint;
  const highlight = clampNum(cur.highlightIntensity, preset.highlightIntensity, 0, 100);
  const angle = clampNum(cur.sheenAngle, preset.sheenAngle, 0, 360);
  const grain = clampNum(cur.grainOpacity, preset.grainOpacity, 0, 100);
  const bevel = clampNum(cur.bevelHighlight, preset.bevelHighlight, 0, 100);

  const commit = (patch: Record<string, any>) => {
    const next = { ...cur, ...patch };
    setLocalState(next);
    if (typeof props?.updateValue === "function") props.updateValue(next);
    if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) props.onChange(next);
  };

  const applyPreset = (nextFinish: MetalFinishPreset) => {
    const p = METAL_FINISH_PRESETS[nextFinish];
    commit({
      finishPreset: nextFinish,
      baseMetalTint: p.tint,
      highlightIntensity: p.highlightIntensity,
      sheenAngle: p.sheenAngle,
      grainOpacity: p.grainOpacity,
      bevelHighlight: p.bevelHighlight,
    });
  };

  const rowStyle: React.CSSProperties = {
    display: "grid",
    gap: 5,
    padding: "6px 0",
    borderBottom: "1px solid #E2E8F0",
    fontSize: 11,
  };
  const topLineStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    fontWeight: 600,
    color: "#334155",
  };
  const numBoxStyle: React.CSSProperties = {
    width: 62,
    padding: "2px 5px",
    fontSize: 11,
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    borderRadius: 5,
    border: "1px solid #CBD5E1",
    background: "#F8FAFC",
    color: "#0F172A",
    textAlign: "right",
  };

  return (
    <div
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: 8,
        borderRadius: 8,
        border: "1px solid #CBD5E1",
        background: "#FFFFFF",
        color: "#0F172A",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: "#0F766E" }}>Material Studio</span>
        <button
          type="button"
          onClick={() => applyPreset("steel")}
          style={{
            border: "1px solid #CBD5E1",
            background: "#F8FAFC",
            color: "#334155",
            borderRadius: 5,
            padding: "2px 6px",
            fontSize: 10,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Reset Steel
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
        {(["steel", "aluminum", "graphite"] as const).map((key) => {
          const active = finish === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              style={{
                padding: "4px 6px",
                borderRadius: 6,
                border: active ? "1px solid #0D9488" : "1px solid #CBD5E1",
                background: active ? "rgba(13, 148, 136, 0.14)" : "#F8FAFC",
                color: active ? "#0F766E" : "#334155",
                fontSize: 10.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {METAL_FINISH_PRESETS[key].label}
            </button>
          );
        })}
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Base Metal Tint</span>
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, color: "#0F766E" }}>
            {tint.toUpperCase()}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input
            type="color"
            value={pickerHex}
            onChange={(e) => commit({ baseMetalTint: e.target.value.toUpperCase() })}
            style={{ width: 28, height: 24, padding: 0, border: "1px solid #CBD5E1", borderRadius: 5, cursor: "pointer" }}
          />
          <input
            type="text"
            value={tint}
            onChange={(e) => commit({ baseMetalTint: e.target.value })}
            style={{
              flex: 1,
              minWidth: 0,
              padding: "3px 7px",
              fontSize: 11,
              fontFamily: "ui-monospace, monospace",
              borderRadius: 5,
              border: "1px solid #CBD5E1",
              background: "#F8FAFC",
              color: "#0F172A",
            }}
          />
        </div>
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Highlight Intensity</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={100}
              value={highlight}
              onChange={(e) => commit({ highlightIntensity: clampNum(e.target.value, 65, 0, 100) })}
              style={numBoxStyle}
            />
            <span>%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={highlight}
          onChange={(e) => commit({ highlightIntensity: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Sheen Angle</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => commit({ sheenAngle: clampNum(e.target.value, 110, 0, 360) })}
              style={numBoxStyle}
            />
            <span>°</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={angle}
          onChange={(e) => commit({ sheenAngle: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Grain Opacity</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={100}
              value={grain}
              onChange={(e) => commit({ grainOpacity: clampNum(e.target.value, 18, 0, 100) })}
              style={numBoxStyle}
            />
            <span>%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={grain}
          onChange={(e) => commit({ grainOpacity: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>

      <div style={{ ...rowStyle, borderBottom: "none", paddingBottom: 2 }}>
        <div style={topLineStyle}>
          <span>Bevel Highlight</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={100}
              value={bevel}
              onChange={(e) => commit({ bevelHighlight: clampNum(e.target.value, 60, 0, 100) })}
              style={numBoxStyle}
            />
            <span>%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={bevel}
          onChange={(e) => commit({ bevelHighlight: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>
    </div>
  );
}

export default EcmdBrushedMetalSurface;
`;

fs.writeFileSync(metalCompPath, metalCompCode, "utf8");

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");
  if (!initSrc.includes("EcmdBrushedMetalSurface")) {
    const importSnippet =
      'import { EcmdBrushedMetalSurface } from "./components/EcmdBrushedMetalSurface";\n';
    initSrc = importSnippet + initSrc;

    const regSnippet = `
registerComponent(EcmdBrushedMetalSurface, {
  name: "Brushed Metal Surface",
  displayName: "Brushed Metal Surface",
  importPath: "./src/components/EcmdBrushedMetalSurface",
  props: {
    finishPreset: {
      type: "choice",
      options: ["steel", "aluminum", "graphite"],
      defaultValue: "steel",
      displayName: "Finish Preset",
    },
    baseMetalTint: {
      type: "string",
      defaultValue: "#A8ADB2",
      displayName: "Base Metal Tint",
    },
    highlightIntensity: {
      type: "number",
      defaultValue: 65,
      displayName: "Highlight Intensity (%)",
    },
    sheenAngle: {
      type: "number",
      defaultValue: 110,
      displayName: "Sheen Angle (deg)",
    },
    grainOpacity: {
      type: "number",
      defaultValue: 18,
      displayName: "Grain Opacity (%)",
    },
    bevelHighlight: {
      type: "number",
      defaultValue: 60,
      displayName: "Bevel Highlight (%)",
    },
    textColor: {
      type: "string",
      displayName: "Text Color Override",
    },
    autoContrastText: {
      type: "boolean",
      defaultValue: true,
      displayName: "Auto Contrast Text",
    },
    borderRadius: {
      type: "string",
      defaultValue: "12px",
      displayName: "Corner Radius",
    },
    padding: {
      type: "string",
      defaultValue: "24px",
      displayName: "Padding",
    },
    minHeight: {
      type: "string",
      displayName: "Min Height",
    },
    children: {
      type: "slot",
      displayName: "Content",
    },
  },
});
`;
    if (initSrc.includes("export function registerAllComponents")) {
      initSrc = initSrc.replace(
        /export function registerAllComponents\s*\([^)]*\)\s*\{/,
        (m) => `${m}\n${regSnippet}`
      );
    } else {
      initSrc = `${initSrc}\n${regSnippet}`;
    }
    fs.writeFileSync(initPath, initSrc, "utf8");
  }
}

console.log("Created EcmdBrushedMetalSurface.tsx and registered Brushed Metal Surface in plasmic-init.ts!");
