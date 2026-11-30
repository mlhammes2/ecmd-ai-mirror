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

interface PopupBoxRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface PersistedShellPopupUI {
  hasMoved: boolean;
  box: PopupBoxRect;
}

const STORAGE_PREFIX = "ecmd_shell_groups_popup_v1:";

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

function emitPopupValue(props: any, nextObj: Record<string, any>) {
  if (typeof props?.updateValue === "function") {
    props.updateValue(nextObj);
  }
  if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) {
    props.onChange(nextObj);
  }
}

function clampPopupBox(box: PopupBoxRect, minW: number, minH: number, docWin: Window): PopupBoxRect {
  const vw = docWin.innerWidth || 1280;
  const vh = docWin.innerHeight || 800;
  const width = Math.max(minW, Math.min(box.width, Math.max(minW, vw - 16)));
  const height = Math.max(minH, Math.min(box.height, Math.max(minH, vh - 16)));
  const left = Math.max(4, Math.min(box.left, Math.max(4, vw - 80)));
  const top = Math.max(4, Math.min(box.top, Math.max(4, vh - 48)));
  return { top, left, width, height };
}

function loadPopupUI(storageKey: string, fallback: PopupBoxRect, minW: number, minH: number, docWin: Window): PersistedShellPopupUI {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.box && typeof parsed.box.width === "number" && typeof parsed.box.height === "number") {
        return {
          hasMoved: Boolean(parsed.hasMoved),
          box: clampPopupBox(parsed.box, minW, minH, docWin),
        };
      }
    }
  } catch {}
  return { hasMoved: false, box: clampPopupBox(fallback, minW, minH, docWin) };
}

function savePopupUI(storageKey: string, next: PersistedShellPopupUI): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(next));
  } catch {}
}

function useGroupsStyleWindow(storageKey: string, open: boolean, fallback: PopupBoxRect, minW = 320, minH = 210) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const initialLoaded = loadPopupUI(
    storageKey,
    fallback,
    minW,
    minH,
    typeof window !== "undefined" ? window : ({} as Window)
  );
  const [box, setBox] = useState<PopupBoxRect>(initialLoaded.box);
  const hasMovedRef = useRef<boolean>(initialLoaded.hasMoved);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const docWin = hostRef.current?.ownerDocument?.defaultView || popupRef.current?.ownerDocument?.defaultView || window;
    const loaded = loadPopupUI(storageKey, fallback, minW, minH, docWin);
    hasMovedRef.current = loaded.hasMoved;
    setBox(loaded.box);
  }, [open, storageKey, minW, minH]);

  useEffect(() => {
    if (!open) return;
    savePopupUI(storageKey, { hasMoved: hasMovedRef.current, box });
  }, [open, storageKey, box]);

  const startHeaderDrag = (e: React.MouseEvent) => {
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
    if (tag === "select" || tag === "option" || tag === "button" || tag === "input" || tag === "label") return;
    e.preventDefault();
    e.stopPropagation();
    hasMovedRef.current = true;
    const doc = popupRef.current?.ownerDocument || document;
    const docWin = doc.defaultView || window;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };
    const onMove = (ev: MouseEvent) => {
      const nextLeft = Math.max(4, Math.min(orig.left + (ev.clientX - startX), docWin.innerWidth - 80));
      const nextTop = Math.max(4, Math.min(orig.top + (ev.clientY - startY), docWin.innerHeight - 48));
      setBox((prev) => ({ ...prev, left: nextLeft, top: nextTop }));
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove, true);
      doc.removeEventListener("mouseup", onUp, true);
    };
    doc.addEventListener("mousemove", onMove, true);
    doc.addEventListener("mouseup", onUp, true);
  };

  const startEdgeResize = (edge: "left" | "right" | "bottom" | "top") => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    hasMovedRef.current = true;
    const doc = popupRef.current?.ownerDocument || document;
    const docWin = doc.defaultView || window;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };
    const onMove = (ev: MouseEvent) => {
      if (edge === "left") {
        const rightEdge = orig.left + orig.width;
        const nextW = Math.max(minW, Math.min(rightEdge - 6, orig.width + (startX - ev.clientX)));
        const nextLeft = Math.max(6, rightEdge - nextW);
        setBox((prev) => ({ ...prev, left: nextLeft, width: nextW }));
      } else if (edge === "right") {
        const maxW = docWin.innerWidth - orig.left - 6;
        const nextW = Math.max(minW, Math.min(maxW, orig.width + (ev.clientX - startX)));
        setBox((prev) => ({ ...prev, width: nextW }));
      } else if (edge === "bottom") {
        const maxH = docWin.innerHeight - orig.top - 6;
        const nextH = Math.max(minH, Math.min(maxH, orig.height + (ev.clientY - startY)));
        setBox((prev) => ({ ...prev, height: nextH }));
      } else if (edge === "top") {
        const bottomEdge = orig.top + orig.height;
        const nextH = Math.max(minH, Math.min(bottomEdge - 6, orig.height + (startY - ev.clientY)));
        const nextTop = Math.max(6, bottomEdge - nextH);
        setBox((prev) => ({ ...prev, top: nextTop, height: nextH }));
      }
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove, true);
      doc.removeEventListener("mouseup", onUp, true);
    };
    doc.addEventListener("mousemove", onMove, true);
    doc.addEventListener("mouseup", onUp, true);
  };

  return { hostRef, popupRef, box, startHeaderDrag, startEdgeResize };
}

