import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
const steelTsxPath = path.join(hub, "src", "components", "EcmdBrushedSteelButton.tsx");
const steelCssPath = path.join(hub, "src", "styles", "ecmd-brushed-steel-button.css");

console.log("=== Current EcmdBrushedSteelButton.tsx ===");
console.log(fs.readFileSync(steelTsxPath, "utf8"));
console.log("=== Current ecmd-brushed-steel-button.css ===");
console.log(fs.readFileSync(steelCssPath, "utf8"));

// 1. Rewrite EcmdBrushedSteelButton.tsx so outer shell takes the configured width (px, %, rem, or Plasmic Size->Width)
//    while --button-width inside the shell is 100% so the inner steel button ALWAYS stretches edge-to-edge!
const updatedSteelTsx = `import { useState, type CSSProperties } from "react";
import "../styles/ecmd-brushed-steel-button.css";

export interface EcmdBrushedSteelButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  width?: string | number;
  height?: string | number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

function resolveCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
    if (trimmed.toLowerCase() === "stretch") return "100%";
    return trimmed;
  }
  return fallback;
}

export function EcmdBrushedSteelButton({
  id,
  elementId,
  label = "Exterior",
  width = "220px",
  height = "35px",
  pressed,
  defaultPressed = false,
  onPressedChange,
  className = "",
  style,
}: EcmdBrushedSteelButtonProps) {
  const [internalActive, setInternalActive] = useState(defaultPressed);
  const isControlled = typeof pressed === "boolean";
  const active = isControlled ? pressed : internalActive;

  function handleClick() {
    const next = !active;
    if (!isControlled) {
      setInternalActive(next);
    }
    onPressedChange?.(next);
  }

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");

  return (
    <div
      id={elementId || id || undefined}
      data-ecmd-selected={active ? "true" : "false"}
      className={\`ecmd-steel-button-root button-mount \${className}\`.trim()}
      style={
        {
          "--button-outer-width": outerWidth,
          "--button-width": "100%",
          "--button-height": outerHeight,
          ...style,
        } as CSSProperties
      }
    >
      <button
        type="button"
        className={\`ecmd-steel-button steel-button\${active ? " is-pressed active" : ""}\`}
        aria-pressed={active}
        data-ecmd-selected={active ? "true" : "false"}
        onClick={handleClick}
      >
        <span className="steel-rim" aria-hidden="true" />
        <span className="steel-face">
          <span className="steel-shine" aria-hidden="true" />
          <span className="steel-label button-text">{label}</span>
        </span>
      </button>
    </div>
  );
}
`;

// Wait: before overwriting TSX markup, check exact inner span classes in existing EcmdBrushedSteelButton.tsx!
const origTsx = fs.readFileSync(steelTsxPath, "utf8");
const returnIdx = origTsx.indexOf("<button");
const buttonMarkup = returnIdx >= 0 ? origTsx.slice(returnIdx) : null;

if (buttonMarkup) {
  // Preserve 100% of original <button> inner JSX markup & classes so zero visual shaders/layers change!
  const preservedTsx = `import { useState, type CSSProperties } from "react";
import "../styles/ecmd-brushed-steel-button.css";

export interface EcmdBrushedSteelButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  width?: string | number;
  height?: string | number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

function resolveCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
    if (trimmed.toLowerCase() === "stretch") return "100%";
    return trimmed;
  }
  return fallback;
}

export function EcmdBrushedSteelButton({
  id,
  elementId,
  label = "Exterior",
  width = "220px",
  height = "35px",
  pressed,
  defaultPressed = false,
  onPressedChange,
  className = "",
  style,
}: EcmdBrushedSteelButtonProps) {
  const [internalActive, setInternalActive] = useState(defaultPressed);
  const isControlled = typeof pressed === "boolean";
  const active = isControlled ? pressed : internalActive;

  function handleClick() {
    const next = !active;
    if (!isControlled) {
      setInternalActive(next);
    }
    onPressedChange?.(next);
  }

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  // If user Explicitly set a custom width prop != default 220px, apply it so the prop works standalone too
  const hasExplicitPropWidth = outerWidth !== "220px";

  return (
    <div
      id={elementId || id || undefined}
      data-ecmd-selected={active ? "true" : "false"}
      className={\`ecmd-steel-button-root button-mount \${className}\`.trim()}
      style={
        {
          "--button-outer-width": outerWidth,
          "--button-width": "100%",
          "--button-height": outerHeight,
          ...(hasExplicitPropWidth ? { width: outerWidth } : {}),
          ...style,
        } as CSSProperties
      }
    >
      ${buttonMarkup}`;
  fs.writeFileSync(steelTsxPath, preservedTsx, "utf8");
  console.log("Updated EcmdBrushedSteelButton.tsx while preserving exact inner <button> JSX layers.");
} else {
  fs.writeFileSync(steelTsxPath, updatedSteelTsx, "utf8");
}

