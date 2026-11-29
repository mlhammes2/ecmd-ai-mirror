import React, { useEffect, useRef, useState } from "react";
import { getEcmdGroupChoiceOptions } from "./EcmdDynamicGroupManager";
import type {
  ShellAnchorAlign,
  ShellAnchorSide,
  ShellBackdropDismissConfig,
  ShellCardFrameConfig,
  ShellPlacementMode,
  ShellPositionConfig,
} from "./EcmdModalShell";

function parseVal<T extends object>(raw: any): Partial<T> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Partial<T>;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return p && typeof p === "object" ? (p as Partial<T>) : {};
    } catch {}
  }
  return {};
}

function clampOffset(x: number, y: number, cardW = 390, cardH = 340): { x: number; y: number } {
  if (typeof window === "undefined") return { x, y };
  const pad = 12;
  const maxX = Math.max(pad, window.innerWidth - cardW - pad);
  const maxY = Math.max(pad, window.innerHeight - cardH - pad);
  return {
    x: Math.max(pad, Math.min(x, maxX)),
    y: Math.max(pad, Math.min(y, maxY)),
  };
}

function useDraggablePopup(open: boolean, initialX = 520, initialY = 96) {
  const [pos, setPos] = useState<{ x: number; y: number }>(() =>
    clampOffset(initialX, initialY)
  );
  const cardRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: initialX, origY: initialY });

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const rect = cardRef.current?.getBoundingClientRect();
    const defaultLeft = rect ? rect.left : Math.max(16, window.innerWidth - 820);
    const defaultTop = rect ? rect.top : initialY;
    setPos(clampOffset(defaultLeft, defaultTop, rect?.width || 390, rect?.height || 340));
  }, [open, initialY]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onMove = (e: PointerEvent) => {
      if (!dragState.current.active) return;
      const nextX = dragState.current.origX + (e.clientX - dragState.current.startX);
      const nextY = dragState.current.origY + (e.clientY - dragState.current.startY);
      const rect = cardRef.current?.getBoundingClientRect();
      setPos(clampOffset(nextX, nextY, rect?.width || 390, rect?.height || 340));
    };
    const onUp = () => {
      dragState.current.active = false;
    };
    const onResize = () => {
      const rect = cardRef.current?.getBoundingClientRect();
      setPos((prev) => clampOffset(prev.x, prev.y, rect?.width || 390, rect?.height || 340));
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const onHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement)?.closest("button")) return;
    e.preventDefault();
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
  };

  return { pos, cardRef, onHeaderPointerDown };
}

function getFloatingCardStyle(pos: { x: number; y: number }): React.CSSProperties {
  return {
    position: "fixed",
    left: `${pos.x}px`,
    top: `${pos.y}px`,
    zIndex: 99999,
    width: "min(390px, calc(100vw - 24px))",
    maxHeight: "82dvh",
    overflowY: "auto",
    backgroundColor: "#0B1520",
    color: "#F8FAFC",
    border: "1px solid #14B8A6",
    borderRadius: 12,
    padding: 14,
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
    fontFamily: "Inter, system-ui, sans-serif",
  };
}

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 8,
  paddingBottom: 10,
  marginBottom: 12,
  borderBottom: "1px solid #1E293B",
  cursor: "grab",
  touchAction: "none",
  userSelect: "none",
};

const closeBtnStyle: React.CSSProperties = {
  background: "#0F172A",
  border: "1px solid #334155",
  color: "#CBD5E1",
  borderRadius: 6,
  padding: "2px 8px",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
};

const fieldLabelStyle: React.CSSProperties = {
  display: "grid",
  gap: 4,
  fontSize: 11,
  fontWeight: 600,
  color: "#94A3B8",
};

const inputStyle: React.CSSProperties = {
  background: "#060D14",
  color: "#F8FAFC",
  border: "1px solid #334155",
  borderRadius: 7,
  padding: "6px 9px",
  fontSize: 12,
};

