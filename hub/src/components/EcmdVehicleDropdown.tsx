import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SizeInput = string | number;

export interface VehicleOptionItem {
  id?: string;
  label: string;
  actionType?: "NONE" | "VEHICLE" | "ADD_NEW";
}

export interface EcmdVehicleDropdownProps {
  triggerId?: string;
  boxId?: string;
  repeaterId?: string;
  buttonId?: string;
  placeholderLabel?: string;
  selectedLabel?: string;
  cardWidth?: SizeInput;
  cardHeight?: SizeInput;
  maxCardHeight?: SizeInput;
  cardGap?: SizeInput;
  cardAlign?: "right" | "left";
  previewOpen?: boolean;
  closeOnOutsideClick?: boolean;
  vehicles?: VehicleOptionItem[];
  triggerSlot?: ReactNode;
  cardSlot?: ReactNode;
  onSelectVehicle?: (item: VehicleOptionItem, index: number) => void;
  onAddNewVehicle?: () => void;
  className?: string;
}

function normalizeCssSize(val: SizeInput | undefined, fallback: string): string {
  if (typeof val === "number") {
    if (Number.isNaN(val) || val < 0) return fallback;
    return `${val}px`;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed || trimmed.toLowerCase() === "unset") return fallback;
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      return num < 0 ? fallback : `${num}px`;
    }
    return trimmed;
  }
  return fallback;
}

const DEFAULT_OPTIONS: VehicleOptionItem[] = [
  { id: "veh_opt_none", label: "Browse Without a Vehicle", actionType: "NONE" },
  { id: "veh_opt_sample_1", label: "2024 Ford F-150 (Truck)", actionType: "VEHICLE" },
  { id: "veh_opt_sample_2", label: "2023 Tesla Model Y (SUV)", actionType: "VEHICLE" },
  { id: "veh_opt_add", label: "+ Add New Vehicle", actionType: "ADD_NEW" },
];