// 2. Patch ecmd-brushed-steel-button.css so the root uses --button-outer-width by default,
//    Plasmic's native Size -> Width overrides cleanly, and the inner <button> + bezels fill 100% of the root!
let css = fs.readFileSync(steelCssPath, "utf8");
css = css.replace(/\/\* ECMD_PERCENT_WIDTH_SUPPORT \*\/[\s\S]*$/, "");
css += `
/* ECMD_PERCENT_WIDTH_SUPPORT */
:where(.ecmd-steel-button-root.button-mount) {
  display: inline-flex;
  width: var(--button-outer-width, 220px);
}
.ecmd-steel-button-root.button-mount {
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.ecmd-steel-button-root > button,
.ecmd-steel-button-root .steel-button,
.ecmd-steel-button-root .ecmd-steel-button {
  width: 100% !important;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.ecmd-steel-button-root .steel-face {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
`;
fs.writeFileSync(steelCssPath, css, "utf8");
console.log("Updated ecmd-brushed-steel-button.css so inner button stretches 100% to fill root shell.");

// 3. Clamp EcmdVehicleDropdown & #vehicleSelectDropButton on mobile (<768px) to clear the 2 layout warnings
const vehDropPath = path.join(hub, "src", "components", "EcmdVehicleDropdown.tsx");
if (fs.existsSync(vehDropPath)) {
  let vd = fs.readFileSync(vehDropPath, "utf8");
  if (!vd.includes("ecmd-veh-mobile-clamp")) {
    vd = vd.replace(
      'className={`ecmd-vehicle-dropdown-root',
      'className={`ecmd-vehicle-dropdown-root ecmd-veh-mobile-clamp'
    );
    fs.writeFileSync(vehDropPath, vd, "utf8");
  }
}
if (!css.includes("/* ECMD_VEH_DROPDOWN_MOBILE_CLAMP */")) {
  css += `
/* ECMD_VEH_DROPDOWN_MOBILE_CLAMP */
.ecmd-vehicle-dropdown-root,
.ecmd-vehicle-dropdown-root #vehicleSelectDropButton,
#vehicleSelectDropButton {
  max-width: 100%;
  box-sizing: border-box;
}
@media (max-width: 767px) {
  .ecmd-vehicle-dropdown-root,
  .ecmd-vehicle-dropdown-root #vehicleSelectDropButton,
  #vehicleSelectDropButton,
  #vehicleSelectDropButton > * {
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
  }
}
`;
  fs.writeFileSync(steelCssPath, css, "utf8");
  console.log("Added mobile-430 max-width clamp for #vehicleSelectDropButton.");
}

console.log("Running npx tsc --noEmit...");
execSync("npx tsc --noEmit", { cwd: hub, stdio: "inherit" });
console.log("TSC clean (0 errors)! Syncing AI mirror...");
execSync("node C:\\ECMD\\scripts\\sync-ai-mirror.mjs --push", { cwd: hub, stdio: "inherit" });
console.log("ALL DONE!");
