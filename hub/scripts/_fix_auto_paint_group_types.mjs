import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Update EcmdAutomotivePaintThemeGroupSection.tsx to be self-contained for the
//    native-looking Hex + HSL Paint Selector Popup and compatible with v1/v2 presets
const secPath = path.join(srcDir, "components", "EcmdAutomotivePaintThemeGroupSection.tsx");
let sec = fs.readFileSync(secPath, "utf8").replace(/\r\n/g, "\n");

// 1a. Remove EcmdInlinePaintColorSliderControl import
sec = sec.replace(/\s*EcmdInlinePaintColorSliderControl,\n/, "\n");

// 1b. Replace "nardo-chalk" fallback with "obsidian-black"
sec = sec.replace(/"nardo-chalk"/g, '"obsidian-black"');

// 1c. Safely access clearcoatDepth on preset objects
sec = sec.replace(/p\.clearcoatDepth/g, "((p as any).clearcoatDepth ?? 84)");
sec = sec.replace(/preset\.clearcoatDepth/g, "((preset as any).clearcoatDepth ?? 84)");

// 1d. Inject self-contained LocalPaintColorSlider right above PaintColorPopupPicker
if (!sec.includes("function LocalPaintColorSlider")) {
  const localSliderCode = `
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
  return \`#\${toH(r)}\${toH(g)}\${toH(b)}\`;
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
`;
  sec = sec.replace(
    /function PaintColorPopupPicker\(/,
    localSliderCode + "\nfunction PaintColorPopupPicker("
  );
  sec = sec.replace(
    /<EcmdInlinePaintColorSliderControl value=\{value \?\? ""\} onChange=\{onChange\} \/>/,
    '<LocalPaintColorSlider value={value ?? ""} fallback={fallback} onChange={onChange} />'
  );
}

fs.writeFileSync(secPath, sec, "utf8");
console.log("1. Updated EcmdAutomotivePaintThemeGroupSection.tsx (self-contained Paint Selector Popup + v1/v2 preset compatibility)");

// 2. Update default preset in EcmdDynamicGroupManager.tsx from "nardo-chalk" -> "obsidian-black"
const mgrPath = path.join(srcDir, "components", "EcmdDynamicGroupManager.tsx");
let mgr = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");
mgr = mgr.replace(/preset:\s*"nardo-chalk"/g, 'preset: "obsidian-black"');
fs.writeFileSync(mgrPath, mgr, "utf8");
console.log("2. Updated default autoPaintConfig preset in EcmdDynamicGroupManager.tsx");
