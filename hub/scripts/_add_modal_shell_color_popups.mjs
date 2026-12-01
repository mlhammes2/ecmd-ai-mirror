import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const popupPath = path.join(hubRoot, "src", "components", "EcmdModalShellPopupControls.tsx");

if (!fs.existsSync(popupPath)) {
  throw new Error("Missing src/components/EcmdModalShellPopupControls.tsx");
}

let src = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

if (!src.includes("function ShellColorPickerPopupField")) {
  const helperCode = `
function parseCssColorToHexAlpha(raw: string | undefined, fallbackHex = "#0B1520"): { hex: string; alpha: number } {
  const s = (raw || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return { hex: s.toUpperCase(), alpha: 1 };
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const exp = "#" + s.slice(1).split("").map((c) => c + c).join("");
    return { hex: exp.toUpperCase(), alpha: 1 };
  }
  const m = s.match(/^rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)(?:\\s*,\\s*([\\d.]+))?\\s*\\)$/i);
  if (m) {
    const toH = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0").toUpperCase();
    const hex = \`#\${toH(Number(m[1]))}\${toH(Number(m[2]))}\${toH(Number(m[3]))}\`;
    const alpha = m[4] !== undefined ? Math.max(0, Math.min(1, Number(m[4]))) : 1;
    return { hex, alpha };
  }
  return { hex: fallbackHex.toUpperCase(), alpha: 1 };
}

function hexAlphaToCss(hex: string, alpha: number): string {
  const clean = hex.trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;
  const a = Math.max(0, Math.min(1, Number(alpha.toFixed(2))));
  if (a >= 1) return \`#\${full.toUpperCase()}\`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return \`rgba(\${r}, \${g}, \${b}, \${a})\`;
}

function shellHexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 200, s: 50, l: 20 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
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

function shellHslToHex(hDeg: number, sPct: number, lPct: number): string {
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

function ShellColorPickerPopupField({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  onChange: (nextCssColor: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const parsed = parseCssColorToHexAlpha(value || fallback, parseCssColorToHexAlpha(fallback).hex);
  const hsl = shellHexToHsl(parsed.hex);
  const [hueKeep, setHueKeep] = useState(hsl.h);
  const effHue = hsl.s === 0 ? hueKeep : hsl.h;

  const commitHexAlpha = (nextHex: string, nextAlpha: number) => {
    onChange(hexAlphaToCss(nextHex, nextAlpha));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: "#334155" }}>{label}</span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 7,
          padding: "4px 7px",
          borderRadius: 6,
          border: open ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
          background: "#FFFFFF",
          color: "#0F172A",
          fontSize: 11,
          cursor: "pointer",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span
            style={{
              width: 20,
              height: 16,
              borderRadius: 4,
              border: "1px solid rgba(15,23,42,0.25)",
              background: value || fallback,
              flexShrink: 0,
            }}
          />
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {parsed.hex} · {Math.round(parsed.alpha * 100)}%
          </span>
        </span>
        <span style={{ fontSize: 9.5, fontWeight: 700, color: "#0F766E", flexShrink: 0 }}>{open ? "Done" : "Pick"}</span>
      </button>

      {open && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          style={{
            border: "1px solid #0D9488",
            borderRadius: 8,
            padding: 8,
            background: "#F8FAFC",
            display: "flex",
            flexDirection: "column",
            gap: 7,
            boxShadow: "0 10px 26px rgba(15, 23, 42, 0.16)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="color"
              value={parsed.hex}
              onChange={(e) => commitHexAlpha(e.target.value.toUpperCase(), parsed.alpha)}
              style={{ width: 32, height: 26, padding: 0, border: "1px solid #CBD5E1", borderRadius: 5, cursor: "pointer", flexShrink: 0 }}
            />
            <input
              type="text"
              value={value ?? fallback}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={{ ...inputStyle, fontFamily: "ui-monospace, monospace", fontSize: 11 }}
            />
          </div>

          <div style={{ display: "grid", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
              <span>Color Hue</span>
              <span style={{ fontFamily: "ui-monospace, monospace" }}>{effHue}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={effHue}
              onChange={(e) => {
                const nh = Number(e.target.value);
                setHueKeep(nh);
                const ns = hsl.s < 8 ? 65 : hsl.s;
                const nl = hsl.l < 8 || hsl.l > 94 ? 50 : hsl.l;
                commitHexAlpha(shellHslToHex(nh, ns, nl), parsed.alpha);
              }}
              style={{
                width: "100%",
                height: 10,
                borderRadius: 999,
                background: "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
                cursor: "pointer",
                margin: 0,
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div style={{ display: "grid", gap: 2 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
                <span>Saturation</span>
                <span>{hsl.s}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={hsl.s}
                onChange={(e) => commitHexAlpha(shellHslToHex(effHue, Number(e.target.value), hsl.l), parsed.alpha)}
                style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
              />
            </div>
            <div style={{ display: "grid", gap: 2 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
                <span>Lightness</span>
                <span>{hsl.l}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={98}
                value={hsl.l}
                onChange={(e) => commitHexAlpha(shellHslToHex(effHue, hsl.s, Number(e.target.value)), parsed.alpha)}
                style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
              <span>Opacity</span>
              <span style={{ fontFamily: "ui-monospace, monospace" }}>{Math.round(parsed.alpha * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={parsed.alpha}
              onChange={(e) => commitHexAlpha(parsed.hex, Number(e.target.value))}
              style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 3 }}>
            {HEX_SWATCH_GRID.map((hex) => (
              <button
                key={hex}
                type="button"
                title={hex}
                onClick={() => commitHexAlpha(hex, parsed.alpha)}
                style={{
                  height: 16,
                  borderRadius: 4,
                  border: parsed.hex === hex ? "2px solid #0D9488" : "1px solid #CBD5E1",
                  background: hex,
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
`;

  src = src.replace(
    /export function EcmdShellPositionPopupControl/,
    helperCode + "\nexport function EcmdShellPositionPopupControl"
  );

  // 1. Replace plain Background & Border Color text inputs in Card Frame & Colors with ShellColorPickerPopupField
  src = src.replace(
    /<div style=\{\{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 \}\}>\s*\n\s*<label style=\{fieldLabelStyle\}>Background<input type="text" value=\{String\(cur\.cardBackground \?\? "rgba\(11, 21, 32, 0\.94\)"\)\} onChange=\{\(e\) => update\(\{ cardBackground: e\.target\.value \}\)\} style=\{inputStyle\} \/><\/label>\s*\n\s*<label style=\{fieldLabelStyle\}>Border Color<input type="text" value=\{String\(cur\.cardBorderColor \?\? "rgba\(20, 184, 166, 0\.35\)"\)\} onChange=\{\(e\) => update\(\{ cardBorderColor: e\.target\.value \}\)\} style=\{inputStyle\} \/><\/label>\s*\n\s*<\/div>/,
    `<ShellColorPickerPopupField
              label="Background Color"
              value={cur.cardBackground}
              fallback="rgba(11, 21, 32, 0.94)"
              onChange={(val) => update({ cardBackground: val })}
            />
            <ShellColorPickerPopupField
              label="Border Color"
              value={cur.cardBorderColor}
              fallback="rgba(20, 184, 166, 0.35)"
              onChange={(val) => update({ cardBorderColor: val })}
            />`
  );

  // 2. Replace plain Gradient Start & Gradient End inputs in Color, Gradient & Border with ShellColorPickerPopupField
  src = src.replace(
    /<div style=\{\{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 \}\}>\s*\n\s*<label style=\{fieldLabelStyle\}>Gradient Start<input type="text" value=\{gradStart\} onChange=\{\(e\) => update\(\{ gradientStart: e\.target\.value \}\)\} style=\{inputStyle\} \/><\/label>\s*\n\s*<label style=\{fieldLabelStyle\}>Gradient End<input type="text" value=\{gradEnd\} onChange=\{\(e\) => update\(\{ gradientEnd: e\.target\.value \}\)\} style=\{inputStyle\} \/><\/label>\s*\n\s*<\/div>/,
    `<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <ShellColorPickerPopupField
                  label="Gradient Start"
                  value={gradStart}
                  fallback="#0F172A"
                  onChange={(val) => update({ gradientStart: val })}
                />
                <ShellColorPickerPopupField
                  label="Gradient End"
                  value={gradEnd}
                  fallback="#115E59"
                  onChange={(val) => update({ gradientEnd: val })}
                />
              </div>`
  );

  // 3. Also add Hue/Saturation/Lightness color slider right under Hex Color in Color, Gradient & Border
  src = src.replace(
    /<div style=\{\{ display: "flex", alignItems: "center", gap: 8 \}\}>\s*\n\s*<input type="color" value=\{pickerHex\} onChange=\{\(e\) => update\(\{ baseHex: e\.target\.value\.toUpperCase\(\) \}\)\} style=\{\{ width: 34, height: 28, padding: 0, border: "1px solid #CBD5E1", borderRadius: 6, cursor: "pointer" \}\} \/>\s*\n\s*<label style=\{\{ \.\.\.fieldLabelStyle, flex: 1 \}\}>Hex Color\s*\n\s*<input type="text" value=\{baseHex\} onChange=\{\(e\) => update\(\{ baseHex: e\.target\.value \}\)\} style=\{inputStyle\} \/>\s*\n\s*<\/label>\s*\n\s*<\/div>/,
    `<ShellColorPickerPopupField
              label="Base Hex Color & Sliders"
              value={hexAlphaToCss(baseHex, opacityVal)}
              fallback="#0B1520"
              onChange={(val) => {
                const parsedNext = parseCssColorToHexAlpha(val, baseHex);
                update({ baseHex: parsedNext.hex, opacity: parsedNext.alpha });
              }}
            />`
  );

  fs.writeFileSync(popupPath, src, "utf8");
  console.log("Upgraded Modal: Shell color props with Hex Picker + Color Sliders + Opacity Slider popups");
}