export function EcmdShellPositionPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { pos, cardRef, onHeaderPointerDown } = useDraggablePopup(open, 520, 96);
  const cur = parseVal<ShellPositionConfig>(props.value);
  const update = (patch: Partial<ShellPositionConfig>) => {
    props.onChange?.({ ...cur, ...patch });
  };
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ width: "100%", background: "#1E293B", color: "#5EEAD4", border: "1px solid #334155", borderRadius: 6, padding: "6px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
        {open ? "✓ Placement Popup Open (Drag Header)" : "⚙ Configure Placement & Anchor..."}
      </button>
      {open && (
        <div ref={cardRef} style={getFloatingCardStyle(pos)}>
          <div style={headerStyle} onPointerDown={onHeaderPointerDown}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", color: "#14B8A6" }}>DRAG TO MOVE · NO DIM</div>
              <strong style={{ fontSize: 13, color: "#5EEAD4" }}>Placement & Trigger Anchor</strong>
            </div>
            <button type="button" onClick={() => setOpen(false)} style={closeBtnStyle}>✕</button>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            <label style={fieldLabelStyle}>Mode
              <select value={cur.placementMode ?? "centered"} onChange={(e) => update({ placementMode: e.target.value as ShellPlacementMode })} style={inputStyle}>
                <option value="centered">Centered Dialog</option>
                <option value="near-trigger">Open Next to Trigger</option>
              </select>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Anchor Side
                <select value={cur.side ?? "auto"} onChange={(e) => update({ side: e.target.value as ShellAnchorSide })} style={inputStyle}>
                  <option value="auto">Auto (Best Fit)</option>
                  <option value="above">Above Trigger</option>
                  <option value="below">Below Trigger</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Anchor Align
                <select value={cur.align ?? "center"} onChange={(e) => update({ align: e.target.value as ShellAnchorAlign })} style={inputStyle}>
                  <option value="center">Center</option>
                  <option value="left">Align Left</option>
                  <option value="right">Align Right</option>
                </select>
              </label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Gap (px)<input type="number" value={cur.gapPx ?? 8} onChange={(e) => update({ gapPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Offset X (px)<input type="number" value={cur.offsetX ?? 0} onChange={(e) => update({ offsetX: Number(e.target.value) || 0 })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Offset Y (px)<input type="number" value={cur.offsetY ?? 0} onChange={(e) => update({ offsetY: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function EcmdShellCardFramePopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { pos, cardRef, onHeaderPointerDown } = useDraggablePopup(open, 520, 128);
  const cur = parseVal<ShellCardFrameConfig>(props.value);
  const update = (patch: Partial<ShellCardFrameConfig>) => {
    props.onChange?.({ ...cur, ...patch });
  };
  const groupOptions = getEcmdGroupChoiceOptions(props.contextValues);
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ width: "100%", background: "#1E293B", color: "#5EEAD4", border: "1px solid #334155", borderRadius: 6, padding: "6px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
        {open ? "✓ Card Frame Popup Open (Drag Header)" : "🎨 Configure Card Frame & Colors..."}
      </button>
      {open && (
        <div ref={cardRef} style={getFloatingCardStyle(pos)}>
          <div style={headerStyle} onPointerDown={onHeaderPointerDown}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", color: "#14B8A6" }}>DRAG TO MOVE · NO DIM</div>
              <strong style={{ fontSize: 13, color: "#5EEAD4" }}>Card Frame, Limits & Colors</strong>
            </div>
            <button type="button" onClick={() => setOpen(false)} style={closeBtnStyle}>✕</button>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Max Width (px/%/vw)<input type="text" value={String(cur.maxWidth ?? "94vw")} onChange={(e) => update({ maxWidth: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Max Height (vh/dvh/px)<input type="text" value={String(cur.maxHeight ?? "86dvh")} onChange={(e) => update({ maxHeight: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Padding (px/rem)<input type="text" value={String(cur.padding ?? "18px")} onChange={(e) => update({ padding: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Corner Radius (px/%)<input type="text" value={String(cur.borderRadius ?? "14px")} onChange={(e) => update({ borderRadius: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Card Background<input type="text" value={String(cur.cardBackground ?? "rgba(11, 21, 32, 0.94)")} onChange={(e) => update({ cardBackground: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Border Color<input type="text" value={String(cur.cardBorderColor ?? "rgba(20, 184, 166, 0.35)")} onChange={(e) => update({ cardBorderColor: e.target.value })} style={inputStyle} /></label>
            </div>
            <label style={fieldLabelStyle}>Site Theme Group
              <select value={cur.themeGroup ?? "none"} onChange={(e) => update({ themeGroup: e.target.value })} style={inputStyle}>
                {groupOptions.map((opt: any) => {
                  const val = typeof opt === "string" ? opt : opt.value;
                  const lbl = typeof opt === "string" ? opt : opt.label;
                  return <option key={val} value={val}>{lbl}</option>;
                })}
              </select>
            </label>
          </div>
        </div>
      )}
    </>
  );
}

export function EcmdShellBackdropPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const { pos, cardRef, onHeaderPointerDown } = useDraggablePopup(open, 520, 160);
  const cur = parseVal<ShellBackdropDismissConfig>(props.value);
  const update = (patch: Partial<ShellBackdropDismissConfig>) => {
    props.onChange?.({ ...cur, ...patch });
  };
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ width: "100%", background: "#1E293B", color: "#5EEAD4", border: "1px solid #334155", borderRadius: 6, padding: "6px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
        {open ? "✓ Backdrop Popup Open (Drag Header)" : "🌫 Configure Backdrop & Close Rules..."}
      </button>
      {open && (
        <div ref={cardRef} style={getFloatingCardStyle(pos)}>
          <div style={headerStyle} onPointerDown={onHeaderPointerDown}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", color: "#14B8A6" }}>DRAG TO MOVE · NO DIM</div>
              <strong style={{ fontSize: 13, color: "#5EEAD4" }}>Backdrop & Close Behavior</strong>
            </div>
            <button type="button" onClick={() => setOpen(false)} style={closeBtnStyle}>✕</button>
          </div>
          <div style={{ display: "grid", gap: 8, fontSize: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={cur.dimBackdrop ?? true} onChange={(e) => update({ dimBackdrop: e.target.checked })} /> Dim Page Behind Modal
            </label>
            <label style={fieldLabelStyle}>Dim Opacity (0 to 1)<input type="number" step="0.05" min="0" max="1" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Number(e.target.value) })} style={inputStyle} /></label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={cur.blurBackdrop ?? false} onChange={(e) => update({ blurBackdrop: e.target.checked })} /> Blur Page Behind Modal
            </label>
            <label style={fieldLabelStyle}>Backdrop Blur (px)<input type="number" min="0" max="40" value={cur.backdropBlurPx ?? 4} onChange={(e) => update({ backdropBlurPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={cur.closeOnBackdropClick ?? true} onChange={(e) => update({ closeOnBackdropClick: e.target.checked })} /> Close on Backdrop Click
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={cur.closeOnEscape ?? true} onChange={(e) => update({ closeOnEscape: e.target.checked })} /> Close on Escape Key
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={cur.showCloseButton ?? true} onChange={(e) => update({ showCloseButton: e.target.checked })} /> Show Corner ✕ Close Button
            </label>
          </div>
        </div>
      )}
    </>
  );
}
