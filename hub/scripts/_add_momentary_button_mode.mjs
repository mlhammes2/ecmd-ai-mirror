import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

// ---------------------------------------------------------------------------
// 1. Fix TS2375 (exactOptionalPropertyTypes: true) in src/lib/ecmdStickTo.ts
// ---------------------------------------------------------------------------
const stickLibPath = path.join(hubDir, "src", "lib", "ecmdStickTo.ts");
if (fs.existsSync(stickLibPath)) {
  let stickSrc = fs.readFileSync(stickLibPath, "utf8");
  stickSrc = stickSrc.replace(
    `export function parseStickShorthand(raw: string): {
  targetId: string;
  shorthandSide?: StickToSide;
  shorthandAlign?: StickToAlign;
  shorthandGap?: number;
}`,
    `export function parseStickShorthand(raw: string): {
  targetId: string;
  shorthandSide?: StickToSide | undefined;
  shorthandAlign?: StickToAlign | undefined;
  shorthandGap?: number | undefined;
}`
  );
  // Also allow undefined on StickToConfig optional properties for strict exactOptionalPropertyTypes safety
  stickSrc = stickSrc.replace(
    `export interface StickToConfig {
  enabled?: boolean;
  side?: StickToSide;
  align?: StickToAlign;
  targetId?: string;
  gapPx?: number;
  edgeOffsetPx?: number;
  mode?: StickToMode;
  matchTargetWidth?: boolean;
}`,
    `export interface StickToConfig {
  enabled?: boolean | undefined;
  side?: StickToSide | undefined;
  align?: StickToAlign | undefined;
  targetId?: string | undefined;
  gapPx?: number | undefined;
  edgeOffsetPx?: number | undefined;
  mode?: StickToMode | undefined;
  matchTargetWidth?: boolean | undefined;
}`
  );
  fs.writeFileSync(stickLibPath, stickSrc, "utf8");
  console.log("Fixed TS2375 exactOptionalPropertyTypes in src/lib/ecmdStickTo.ts!");
}

