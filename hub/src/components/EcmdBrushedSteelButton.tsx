import { useState, type CSSProperties } from "react";
import "../styles/ecmd-brushed-steel-button.css";

export interface EcmdBrushedSteelButtonProps {
  label?: string;
  width?: number;
  height?: number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
}

export function EcmdBrushedSteelButton({
  label = "Exterior",
  width = 220,
  height = 35,
  pressed,
  defaultPressed = false,
  onPressedChange,
  className = "",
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

  return (
    <div
      className={`ecmd-steel-button-root button-mount ${className}`.trim()}
      style={
        {
          "--button-width": `${width}px`,
          "--button-height": `${height}px`,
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
