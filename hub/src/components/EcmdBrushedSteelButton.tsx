import { useState, type CSSProperties } from "react";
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
        aria-pressed={active}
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