// ---------------------------------------------------------------------------
// 2. Upgrade src/components/EcmdBrushedSteelButton.tsx:
//    - Adds `buttonMode`: "auto" | "toggle" | "momentary"
//    - Auto-detects packageRepWhatsIncluded & packageRepCartButton (and action labels/hooks) as momentary!
//    - Never latches internalActive or data-ecmd-selected in momentary mode, and blurs focus after click
//      so no background highlight stays stuck and it can be clicked repeatedly right away!
// ---------------------------------------------------------------------------
const btnPath = path.join(hubDir, "src", "components", "EcmdBrushedSteelButton.tsx");
const btnCode = [
  'import { useState, useRef, type CSSProperties, type MouseEvent } from "react";',
  'import "../styles/ecmd-brushed-steel-button.css";',
  '',
  'export type EcmdButtonMode = "auto" | "toggle" | "momentary";',
  '',
  'export interface EcmdBrushedSteelButtonProps {',
  '  id?: string;',
  '  elementId?: string;',
  '  label?: string;',
  '  buttonMode?: EcmdButtonMode;',
  '  width?: string | number;',
  '  height?: string | number;',
  '  pressed?: boolean;',
  '  defaultPressed?: boolean;',
  '  onPressedChange?: (pressed: boolean) => void;',
  '  onAction?: () => void;',
  '  className?: string;',
  '  style?: CSSProperties;',
  '}',
  '',
  'const MOMENTARY_ID_PATTERN =',
  '  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;',
  'const MOMENTARY_LABEL_PATTERN =',
  '  /^(what[\'\\u2019]?s\\s+included\\??|add\\s+to\\s+cart|book\\s+now|checkout|continue|submit|save|close|cancel)$/i;',
  '',
  'function resolveCssSize(val: string | number | undefined, fallback: string): string {',
  '  if (typeof val === "number") {',
  '    return Number.isFinite(val) && val > 0 ? `${val}px` : fallback;',
  '  }',
  '  if (typeof val === "string") {',
  '    const trimmed = val.trim();',
  '    if (!trimmed) return fallback;',
  '    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return `${trimmed}px`;',
  '    if (trimmed.toLowerCase() === "stretch") return "100%";',
  '    return trimmed;',
  '  }',
  '  return fallback;',
  '}',
  '',
  'function isAutoMomentary(resolvedId?: string, label?: string, rootEl?: HTMLElement | null): boolean {',
  '  if (resolvedId && MOMENTARY_ID_PATTERN.test(resolvedId.trim())) return true;',
  '  if (label && MOMENTARY_LABEL_PATTERN.test(label.trim())) return true;',
  '  if (rootEl) {',
  '    const modeAttr = (rootEl.getAttribute("data-ecmd-btn-mode") || "").trim().toLowerCase();',
  '    if (modeAttr === "momentary" || modeAttr === "action") return true;',
  '    const actionAttr = (rootEl.getAttribute("data-ecmd-action") || "").trim();',
  '    if (actionAttr) return true;',
  '  }',
  '  return false;',
  '}',
  '',
  'export function EcmdBrushedSteelButton({',
  '  id,',
  '  elementId,',
  '  label = "Exterior",',
  '  buttonMode = "auto",',
  '  width = "220px",',
  '  height = "35px",',
  '  pressed,',
  '  defaultPressed = false,',
  '  onPressedChange,',
  '  onAction,',
  '  className = "",',
  '  style,',
  '}: EcmdBrushedSteelButtonProps) {',
  '  const rootRef = useRef<HTMLDivElement | null>(null);',
  '  const resolvedId = elementId || id || undefined;',
  '  const effectiveMomentary =',
  '    buttonMode === "momentary" ||',
  '    (buttonMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));',
  '',
  '  const [internalActive, setInternalActive] = useState(defaultPressed);',
  '  const isControlled = typeof pressed === "boolean";',
  '  const active = effectiveMomentary ? false : isControlled ? pressed : internalActive;',
  '',
  '  function clearSelectionAndFocus(btnEl?: HTMLButtonElement | null) {',
  '    const root = rootRef.current;',
  '    if (root) {',
  '      root.setAttribute("data-ecmd-selected", "false");',
  '    }',
  '    if (btnEl) {',
  '      btnEl.setAttribute("data-ecmd-selected", "false");',
  '      btnEl.setAttribute("aria-pressed", "false");',
  '      btnEl.classList.remove("active", "is-pressed");',
  '      btnEl.blur();',
  '    }',
  '  }',
  '',
  '  function handleClick(e: MouseEvent<HTMLButtonElement>) {',
  '    const btnEl = e.currentTarget;',
  '    const momentaryNow =',
  '      buttonMode === "momentary" ||',
  '      (buttonMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));',
  '',
  '    if (momentaryNow) {',
  '      if (!isControlled && internalActive) {',
  '        setInternalActive(false);',
  '      }',
  '      onAction?.();',
  '      // Ensure neither selected state nor browser focus background lingers after click',
  '      clearSelectionAndFocus(btnEl);',
  '      if (typeof window !== "undefined") {',
  '        window.requestAnimationFrame(() => clearSelectionAndFocus(btnEl));',
  '      }',
  '      return;',
  '    }',
  '',
  '    const next = !active;',
  '    if (!isControlled) {',
  '      setInternalActive(next);',
  '    }',
  '    onPressedChange?.(next);',
  '    onAction?.();',
  '  }',
  '',
  '  const outerWidth = resolveCssSize(width, "220px");',
  '  const outerHeight = resolveCssSize(height, "35px");',
  '  const hasExplicitPropWidth = outerWidth !== "220px";',
  '',
  '  return (',
  '    <div',
  '      ref={rootRef}',
  '      id={resolvedId}',
  '      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : "toggle"}',
  '      data-ecmd-selected={active ? "true" : "false"}',
  '      className={`ecmd-steel-button-root button-mount ${className}`.trim()}',
  '      style={',
  '        {',
  '          "--button-outer-width": outerWidth,',
  '          "--button-width": "100%",',
  '          "--button-height": outerHeight,',
  '          ...(hasExplicitPropWidth ? { width: outerWidth } : {}),',
  '          ...style,',
  '        } as CSSProperties',
  '      }',
  '    >',
  '      <button',
  '        className="steel-button"',
  '        style={{',
  '          borderWidth: 0,',
  '          boxShadow:',
  '            "0 0.25px 0 #626262, 0 0.5px 0 #333333, 0 14px 22px -8px #000c, 0 4px 6px #0008, inset 0 0.25px 0.25px #fff",',
  '        }}',
  '        type="button"',
  '        data-ecmd-selected={active ? "true" : "false"}',
  '        aria-pressed={effectiveMomentary ? undefined : active}',
  '        onClick={handleClick}',
  '      >',
  '        <span',
  '          className="steel-face"',
  '          style={{',
  '            inset: "0.25px",',
  '            borderRadius: "calc(var(--button-radius) - 0.25px)",',
  '            boxShadow:',
  '              "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80",',
  '          }}',
  '        >',
  '          <span className="button-label">{label}</span>',
  '        </span>',
  '      </button>',
  '    </div>',
  '  );',
  '}',
  '',
  'export default EcmdBrushedSteelButton;',
  ''
].join("\n");
fs.writeFileSync(btnPath, btnCode, "utf8");
console.log("Upgraded EcmdBrushedSteelButton with buttonMode (auto | momentary | toggle) & focus/selection auto-clear!");

