import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface EcmdFloatingGroupWindowProps {
  groupId: number;
  title: string;
  subtitle?: string;
  swatchBg?: string;
  swatchText?: string;
  initialLeft: number;
  initialTop: number;
  zIndex: number;
  portalTarget: HTMLElement | null;
  onFocus: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

const MIN_W = 336;
const MIN_H = 400;

export function EcmdFloatingGroupWindow({
  groupId,
  title,
  subtitle,
  swatchBg,
  swatchText,
  initialLeft,
  initialTop,
  zIndex,
  portalTarget,
  onFocus,
  onClose,
  children,
}: EcmdFloatingGroupWindowProps) {
  const winRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({
    left: initialLeft,
    top: initialTop,
    width: 364,
    height: 520,
  });

  const startDrag = (e: React.MouseEvent) => {
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
    if (tag === "button" || tag === "input" || tag === "select") return;
    e.preventDefault();
    e.stopPropagation();
    onFocus();
    const doc = winRef.current?.ownerDocument || document;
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

  const startResize = (edge: "left" | "right" | "bottom" | "bottom-right") => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onFocus();
    const doc = winRef.current?.ownerDocument || document;
    const docWin = doc.defaultView || window;
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };

    const onMove = (ev: MouseEvent) => {
      if (edge === "left") {
        const rightEdge = orig.left + orig.width;
        const nextW = Math.max(MIN_W, Math.min(rightEdge - 6, orig.width + (startX - ev.clientX)));
        setBox((prev) => ({ ...prev, left: Math.max(6, rightEdge - nextW), width: nextW }));
      } else if (edge === "right") {
        const maxW = docWin.innerWidth - orig.left - 6;
        const nextW = Math.max(MIN_W, Math.min(maxW, orig.width + (ev.clientX - startX)));
        setBox((prev) => ({ ...prev, width: nextW }));
      } else if (edge === "bottom") {
        const maxH = docWin.innerHeight - orig.top - 6;
        const nextH = Math.max(MIN_H, Math.min(maxH, orig.height + (ev.clientY - startY)));
        setBox((prev) => ({ ...prev, height: nextH }));
      } else {
        const maxW = docWin.innerWidth - orig.left - 6;
        const maxH = docWin.innerHeight - orig.top - 6;
        const nextW = Math.max(MIN_W, Math.min(maxW, orig.width + (ev.clientX - startX)));
        const nextH = Math.max(MIN_H, Math.min(maxH, orig.height + (ev.clientY - startY)));
        setBox((prev) => ({ ...prev, width: nextW, height: nextH }));
      }
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove, true);
      doc.removeEventListener("mouseup", onUp, true);
    };
    doc.addEventListener("mousemove", onMove, true);
    doc.addEventListener("mouseup", onUp, true);
  };

  const node = (
    <div
      ref={winRef}
      data-ecmd-floating-group-window={groupId}
      onMouseDown={(e) => {
        e.stopPropagation();
        onFocus();
      }}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: box.top + "px",
        left: box.left + "px",
        width: box.width + "px",
        height: box.height + "px",
        minWidth: MIN_W + "px",
        minHeight: MIN_H + "px",
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
        color: "#0F172A",
        borderRadius: "12px",
        boxShadow: "0 20px 50px rgba(15, 23, 42, 0.32), 0 0 0 1px rgba(13, 148, 136, 0.45)",
        zIndex,
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: "12px",
        userSelect: "none",
      }}
    >
      {/* Draggable Header */}
      <div
        onMouseDown={startDrag}
        title="Drag to move group window"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          padding: "9px 11px",
          borderBottom: "1px solid #E2E8F0",
          background: "#F8FAFC",
          borderRadius: "12px 12px 0 0",
          cursor: "grab",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "7px", minWidth: 0, flex: 1 }}>
          <span
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "4px",
              border: "1px solid #CBD5E1",
              background: swatchBg || "#FFFFFF",
              color: swatchText || "#0F172A",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "9px",
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            A
          </span>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "#0F172A",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </span>
            {subtitle && (
              <code
                style={{
                  fontSize: "9.5px",
                  color: "#64748B",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {subtitle}
              </code>
            )}
          </div>
        </div>
        <button
          type="button"
          aria-label={`Close ${title} window`}
          data-ecmd-floating-group-close={groupId}
          onClick={onClose}
          style={{
            border: "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#334155",
            borderRadius: "6px",
            padding: "2px 7px",
            fontSize: "11px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>

      {/* Scrollable Group Editor Body */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          padding: "10px 12px 18px",
          display: "flex",
          flexDirection: "column",
          gap: "7px",
        }}
      >
        {children}
      </div>

      {/* Edge & Corner Resize Handles */}
      <div
        title="Drag left edge to resize"
        onMouseDown={startResize("left")}
        style={{ position: "absolute", top: "14px", bottom: "14px", left: "-4px", width: "8px", cursor: "ew-resize", zIndex: 20 }}
      />
      <div
        title="Drag right edge to resize"
        onMouseDown={startResize("right")}
        style={{ position: "absolute", top: "14px", bottom: "18px", right: "-4px", width: "8px", cursor: "ew-resize", zIndex: 20 }}
      />
      <div
        title="Drag bottom edge to resize"
        onMouseDown={startResize("bottom")}
        style={{ position: "absolute", bottom: "-4px", left: "14px", right: "18px", height: "8px", cursor: "ns-resize", zIndex: 20 }}
      />
      <div
        title="Drag corner to resize"
        onMouseDown={startResize("bottom-right")}
        style={{
          position: "absolute",
          bottom: "0px",
          right: "0px",
          width: "18px",
          height: "18px",
          cursor: "nwse-resize",
          zIndex: 25,
          borderBottomRightRadius: "12px",
          background: "linear-gradient(135deg, transparent 50%, rgba(148,163,184,0.38) 52%)",
        }}
      />
    </div>
  );

  return portalTarget ? createPortal(node, portalTarget) : node;
}
