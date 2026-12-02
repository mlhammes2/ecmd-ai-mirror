import React, { useEffect, useRef, useState } from "react";
import { getEcmdGroupChoiceOptions } from "./EcmdDynamicGroupManager";
import type {
  ShellAnchorAlign,
  ShellAnchorSide,
  ShellBackdropDismissConfig,
  ShellCardFrameConfig,
  ShellColorGradientConfig,
  ShellPaddingMapConfig,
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
const HEX_SWATCH_GRID = [
  "#0B1520", "#0F172A", "#1E293B", "#334155", "#64748B", "#CBD5E1", "#F8FAFC", "#FFFFFF",
  "#042F2E", "#115E59", "#0D9488", "#14B8A6", "#5EEAD4", "#99F6E4", "#0EA5E9", "#38BDF8",
  "#1E1B4B", "#3730A3", "#4F46E5", "#818CF8", "#7C2D12", "#EA580C", "#F59E0B", "#10B981",
];
const PADDING_PRESETS = ["0px", "12px", "18px", "24px", "32px"];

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


function parseCssColorToHexAlpha(raw: string | undefined, fallbackHex = "#0B1520"): { hex: string; alpha: number } {
  const s = (raw || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return { hex: s.toUpperCase(), alpha: 1 };
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const exp = "#" + s.slice(1).split("").map((c) => c + c).join("");
    return { hex: exp.toUpperCase(), alpha: 1 };
  }
  const m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (m) {
    const toH = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0").toUpperCase();
    const hex = `#${toH(Number(m[1]))}${toH(Number(m[2]))}${toH(Number(m[3]))}`;
    const alpha = m[4] !== undefined ? Math.max(0, Math.min(1, Number(m[4]))) : 1;
    return { hex, alpha };
  }
  return { hex: fallbackHex.toUpperCase(), alpha: 1 };
}

function hexAlphaToCss(hex: string, alpha: number): string {
  const clean = hex.trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;
  const a = Math.max(0, Math.min(1, Number(alpha.toFixed(2))));
  if (a >= 1) return `#${full.toUpperCase()}`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function shellHexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 200, s: 50, l: 20 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function shellHslToHex(hDeg: number, sPct: number, lPct: number): string {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  const toH = (x: number) => Math.round(Math.max(0, Math.min(255, x * 255))).toString(16).padStart(2, "0").toUpperCase();
  return `#${toH(r)}${toH(g)}${toH(b)}`;
}

function ShellColorPickerPopupField({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  onChange: (nextCssColor: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const parsed = parseCssColorToHexAlpha(value || fallback, parseCssColorToHexAlpha(fallback).hex);
  const hsl = shellHexToHsl(parsed.hex);
  const [hueKeep, setHueKeep] = useState(hsl.h);
  const effHue = hsl.s === 0 ? hueKeep : hsl.h;

  const commitHexAlpha = (nextHex: string, nextAlpha: number) => {
    onChange(hexAlphaToCss(nextHex, nextAlpha));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: "#334155" }}>{label}</span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 7,
          padding: "4px 7px",
          borderRadius: 6,
          border: open ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
          background: "#FFFFFF",
          color: "#0F172A",
          fontSize: 11,
          cursor: "pointer",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span
            style={{
              width: 20,
              height: 16,
              borderRadius: 4,
              border: "1px solid rgba(15,23,42,0.25)",
              background: value || fallback,
              flexShrink: 0,
            }}
          />
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {parsed.hex} · {Math.round(parsed.alpha * 100)}%
          </span>
        </span>
        <span style={{ fontSize: 9.5, fontWeight: 700, color: "#0F766E", flexShrink: 0 }}>{open ? "Done" : "Pick"}</span>
      </button>

      {open && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          style={{
            border: "1px solid #0D9488",
            borderRadius: 8,
            padding: 8,
            background: "#F8FAFC",
            display: "flex",
            flexDirection: "column",
            gap: 7,
            boxShadow: "0 10px 26px rgba(15, 23, 42, 0.16)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="color"
              value={parsed.hex}
              onChange={(e) => commitHexAlpha(e.target.value.toUpperCase(), parsed.alpha)}
              style={{ width: 32, height: 26, padding: 0, border: "1px solid #CBD5E1", borderRadius: 5, cursor: "pointer", flexShrink: 0 }}
            />
            <input
              type="text"
              value={value ?? fallback}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={{ ...inputStyle, fontFamily: "ui-monospace, monospace", fontSize: 11 }}
            />
          </div>

          <div style={{ display: "grid", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
              <span>Color Hue</span>
              <span style={{ fontFamily: "ui-monospace, monospace" }}>{effHue}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={effHue}
              onChange={(e) => {
                const nh = Number(e.target.value);
                setHueKeep(nh);
                const ns = hsl.s < 8 ? 65 : hsl.s;
                const nl = hsl.l < 8 || hsl.l > 94 ? 50 : hsl.l;
                commitHexAlpha(shellHslToHex(nh, ns, nl), parsed.alpha);
              }}
              style={{
                width: "100%",
                height: 10,
                borderRadius: 999,
                background: "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
                cursor: "pointer",
                margin: 0,
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div style={{ display: "grid", gap: 2 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
                <span>Saturation</span>
                <span>{hsl.s}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={hsl.s}
                onChange={(e) => commitHexAlpha(shellHslToHex(effHue, Number(e.target.value), hsl.l), parsed.alpha)}
                style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
              />
            </div>
            <div style={{ display: "grid", gap: 2 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
                <span>Lightness</span>
                <span>{hsl.l}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={98}
                value={hsl.l}
                onChange={(e) => commitHexAlpha(shellHslToHex(effHue, hsl.s, Number(e.target.value)), parsed.alpha)}
                style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: "#475569" }}>
              <span>Opacity</span>
              <span style={{ fontFamily: "ui-monospace, monospace" }}>{Math.round(parsed.alpha * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={parsed.alpha}
              onChange={(e) => commitHexAlpha(parsed.hex, Number(e.target.value))}
              style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer", margin: 0 }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 3 }}>
            {HEX_SWATCH_GRID.map((hex) => (
              <button
                key={hex}
                type="button"
                title={hex}
                onClick={() => commitHexAlpha(hex, parsed.alpha)}
                style={{
                  height: 16,
                  borderRadius: 4,
                  border: parsed.hex === hex ? "2px solid #0D9488" : "1px solid #CBD5E1",
                  background: hex,
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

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
              <label style={fieldLabelStyle}>Min Width<input type="text" value={String(cur.minWidth ?? "")} placeholder="e.g. 280px" onChange={(e) => update({ minWidth: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Min Height<input type="text" value={String(cur.minHeight ?? "")} placeholder="e.g. 160px" onChange={(e) => update({ minHeight: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Max Width<input type="text" value={String(cur.maxWidth ?? "94vw")} onChange={(e) => update({ maxWidth: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Max Height<input type="text" value={String(cur.maxHeight ?? "86dvh")} onChange={(e) => update({ maxHeight: e.target.value })} style={inputStyle} /></label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Padding<input type="text" value={String(cur.padding ?? "18px")} onChange={(e) => update({ padding: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Corner Radius<input type="text" value={String(cur.borderRadius ?? "14px")} onChange={(e) => update({ borderRadius: e.target.value })} style={inputStyle} /></label>
            </div>
            <ShellColorPickerPopupField
              label="Background Color"
              value={cur.cardBackground}
              fallback="rgba(11, 21, 32, 0.94)"
              onChange={(val) => update({ cardBackground: val })}
            />
            <ShellColorPickerPopupField
              label="Border Color"
              value={cur.cardBorderColor}
              fallback="rgba(20, 184, 166, 0.35)"
              onChange={(val) => update({ cardBorderColor: val })}
            />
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
            <label style={fieldLabelStyle}>
              <span>Dim Opacity ({Math.round((cur.dimOpacity ?? 0.65) * 100)}%)</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input type="range" min="0" max="1" step="0.05" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Number(e.target.value) })} style={{ flex: 1, accentColor: "#0D9488", cursor: "pointer", margin: 0 }} />
                <input type="number" step="0.05" min="0" max="1" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Math.max(0, Math.min(1, Number(e.target.value) || 0)) })} style={{ ...inputStyle, width: 58 }} />
              </div>
            </label>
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

export function EcmdShellColorGradientPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 336;
  const minH = 340;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("colorGradient", open, { top: 84, left: 820, width: 360, height: 420 }, minW, minH);
  const parsed = parseVal<ShellColorGradientConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellColorGradientConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const update = (patch: Partial<ShellColorGradientConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  const baseHex = cur.baseHex || "#0B1520";
  const pickerHex = /^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : "#0B1520";
  const opacityVal = typeof cur.opacity === "number" ? cur.opacity : 1;
  const gradMode = cur.gradientMode || "none";
  const gradStart = cur.gradientStart || "#0F172A";
  const gradEnd = cur.gradientEnd || "#115E59";
  const gradAngle = typeof cur.gradientAngle === "number" ? cur.gradientAngle : 135;
  const previewBg =
    gradMode === "linear"
      ? `linear-gradient(${gradAngle}deg, ${gradStart}, ${gradEnd})`
      : gradMode === "radial"
        ? `radial-gradient(circle at top left, ${gradStart}, ${gradEnd})`
        : baseHex;
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Color, Gradient &amp; Border</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "Color, Gradient & Border",
        badge: "Hex + Grad",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={{ height: 34, borderRadius: 8, border: "1px solid #CBD5E1", background: previewBg, opacity: opacityVal, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", fontSize: 10.5, fontWeight: 700, color: "#F8FAFC", textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}>
              <span>Live Swatch Preview</span>
              <span>{gradMode === "none" ? `${baseHex} · ${Math.round(opacityVal * 100)}%` : `${gradMode.toUpperCase()} ${gradAngle}°`}</span>
            </div>
            <ShellColorPickerPopupField
              label="Base Hex Color & Sliders"
              value={hexAlphaToCss(baseHex, opacityVal)}
              fallback="#0B1520"
              onChange={(val) => {
                const parsedNext = parseCssColorToHexAlpha(val, baseHex);
                update({ baseHex: parsedNext.hex, opacity: parsedNext.alpha });
              }}
            />
            <label style={fieldLabelStyle}>Opacity ({Math.round(opacityVal * 100)}%)
              <input type="range" min={0} max={1} step={0.05} value={opacityVal} onChange={(e) => update({ opacity: Number(e.target.value) })} style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }} />
            </label>
            <div style={fieldLabelStyle}>Hex Grid Presets
              <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 4 }}>
                {HEX_SWATCH_GRID.map((hex) => (
                  <button key={hex} type="button" title={hex} onClick={() => update({ baseHex: hex, gradientMode: "none" })} style={{ height: 20, borderRadius: 4, border: baseHex.toUpperCase() === hex ? "2px solid #0D9488" : "1px solid #CBD5E1", background: hex, cursor: "pointer" }} />
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Gradient Mode
                <select value={gradMode} onChange={(e) => update({ gradientMode: e.target.value as any })} style={inputStyle}>
                  <option value="none">Solid Color</option>
                  <option value="linear">Linear Gradient</option>
                  <option value="radial">Radial Gradient</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Angle (deg)<input type="number" value={gradAngle} onChange={(e) => update({ gradientAngle: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
            {gradMode !== "none" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <ShellColorPickerPopupField
                  label="Gradient Start"
                  value={gradStart}
                  fallback="#0F172A"
                  onChange={(val) => update({ gradientStart: val })}
                />
                <ShellColorPickerPopupField
                  label="Gradient End"
                  value={gradEnd}
                  fallback="#115E59"
                  onChange={(val) => update({ gradientEnd: val })}
                />
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Border Style
                <select value={cur.borderStyle ?? "solid"} onChange={(e) => update({ borderStyle: e.target.value as any })} style={inputStyle}>
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                  <option value="none">None</option>
                </select>
              </label>
              <label style={fieldLabelStyle}>Border Width (px)<input type="number" min={0} max={20} value={cur.borderWidthPx ?? 1} onChange={(e) => update({ borderWidthPx: Number(e.target.value) || 0 })} style={inputStyle} /></label>
            </div>
            <label style={fieldLabelStyle}>Shadow Preset
              <select value={cur.shadowPreset ?? "medium"} onChange={(e) => update({ shadowPreset: e.target.value as any })} style={inputStyle}>
                <option value="medium">Medium (Default)</option>
                <option value="soft">Soft</option>
                <option value="deep">Deep</option>
                <option value="none">None</option>
                <option value="custom">Custom CSS</option>
              </select>
            </label>
            {cur.shadowPreset === "custom" && (
              <label style={fieldLabelStyle}>Custom Box Shadow<input type="text" value={cur.customShadow ?? ""} placeholder="0 20px 50px rgba(0,0,0,0.6)" onChange={(e) => update({ customShadow: e.target.value })} style={inputStyle} /></label>
            )}
          </>
        ),
      })}
    </div>
  );
}

export function EcmdShellPaddingMapPopupControl(props: any) {
  const [open, setOpen] = useState(false);
  const minW = 336;
  const minH = 310;
  const { hostRef, popupRef, box, startHeaderDrag, startEdgeResize } = useGroupsStyleWindow("paddingMap", open, { top: 120, left: 820, width: 360, height: 360 }, minW, minH);
  const parsed = parseVal<ShellPaddingMapConfig>(props.value);
  const [localPatch, setLocalPatch] = useState<Partial<ShellPaddingMapConfig>>({});
  const cur = { ...parsed, ...localPatch };
  const linkSides = cur.linkSides ?? true;
  const update = (patch: Partial<ShellPaddingMapConfig>) => {
    const next = { ...cur, ...patch };
    setLocalPatch(next);
    emitPopupValue(props, next);
  };
  const setSide = (sideName: "top" | "right" | "bottom" | "left", val: string) => {
    if (linkSides) {
      update({ top: val, right: val, bottom: val, left: val });
    } else {
      update({ [sideName]: val });
    }
  };
  const tVal = cur.top ?? "18px";
  const rVal = cur.right ?? "18px";
  const bVal = cur.bottom ?? "18px";
  const lVal = cur.left ?? "18px";
  return (
    <div ref={hostRef} style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...triggerBtnStyle, borderColor: open ? "#0D9488" : "#CBD5E1", background: open ? "rgba(13, 148, 136, 0.12)" : "#F8FAFC" }}>
        <span>Padding Map &amp; Spacing</span>
        <span style={{ fontSize: "10px", color: "#0F766E", fontWeight: 700 }}>{open ? "Open" : "Edit"}</span>
      </button>
      {renderGroupsFloatingWindow({
        open,
        onClose: () => setOpen(false),
        title: "4-Side Padding Map",
        badge: "Box Map",
        popupRef,
        box,
        minW,
        minH,
        startHeaderDrag,
        startEdgeResize,
        children: (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                <input type="checkbox" checked={linkSides} onChange={(e) => update({ linkSides: e.target.checked })} /> Link All 4 Sides Together
              </label>
              <span style={{ fontSize: 10, color: "#64748B" }}>px, %, rem, vh</span>
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {PADDING_PRESETS.map((p) => (
                <button key={p} type="button" onClick={() => update({ top: p, right: p, bottom: p, left: p })} style={{ border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#0F766E", borderRadius: 5, padding: "2px 7px", fontSize: 10.5, fontWeight: 700, cursor: "pointer" }}>
                  {p}
                </button>
              ))}
            </div>
            <div style={{ border: "1px dashed #94A3B8", borderRadius: 10, padding: 10, background: "#F8FAFC", display: "grid", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <label style={{ ...fieldLabelStyle, width: 96, textAlign: "center" }}>Top
                  <input type="text" value={tVal} onChange={(e) => setSide("top", e.target.value)} style={inputStyle} />
                </label>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 6, alignItems: "center" }}>
                <label style={fieldLabelStyle}>Left<input type="text" value={lVal} onChange={(e) => setSide("left", e.target.value)} style={inputStyle} /></label>
                <div style={{ padding: "8px 10px", borderRadius: 7, background: "#E2E8F0", color: "#0F172A", fontSize: 10, fontWeight: 700, textAlign: "center" }}>Card</div>
                <label style={fieldLabelStyle}>Right<input type="text" value={rVal} onChange={(e) => setSide("right", e.target.value)} style={inputStyle} /></label>
              </div>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <label style={{ ...fieldLabelStyle, width: 96, textAlign: "center" }}>Bottom
                  <input type="text" value={bVal} onChange={(e) => setSide("bottom", e.target.value)} style={inputStyle} />
                </label>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Item Gap<input type="text" value={cur.innerGap ?? ""} placeholder="e.g. 12px" onChange={(e) => update({ innerGap: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Vertical Scroll
                <select value={cur.overflowY ?? "auto"} onChange={(e) => update({ overflowY: e.target.value as any })} style={inputStyle}>
                  <option value="auto">Auto</option>
                  <option value="scroll">Always Scroll</option>
                  <option value="hidden">Clip / Hidden</option>
                </select>
              </label>
            </div>
          </>
        ),
      })}
    </div>
  );
}
