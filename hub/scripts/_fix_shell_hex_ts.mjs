import fs from "node:fs";
import path from "node:path";

const shellPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdModalShell.tsx");
let src = fs.readFileSync(shellPath, "utf8");

const oldFn = `function hexToRgba(hex: string | undefined, alpha: number): string {
  const clean = (hex || "#0B1520").trim().replace(/^#/, "");
  const clampedAlpha = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return \`rgba(\${r}, \${g}, \${b}, \${clampedAlpha})\`;
  }`;

const newFn = `function hexToRgba(hex: string | undefined, alpha: number): string {
  const clean = (hex || "#0B1520").trim().replace(/^#/, "");
  const clampedAlpha = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const c0 = clean.charAt(0);
    const c1 = clean.charAt(1);
    const c2 = clean.charAt(2);
    const r = parseInt(c0 + c0, 16);
    const g = parseInt(c1 + c1, 16);
    const b = parseInt(c2 + c2, 16);
    return \`rgba(\${r}, \${g}, \${b}, \${clampedAlpha})\`;
  }`;

if (!src.includes("const r = parseInt(clean[0] + clean[0], 16);")) {
  throw new Error("Could not find expected hexToRgba block in EcmdModalShell.tsx");
}

src = src.replace(oldFn, newFn);
fs.writeFileSync(shellPath, src, "utf8");
console.log("Fixed hexToRgba TypeScript check in EcmdModalShell.tsx!");