function renderGroupsFloatingWindow(opts: {
  open: boolean;
  onClose: () => void;
  title: string;
  badge?: string;
  popupRef: React.RefObject<HTMLDivElement | null>;
  box: PopupBoxRect;
  minW: number;
  minH: number;
  startHeaderDrag: (e: React.MouseEvent) => void;
  startEdgeResize: (edge: "left" | "right" | "bottom" | "top") => (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  if (!opts.open) return null;
  return (
    <div
      ref={opts.popupRef}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: `${opts.box.top}px`,
        left: `${opts.box.left}px`,
        width: `${opts.box.width}px`,
        height: `${opts.box.height}px`,
        minWidth: `${opts.minW}px`,
        minHeight: `${opts.minH}px`,
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
        color: "#0F172A",
        borderRadius: "12px",
        boxShadow: "0 22px 54px rgba(15, 23, 42, 0.34), 0 0 0 1px rgba(148, 163, 184, 0.42)",
        zIndex: 2147483550,
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: "12px",
        userSelect: "text",
      }}
    >
      <div
        title="Drag top edge to resize height"
        onMouseDown={opts.startEdgeResize("top")}
        style={{ position: "absolute", top: "-4px", left: "12px", right: "12px", height: "8px", cursor: "ns-resize", zIndex: 20 }}
      />
      <div
        onMouseDown={opts.startHeaderDrag}
        title="Drag header bar to move window"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          padding: "10px 12px 9px",
          borderBottom: "1px solid #E2E8F0",
          background: "#F8FAFC",
          borderRadius: "12px 12px 0 0",
          cursor: "grab",
          userSelect: "none",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
          <span style={{ fontSize: "11px", fontWeight: 800, color: "#0F766E", letterSpacing: "0.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {opts.title}
          </span>
          {opts.badge && (
            <span style={{ fontSize: "9.5px", fontWeight: 700, color: "#475569", background: "#E2E8F0", padding: "1px 6px", borderRadius: "999px", flexShrink: 0 }}>
              {opts.badge}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={opts.onClose}
          style={{
            border: "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#0F172A",
            borderRadius: "6px",
            padding: "3px 8px",
            fontSize: "11px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: "10px 14px 16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px", userSelect: "text" }}>
        {opts.children}
      </div>
      <div title="Drag left edge to resize width" onMouseDown={opts.startEdgeResize("left")} style={{ position: "absolute", top: "14px", bottom: "14px", left: "-4px", width: "8px", cursor: "ew-resize", zIndex: 22 }} />
      <div title="Drag right edge to resize width" onMouseDown={opts.startEdgeResize("right")} style={{ position: "absolute", top: "14px", bottom: "14px", right: "-4px", width: "8px", cursor: "ew-resize", zIndex: 22 }} />
      <div title="Drag bottom edge to resize height" onMouseDown={opts.startEdgeResize("bottom")} style={{ position: "absolute", bottom: "-4px", left: "14px", right: "14px", height: "8px", cursor: "ns-resize", zIndex: 22 }} />
    </div>
  );
}

const triggerBtnStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "5px 9px",
  borderRadius: "6px",
  border: "1px solid #CBD5E1",
  background: "#F8FAFC",
  color: "#0F172A",
  fontSize: "11.5px",
  fontWeight: 600,
  cursor: "pointer",
};

const fieldLabelStyle: React.CSSProperties = { display: "grid", gap: 3, fontSize: 11, fontWeight: 600, color: "#334155" };
const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "4px 8px",
  fontSize: "11.5px",
  borderRadius: "6px",
  border: "1px solid #CBD5E1",
  background: "#F8FAFC",
  color: "#0F172A",
  outline: "none",
};

export function EcmdShellPositionPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 326;
  const minH = 225;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("placement", open, { top: 84, left: 460, width: 346, height: 245 }, minW, minH);
  const parsed = parseVal<ShellPositionConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellPositionConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellPositionConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Placement &amp; Anchor</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Placement & Anchor",
        badge: "Shell",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <label style={fieldLabelStyle}>Mode
              <select value={cur.placementMode ?? "centered"} onChange={(e) => update({ placementMode: e.target.value as ShellPlacementMode })} style={inputStyle}>
                <option value="centered">Centered Dialog</option>
                <option value="near-trigger">Open Next to Trigger</option>
              </select>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Side
                <select value={cur.side ?? "auto"} onChange={(e) => update({ side: e.target.value as ShellAnchorSide })} style={inputStyle}>
                  <option value="auto">Auto</option>
                  <option value="above">Above</option>
                  <option value="below">Below</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Align
                <select value={cur.align ?? "center"} onChange={(e) => update({ align: e.target.value as ShellAnchorAlign })} style={inputStyle}>
                  <option value="center">Center</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
              <label style={fieldLabelStyle}>Gap (px)<input type="number" value={cur.gapPx ?? 8} onChange={(e) => update({ gapPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Offset X<input type="number" value={cur.offsetX ?? 0} onChange={(e) => update({ offsetX: Number(e.target.value) || 0 })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Offset Y<input type="number" value={cur.offsetY ?? 0} onChange={(e) => update({ offsetY: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellCardFramePopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 326;
  const minH = 260;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("cardFrame", open, { top: 110, left: 460, width: 346, height: 295 }, minW, minH);
  const parsed = parseVal<ShellCardFrameConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellCardFrameConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellCardFrameConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  const groupOptions = getEcmdGroupChoiceOptions(props.contextValues);
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Card Frame &amp; Colors</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Card Frame & Colors",
        badge: "Shell",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Max Width<input type="text" value={String(cur.maxWidth ?? "94vw")} onChange={(e) => update({ maxWidth: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Max Height<input type="text" value={String(cur.maxHeight ?? "86dvh")} onChange={(e) => update({ maxHeight: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Padding<input type="text" value={String(cur.padding ?? "18px")} onChange={(e) => update({ padding: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Corner Radius<input type="text" value={String(cur.borderRadius ?? "14px")} onChange={(e) => update({ borderRadius: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Background<input type="text" value={String(cur.cardBackground ?? "rgba(11, 21, 32, 0.94)")} onChange={(e) => update({ cardBackground: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Border Color<input type="text" value={String(cur.cardBorderColor ?? "rgba(20, 184, 166, 0.35)")} onChange={(e) => update({ cardBorderColor: e.target.value })} style={inputStyle} /></label>
            </div>
            <label style={fieldLabelStyle}>Theme Group
              <select value={cur.themeGroup ?? "none"} onChange={(e) => update({ themeGroup: e.target.value })} style={inputStyle}>
                {groupOptions.map((opt: any) => {
                  const val = typeof opt === "string" ? opt : opt.value;
                  const lbl = typeof opt === "string" ? opt : opt.label;
                  return <option key={val} value={val}>{lbl}</option>;
                })}
              </select>
            </label>
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellBackdropPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 326;
  const minH = 265;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("backdrop", open, { top: 136, left: 460, width: 346, height: 300 }, minW, minH);
  const parsed = parseVal<ShellBackdropDismissConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellBackdropDismissConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellBackdropDismissConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Backdrop &amp; Close</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Backdrop & Close",
        badge: "Shell",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.dimBackdrop ?? true} onChange={(e) => update({ dimBackdrop: e.target.checked })} /> Dim Page Behind Modal
            </label>
            <label style={fieldLabelStyle}>Dim Opacity (01)<input type="number" step="0.05" min="0" max="1" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Number(e.target.value) })} style={inputStyle} /></label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.blurBackdrop ?? false} onChange={(e) => update({ blurBackdrop: e.target.checked })} /> Blur Page Behind Modal
            </label>
            <label style={fieldLabelStyle}>Backdrop Blur (px)<input type="number" min="0" max="40" value={cur.backdropBlurPx ?? 4} onChange={(e) => update({ backdropBlurPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.closeOnBackdropClick ?? true} onChange={(e) => update({ closeOnBackdropClick: e.target.checked })} /> Close on Backdrop Click
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.closeOnEscape ?? true} onChange={(e) => update({ closeOnEscape: e.target.checked })} /> Close on Escape
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer" }}>
              <input type="checkbox" checked={cur.showCloseButton ?? true} onChange={(e) => update({ showCloseButton: e.target.checked })} /> Show Corner ✕ Button
            </label>
          </>
        ),
      })}
    </div>
  );
}