// ---------------------------------------------------------------------------
// 3. Also enforce active: false on packageRepWhatsIncluded & packageRepCartButton
//    inside src/lib/ecmdPackagesEngineDom.ts + blur momentary buttons on global click!
// ---------------------------------------------------------------------------
const domEnginePath = path.join(hubDir, "src", "lib", "ecmdPackagesEngineDom.ts");
if (fs.existsSync(domEnginePath)) {
  let domSrc = fs.readFileSync(domEnginePath, "utf8");
  domSrc = domSrc.replace(
    'syncSteelButtonVisual(el, { fallbackLabel: "What\'s Included" })',
    'syncSteelButtonVisual(el, { active: false, fallbackLabel: "What\'s Included" })'
  );
  domSrc = domSrc.replace(
    'syncSteelButtonVisual(el, { fallbackLabel: "Add to Cart" })',
    'syncSteelButtonVisual(el, { active: false, fallbackLabel: "Add to Cart" })'
  );
  fs.writeFileSync(domEnginePath, domSrc, "utf8");
}

// ---------------------------------------------------------------------------
// 4. Register `buttonMode` dropdown & `onAction` event handler on EcmdBrushedSteelButton
//    in src/plasmic-init.ts + global [data-ecmd-btn-mode="momentary"] click listener!
// ---------------------------------------------------------------------------
const initPath = path.join(hubDir, "src", "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8");
if (!initSrc.includes("buttonMode:")) {
  initSrc = initSrc.replace(
    `    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },`,
    `    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    buttonMode: {
      type: "choice",
      options: [
        { value: "auto", label: "Auto (Scope = Toggle, Action = Momentary)" },
        { value: "momentary", label: "Momentary Action (Click & Release — Never Stay Selected)" },
        { value: "toggle", label: "Toggle (Stay Selected Until Clicked Again)" },
      ],
      defaultValue: "auto",
      displayName: "Button Behavior Mode",
    },`
  );
  initSrc = initSrc.replace(
    `    onPressedChange: {
      type: "eventHandler",
      argTypes: [{ name: "pressed", type: "boolean" }],
    },`,
    `    onPressedChange: {
      type: "eventHandler",
      argTypes: [{ name: "pressed", type: "boolean" }],
    },
    onAction: {
      type: "eventHandler",
      argTypes: [],
    },`
  );
  fs.writeFileSync(initPath, initSrc, "utf8");
}

// Add global declarative [data-ecmd-btn-mode="momentary"] handler in EcmdDeviceGlobalContext.tsx for ANY future native button!
const globalCtxPath = path.join(hubDir, "src", "components", "EcmdDeviceGlobalContext.tsx");
let globalCtxSrc = fs.readFileSync(globalCtxPath, "utf8");
if (!globalCtxSrc.includes("data-ecmd-btn-mode")) {
  globalCtxSrc = globalCtxSrc.replace(
    "syncDeclarativeStickToAttributes(doc);",
    `syncDeclarativeStickToAttributes(doc);
    const onMomentaryClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const momEl = target?.closest<HTMLElement>('[data-ecmd-btn-mode="momentary"]');
      if (!momEl) return;
      window.requestAnimationFrame(() => {
        momEl.setAttribute("data-ecmd-selected", "false");
        momEl.setAttribute("aria-pressed", "false");
        const innerBtn = momEl.tagName === "BUTTON" ? momEl : momEl.querySelector<HTMLElement>("button");
        if (innerBtn) {
          innerBtn.setAttribute("data-ecmd-selected", "false");
          innerBtn.setAttribute("aria-pressed", "false");
          innerBtn.blur();
        }
        momEl.blur();
      });
    };
    doc.addEventListener("click", onMomentaryClick);`
  );
  globalCtxSrc = globalCtxSrc.replace(
    "return () => obs.disconnect();",
    "return () => {\n      obs.disconnect();\n      doc.removeEventListener(\"click\", onMomentaryClick);\n    };"
  );
  fs.writeFileSync(globalCtxPath, globalCtxSrc, "utf8");
}

console.log("Installed Momentary Action button mode + auto-detection for packageRepWhatsIncluded & packageRepCartButton + global HTML hook!");
