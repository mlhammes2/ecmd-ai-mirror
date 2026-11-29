import { useState, useRef, type CSSProperties, type MouseEvent } from "react";
import "../styles/ecmd-brushed-steel-button.css";

export type EcmdButtonMode = "auto" | "toggle" | "momentary";

export interface EcmdBrushedSteelButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  buttonMode?: EcmdButtonMode;
  width?: string | number;
  height?: string | number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  onAction?: () => void;
  className?: string;
  style?: CSSProperties;
}

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['\u2019]?s\s+included\??|add\s+to\s+cart|book\s+now|checkout|continue|submit|save|close|cancel)$/i;

function resolveCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? `${val}px` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/^\d+(\.\d+)?$/.test(trimmed)) return `${trimmed}px`;
    if (trimmed.toLowerCase() === "stretch") return "100%";
    return trimmed;
  }
  return fallback;
}

function isAutoMomentary(resolvedId?: string, label?: string, rootEl?: HTMLElement | null): boolean {
  if (resolvedId && MOMENTARY_ID_PATTERN.test(resolvedId.trim())) return true;
  if (label && MOMENTARY_LABEL_PATTERN.test(label.trim())) return true;
  if (rootEl) {
    const modeAttr = (rootEl.getAttribute("data-ecmd-btn-mode") || "").trim().toLowerCase();
    if (modeAttr === "momentary" || modeAttr === "action") return true;
    const actionAttr = (rootEl.getAttribute("data-ecmd-action") || "").trim();
    if (actionAttr) return true;
  }
  return false;
}

export function EcmdBrushedSteelButton({
  id,
  elementId,
  label = "Exterior",
  buttonMode = "auto",
  width = "220px",
  height = "35px",
  pressed,
  defaultPressed = false,
  onPressedChange,
  onAction,
  className = "",
  style,
}: EcmdBrushedSteelButtonProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;
  const effectiveMomentary =
    buttonMode === "momentary" ||
    (buttonMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

  const [internalActive, setInternalActive] = useState(defaultPressed);
  const isControlled = typeof pressed === "boolean";
  const active = effectiveMomentary ? false : isControlled ? pressed : internalActive;

  function clearSelectionAndFocus(btnEl?: HTMLButtonElement | null) {
    const root = rootRef.current;
    if (root) {
      root.setAttribute("data-ecmd-selected", "false");
    }
    if (btnEl) {
      btnEl.setAttribute("data-ecmd-selected", "false");
      btnEl.setAttribute("aria-pressed", "false");
      btnEl.classList.remove("active", "is-pressed");
      btnEl.blur();
    }
  }

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const btnEl = e.currentTarget;
    const momentaryNow =
      buttonMode === "momentary" ||
      (buttonMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

    if (momentaryNow) {
      if (!isControlled && internalActive) {
        setInternalActive(false);
      }
      onAction?.();
      // Ensure neither selected state nor browser focus background lingers after click
      clearSelectionAndFocus(btnEl);
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => clearSelectionAndFocus(btnEl));
      }
      return;
    }

    const next = !active;
    if (!isControlled) {
      setInternalActive(next);
    }
    onPressedChange?.(next);
    onAction?.();
  }

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  const hasExplicitPropWidth = outerWidth !== "220px";

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : "toggle"}
      data-ecmd-selected={active ? "true" : "false"}
      className={`ecmd-steel-button-root button-mount ${className}`.trim()}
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
      <button
        className="steel-button"
        style={{
          borderWidth: 0,
          boxShadow:
            "0 0.25px 0 #626262, 0 0.5px 0 #333333, 0 14px 22px -8px #000c, 0 4px 6px #0008, inset 0 0.25px 0.25px #fff",
        }}
        type="button"
        data-ecmd-selected={active ? "true" : "false"}
        aria-pressed={effectiveMomentary ? undefined : active}
        onClick={handleClick}
      >
        <span
          className="steel-face"
          style={{
            inset: "0.25px",
            borderRadius: "calc(var(--button-radius) - 0.25px)",
            boxShadow:
              "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80",
          }}
        >
          <span className="button-label">{label}</span>
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedSteelButton;
