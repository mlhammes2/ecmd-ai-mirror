import React, { useEffect, useState } from "react";
import type { StickToAlign, StickToMode, StickToSide } from "../lib/ecmdStickTo";

export function EcmdStickToHelperModal() {
  const [open, setOpen] = useState(false);
  const [targetPreset, setTargetPreset] = useState<"siteFooter" | "header" | "custom">("siteFooter");
  const [customTarget, setCustomTarget] = useState("vehicleSelectionBox");
  const [side, setSide] = useState<StickToSide>("above");
  const [align, setAlign] = useState<StickToAlign>("right");
  const [gap, setGap] = useState<number>(0);
  const [mode, setMode] = useState<StickToMode>("fixed-relative");
  const [copiedKey, setCopiedKey] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onOpenEvt = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("ecmd-open-stick-helper", onOpenEvt);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ecmd-open-stick-helper", onOpenEvt);
    };
  }, []);

  if (!open) return null;

  const resolvedTarget = targetPreset === "custom" ? (customTarget.trim() || "siteFooter") : targetPreset;
  const singleAttrShorthand =
    side === "above" && gap === 0 && resolvedTarget === "siteFooter" && align === "keep"
      ? "siteFooter"
      : align === "keep" ? `${side}:${resolvedTarget}:${gap}` : `${side}:${resolvedTarget}:${align}:${gap}`;

  const copyText = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(label);
      window.setTimeout(() => setCopiedKey(""), 1600);
    } catch {}
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => setOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        backgroundColor: "rgba(2, 6, 23, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(460px, 100%)",
          background: "#0B1520",
          color: "#F8FAFC",
          border: "1px solid #14B8A6",
          borderRadius: 14,
          padding: 20,
          boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "#5EEAD4" }}>
              HTML ATTRIBUTE BUILDER (ALT + SHIFT + S)
            </div>
            <h3 style={{ margin: "3px 0 0", fontSize: 17, fontWeight: 800 }}>
              Stick-To Dropdown Picker
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{ background: "transparent", border: "1px solid #334155", color: "#CBD5E1", borderRadius: 7, padding: "4px 9px", cursor: "pointer", fontWeight: 700 }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: "grid", gap: 10, fontSize: 12 }}>
          <label style={{ display: "grid", gap: 4 }}>
            <span style={{ color: "#94A3B8", fontWeight: 600 }}>1. Stick Target Element</span>
            <select
              value={targetPreset}
              onChange={(e) => {
                const v = e.target.value as "siteFooter" | "header" | "custom";
                setTargetPreset(v);
                if (v === "header") setSide("below");
                if (v === "siteFooter") setSide("above");
              }}
              style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}
            >
              <option value="siteFooter">Site Footer (siteFooter)</option>
              <option value="header">Site Header (header)</option>
              <option value="custom">Custom Element ID...</option>
            </select>
          </label>

          {targetPreset === "custom" && (
            <input
              type="text"
              value={customTarget}
              onChange={(e) => setCustomTarget(e.target.value)}
              placeholder="Enter target HTML id (without #)"
              style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}
            />
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 110px", gap: 10 }}>
            <label style={{ display: "grid", gap: 4 }}>
              <span style={{ color: "#94A3B8", fontWeight: 600 }}>2. Side (Dropdown)</span>
              <select
                value={side}
                onChange={(e) => setSide(e.target.value as StickToSide)}
                style={{ background: "#060D14", color: "#5EEAD4", fontWeight: 700, border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}
              >
                <option value="above">Just Above ("above")</option>
                <option value="below">Just Below ("below")</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4 }}>
              <span style={{ color: "#94A3B8", fontWeight: 600 }}>3. Gap (px)</span>
              <input
                type="number"
                value={gap}
                onChange={(e) => setGap(Number(e.target.value) || 0)}
                style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}
              />
            </label>
          </div>

          <label style={{ display: "grid", gap: 4 }}>
            <span style={{ color: "#94A3B8", fontWeight: 600 }}>4. Horizontal Dock (No 100% Wrapper Needed!)</span>
            <select
              value={align}
              onChange={(e) => setAlign(e.target.value as StickToAlign)}
              style={{ background: "#060D14", color: "#5EEAD4", fontWeight: 700, border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13, marginBottom: 6 }}
            >
              <option value="right">Dock Far Right ("right")</option>
              <option value="center">Center ("center")</option>
              <option value="left">Dock Far Left ("left")</option>
              <option value="keep">Keep Plasmic Parent Alignment ("keep")</option>
            </select>
          </label>
          <label style={{ display: "grid", gap: 4 }}>
            <span style={{ color: "#94A3B8", fontWeight: 600 }}>5. Attachment Mode</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as StickToMode)}
              style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}
            >
              <option value="fixed-relative">Track Fixed/Sticky Target (fixed-relative)</option>
              <option value="sticky-relative">Sticky in Scroll Flow (sticky-relative)</option>
              <option value="flow-flush">Flush Margin Only (flow-flush)</option>
            </select>
          </label>
        </div>

        <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: "#060D14", border: "1px solid #1E293B" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#14B8A6", marginBottom: 6 }}>
            SINGLE-ATTRIBUTE SHORTHAND (Auto-creates side + gap in DOM!)
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
            <code style={{ fontSize: 12, color: "#E2E8F0" }}>Name: <strong>data-ecmd-stick-to</strong></code>
            <button
              type="button"
              onClick={() => copyText("name", "data-ecmd-stick-to")}
              style={{ background: "#1E293B", color: "#5EEAD4", border: "1px solid #334155", borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
            >
              {copiedKey === "name" ? "✓ Copied!" : "Copy Name"}
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <code style={{ fontSize: 12, color: "#5EEAD4" }}>Value: <strong>{singleAttrShorthand}</strong></code>
            <button
              type="button"
              onClick={() => copyText("val", singleAttrShorthand)}
              style={{ background: "#0D9488", color: "#FFFFFF", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
            >
              {copiedKey === "val" ? "✓ Copied!" : "Copy Value"}
            </button>
          </div>
          <div style={{ fontSize: 11, color: "#64748B", marginTop: 8 }}>
            Only 1 HTML attribute needed — <code>data-ecmd-stick-side="{side}"</code> &amp; <code>data-ecmd-stick-gap="{gap}"</code> are auto-injected!
          </div>
        </div>
      </div>
    </div>
  );
}