export function EcmdVehicleDropdown(props: EcmdVehicleDropdownProps) {
  const {
    triggerId = "vehicleSelectDropButton",
    boxId = "vehicleSelectBox",
    repeaterId = "vehicleSelectRep",
    buttonId = "vehicleSelectButton",
    placeholderLabel = "Select Your Vehicle...",
    selectedLabel = "",
    cardWidth = "max-content",
    cardHeight = "auto",
    maxCardHeight = "80vh",
    cardGap = "8px",
    cardAlign = "right",
    previewOpen = false,
    closeOnOutsideClick = true,
    vehicles,
    triggerSlot,
    cardSlot,
    onSelectVehicle,
    onAddNewVehicle,
    className = "",
  } = props;

  const [userOpen, setUserOpen] = useState(false);
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const [activeValue, setActiveValue] = useState<string>(selectedLabel);
  const [hoveredOptionKey, setHoveredOptionKey] = useState<string | null>(null);
  const [isRepHovered, setIsRepHovered] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const isOpen = Boolean(previewOpen) || userOpen;
  const items: VehicleOptionItem[] = Array.isArray(vehicles) && vehicles.length > 0 ? vehicles : DEFAULT_OPTIONS;

  useEffect(() => {
    if (typeof selectedLabel === "string") setActiveValue(selectedLabel);
  }, [selectedLabel]);

  function computePlacement() {
    const el = triggerRef.current;
    if (!el) return;
    const win = el.ownerDocument?.defaultView || window;
    const rect = el.getBoundingClientRect();
    const spaceBelow = win.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    setPlacement(spaceBelow < 272 && spaceAbove > spaceBelow ? "top" : "bottom");
  }

  function handleToggle() {
    if (!userOpen) {
      computePlacement();
      setUserOpen(true);
    } else {
      setUserOpen(false);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    computePlacement();
    const doc = rootRef.current?.ownerDocument || document;
    const win = doc.defaultView || window;
    const onPointerDown = (e: Event) => {
      if (!closeOnOutsideClick || previewOpen) return;
      const target = e.target as Node | null;
      if (!target) return;
      if (rootRef.current && rootRef.current.contains(target)) return;
      if (cardRef.current && cardRef.current.contains(target)) return;
      setUserOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnOutsideClick && !previewOpen) setUserOpen(false);
    };
    const onMove = () => computePlacement();
    doc.addEventListener("pointerdown", onPointerDown, true);
    doc.addEventListener("keydown", onKeyDown, true);
    win.addEventListener("resize", onMove);
    win.addEventListener("scroll", onMove, true);
    return () => {
      doc.removeEventListener("pointerdown", onPointerDown, true);
      doc.removeEventListener("keydown", onKeyDown, true);
      win.removeEventListener("resize", onMove);
      win.removeEventListener("scroll", onMove, true);
    };
  }, [isOpen, closeOnOutsideClick, previewOpen, cardHeight, maxCardHeight]);

  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl || !isOpen) return;
    const rowSel = '[id^="vehicleSelectButton"], [data-option-row="true"], .ecmd-vehicle-option';
    const textSel = '#vehicleSelectOptionText, [id^="vehicleSelectOptionText"]';
    const checkSel = '#vehicleSelectOptionCheck, [id^="vehicleSelectOptionCheck"]';
    const syncHoverTargets = (hoveredRow: Element | null) => {
      const allRows = Array.from(cardEl.querySelectorAll(rowSel));
      allRows.forEach((row) => {
        const active = hoveredRow !== null && row === hoveredRow;
        row.classList.toggle("is-hovered", active);
        row.setAttribute("data-hovered", active ? "true" : "false");
        const textEl = row.querySelector(textSel);
        const checkEl = row.querySelector(checkSel);
        [textEl, checkEl].forEach((child) => {
          if (!child) return;
          child.classList.toggle("is-hovered", active);
          child.setAttribute("data-hovered", active ? "true" : "false");
        });
      });
    };
    const onOver = (e: Event) => {
      const t = e.target as Element | null;
      if (!t) return;
      const row = t.closest(rowSel);
      if (row && cardEl.contains(row)) syncHoverTargets(row);
    };
    const onLeaveCard = () => syncHoverTargets(null);
    cardEl.addEventListener("pointerover", onOver, true);
    cardEl.addEventListener("pointerleave", onLeaveCard);
    return () => {
      cardEl.removeEventListener("pointerover", onOver, true);
      cardEl.removeEventListener("pointerleave", onLeaveCard);
    };
  }, [isOpen, cardSlot]);

  function handleItemClick(item: VehicleOptionItem, idx: number) {
    if (item.actionType === "ADD_NEW") { setUserOpen(false); onAddNewVehicle?.(); return; }
    setActiveValue(item.actionType === "NONE" ? "" : item.label);
    setUserOpen(false);
    onSelectVehicle?.(item, idx);
  }

  const displayLabel = activeValue || placeholderLabel;
  const resCardW = normalizeCssSize(cardWidth, "max-content");
  const resCardH = normalizeCssSize(cardHeight, "auto");
  const resMaxH = normalizeCssSize(maxCardHeight, "80vh");
  const resCardGap = normalizeCssSize(cardGap, "8px");

  const menuStyle: CSSProperties = {
    position: "absolute",
    ...(cardAlign === "left" ? { left: 0, right: "auto" } : { right: 0, left: "auto" }),
    width: resCardW,
    minWidth: "100%",
    maxWidth: "92vw",
    height: resCardH,
    maxHeight: resMaxH,
    overflowY: "auto",
    zIndex: 60,
    boxSizing: "border-box",
    ...(placement === "top" ? { bottom: `calc(100% + ${resCardGap})` } : { top: `calc(100% + ${resCardGap})` }),
  };

  return (
    <div ref={rootRef} className={`ecmd-vehicle-dropdown-root ecmd-veh-mobile-clamp ${className}`.trim()} style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: cardAlign === "left" ? "flex-start" : "flex-end", width: "auto", maxWidth: "100%", flexShrink: 0, boxSizing: "border-box" }}>
      <style>{`
        .ecmd-vehicle-dropdown-root .ecmd-vehicle-option:hover #vehicleSelectOptionText,
        .ecmd-vehicle-dropdown-root .ecmd-vehicle-option.is-hovered #vehicleSelectOptionText,
        .ecmd-vehicle-dropdown-root [data-hovered="true"] [id^="vehicleSelectOptionText"] {
          transition: color 0.15s ease, opacity 0.15s ease;
        }
        .ecmd-vehicle-dropdown-root .ecmd-vehicle-option:hover #vehicleSelectOptionCheck,
        .ecmd-vehicle-dropdown-root .ecmd-vehicle-option.is-hovered #vehicleSelectOptionCheck,
        .ecmd-vehicle-dropdown-root [data-hovered="true"] [id^="vehicleSelectOptionCheck"] {
          opacity: 1;
          transition: color 0.15s ease, opacity 0.15s ease;
        }
      `}</style>
      <div ref={triggerRef} id={triggerId || undefined} role="button" tabIndex={0} aria-expanded={isOpen} onClick={handleToggle} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleToggle(); } }} style={{ display: "inline-flex", width: "auto", maxWidth: "100%", cursor: "pointer", boxSizing: "border-box" }}>
        {triggerSlot || (
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "space-between", gap: "10px", padding: "8px 14px", borderRadius: "8px", border: "1px solid #475569", backgroundColor: "#111827", color: "#f9fafb", boxSizing: "border-box" }}>
            <span id="vehicleSelectDropText">{displayLabel}</span>
            <span id="vehicleSelectDropChevron" aria-hidden="true">{isOpen ? "^" : "v"}</span>
          </div>
        )}
      </div>
      {isOpen && (
        <div ref={cardRef} id={boxId || undefined} role="listbox" className="ecmd-vehicle-card modals" style={menuStyle}>
          {cardSlot || (
            <div id={repeaterId || undefined} data-hovered={isRepHovered ? "true" : "false"} onMouseEnter={() => setIsRepHovered(true)} onMouseLeave={() => { setIsRepHovered(false); setHoveredOptionKey(null); }} style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "6px" }}>
              {items.map((item, idx) => {
                const rowKey = item.id || `${item.label}-${idx}`;
                const isHovered = hoveredOptionKey === rowKey;
                const isSelected = item.actionType !== "ADD_NEW" && ((item.actionType === "NONE" && !activeValue) || (Boolean(activeValue) && activeValue === item.label));
                return (
                  <button key={rowKey} id={idx === 0 ? buttonId || undefined : undefined} data-option-row="true" data-hovered={isHovered ? "true" : "false"} onMouseEnter={() => setHoveredOptionKey(rowKey)} onMouseLeave={() => setHoveredOptionKey((prev) => (prev === rowKey ? null : prev))} type="button" aria-selected={isSelected} data-selected={isSelected ? "true" : "false"} onClick={() => handleItemClick(item, idx)} className={`ecmd-vehicle-option ${isHovered ? "is-hovered" : ""} ${isSelected ? "is-selected" : ""}`.trim()} style={{ width: "100%", textAlign: "left", padding: "8px 10px", cursor: "pointer", background: "transparent", border: "none", color: "inherit", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span id={idx === 0 ? "vehicleSelectOptionText" : undefined} data-hovered={isHovered ? "true" : "false"} className={isHovered ? "is-hovered" : undefined}>{item.label}</span>
                    <span id={idx === 0 ? "vehicleSelectOptionCheck" : undefined} data-hovered={isHovered ? "true" : "false"} className={isHovered ? "is-hovered" : undefined} style={{ opacity: isSelected || isHovered ? 1 : 0 }}>✓</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default EcmdVehicleDropdown;
