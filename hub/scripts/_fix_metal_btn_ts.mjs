import fs from "node:fs";
import path from "node:path";

const btnPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdBrushedMetalButton.tsx");
let src = fs.readFileSync(btnPath, "utf8");

const fnStart = src.indexOf("function computeLabelColor(");
const fnEnd = src.indexOf("\nexport function EcmdBrushedMetalButton(");

if (fnStart === -1 || fnEnd === -1 || fnEnd <= fnStart) {
  throw new Error("Could not locate computeLabelColor block in EcmdBrushedMetalButton.tsx");
}

const cleanFn = `function computeLabelColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
  if (!matches || matches.length < 3) return "#101613";
  const r0 = parseInt(matches[0] ?? "a8", 16) / 255;
  const g0 = parseInt(matches[1] ?? "ad", 16) / 255;
  const b0 = parseInt(matches[2] ?? "b2", 16) / 255;
  const weights = [0.2126, 0.7152, 0.0722];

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
}`;

src = src.slice(0, fnStart) + cleanFn + src.slice(fnEnd);
fs.writeFileSync(btnPath, src, "utf8");
console.log("Rewrote computeLabelColor cleanly with explicit undefined guards!");
