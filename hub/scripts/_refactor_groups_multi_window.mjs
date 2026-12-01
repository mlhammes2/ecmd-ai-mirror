import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Create src/components/EcmdFloatingGroupWindow.tsx
//    (Movable, resizable, independently closeable floating popup per group)
// ============================================================================
const floatingWinCode = `import React, { useRef, useState } from "react";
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
          aria-label={\`Close \${title} window\`}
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
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdFloatingGroupWindow.tsx"), floatingWinCode, "utf8");
console.log("1. Created src/components/EcmdFloatingGroupWindow.tsx");

// ============================================================================
// 2. Patch src/components/EcmdDynamicGroupManager.tsx
//    - Import EcmdFloatingGroupWindow
//    - Add openGroupWindowIds, windowZOrder, groupsDropdownOpen state
//    - Convert Sort pills & Category pills into compact <select> dropdowns
//    - Place filterable groups list inside a collapsible Groups Dropdown
//    - Open each clicked group in its own movable/resizable EcmdFloatingGroupWindow
// ============================================================================
const mgrPath = path.join(srcDir, "components", "EcmdDynamicGroupManager.tsx");
let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

// 2a. Import EcmdFloatingGroupWindow
if (!src.includes("EcmdFloatingGroupWindow")) {
  src = src.replace(
    /import React, \{/,
    `import { EcmdFloatingGroupWindow } from "./EcmdFloatingGroupWindow";\nimport React, {`
  );
}

// 2b. Add multi-window & dropdown states right after `const [allCollapsed, setAllCollapsed]`
if (!src.includes("openGroupWindowIds")) {
  src = src.replace(
    /const \[allCollapsed, setAllCollapsed\] = useState<boolean>\(false\);/,
    `const [allCollapsed, setAllCollapsed] = useState<boolean>(false);
  const [openGroupWindowIds, setOpenGroupWindowIds] = useState<number[]>([]);
  const [windowZOrder, setWindowZOrder] = useState<number[]>([]);
  const [groupsDropdownOpen, setGroupsDropdownOpen] = useState<boolean>(true);

  const openFloatingGroupWindow = (groupId: number) => {
    setOpenGroupWindowIds((prev) => (prev.includes(groupId) ? prev : [...prev, groupId]));
    setWindowZOrder((prev) => [...prev.filter((x) => x !== groupId), groupId]);
    if (state.selectedId !== groupId) {
      commitState({ ...state, selectedId: groupId });
      setMultiPickerOpen(false);
    }
  };

  const closeFloatingGroupWindow = (groupId: number) => {
    setOpenGroupWindowIds((prev) => prev.filter((x) => x !== groupId));
    setWindowZOrder((prev) => prev.filter((x) => x !== groupId));
  };

  const focusFloatingGroupWindow = (groupId: number) => {
    setWindowZOrder((prev) => [...prev.filter((x) => x !== groupId), groupId]);
    if (state.selectedId !== groupId) {
      commitState({ ...state, selectedId: groupId });
    }
  };`
  );
}

// 2c. Open floating window automatically when selecting a group from dropdown or creating + New Group
src = src.replace(
  /pendingFocusGroupIdRef\.current = slotId;\s*\n\s*commitState\(\{ \.\.\.state, selectedId: slotId, groups: \{ \.\.\.state\.groups, \[String\(slotId\)\]: created \} \}\);/,
  `pendingFocusGroupIdRef.current = slotId;
      setOpenGroupWindowIds((prev) => (prev.includes(slotId) ? prev : [...prev, slotId]));
      setWindowZOrder((prev) => [...prev.filter((x) => x !== slotId), slotId]);
      commitState({ ...state, selectedId: slotId, groups: { ...state.groups, [String(slotId)]: created } });`
);

src = src.replace(
  /commitState\(\{ \.\.\.state, selectedId: num \}\);\s*\n\s*setMultiPickerOpen\(false\);\s*\n\s*setPanelOpen\(true\);/,
  `setOpenGroupWindowIds((prev) => (prev.includes(num) ? prev : [...prev, num]));
      setWindowZOrder((prev) => [...prev.filter((x) => x !== num), num]);
      commitState({ ...state, selectedId: num });
      setMultiPickerOpen(false);
      setPanelOpen(true);`
);

// 2d. Replace Sort Pills + Category Pills + Collapse/Expand All with clean Dropdowns
const oldSortAndCatRe = /\{\/\* Sort Pills \(A Z Default \/ Z A \/ Custom\) \+ Collapse All \/ Expand All \*\/\}[\s\S]*?<select\s*\n\s*value=\{String\(state\.selectedId\)\}/;

if (!oldSortAndCatRe.test(src)) {
  throw new Error("Could not locate Sort Pills + Category Pills block in EcmdDynamicGroupManager.tsx");
}

const newDropdownToolbar = `{/* Compact Sort & Category Dropdowns (replaces outer pills/bubbles) */}
        {(() => {
          const catCounts = new Map<string, { label: string; count: number }>();
          let uncatCount = 0;
          enabledGroups.forEach((g: any) => {
            const c = String(g?.category || "").trim();
            if (!c) {
              uncatCount += 1;
            } else {
              const k = c.toLowerCase();
              const prev = catCounts.get(k);
              if (prev) prev.count += 1;
              else catCounts.set(k, { label: c, count: 1 });
            }
          });
          const catList = Array.from(catCounts.values()).sort((a, b) => a.label.localeCompare(b.label));
          return (
            <>
              <datalist id="ecmd-group-category-suggestions">
                {catList.map((c) => (
                  <option key={c.label} value={c.label} />
                ))}
              </datalist>
              <div
                data-ecmd-groups-filter-dropdowns="true"
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}
              >
                <select
                  aria-label="Sort Groups"
                  data-ecmd-groups-sort-select="true"
                  value={groupSortBy}
                  onChange={(e) => {
                    setFocusedRenameId(null);
                    setFrozenOrderIds(null);
                    setGroupSortBy(e.target.value as ThemeListSortMode);
                  }}
                  style={{
                    width: "100%",
                    padding: "4px 6px",
                    fontSize: "10.5px",
                    fontWeight: 600,
                    borderRadius: "6px",
                    border: "1px solid #CBD5E1",
                    background: "#F8FAFC",
                    color: "#334155",
                    cursor: "pointer",
                    outline: "none",
                  }}
                >
                  <option value="az">Sort: A → Z</option>
                  <option value="za">Sort: Z → A</option>
                  <option value="custom">Sort: Custom</option>
                </select>

                <select
                  aria-label="Filter by Category"
                  data-ecmd-category-filter-select="true"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "4px 6px",
                    fontSize: "10.5px",
                    fontWeight: 600,
                    borderRadius: "6px",
                    border: categoryFilter !== "__all__" ? "1px solid #0D9488" : "1px solid #CBD5E1",
                    background: categoryFilter !== "__all__" ? "rgba(13, 148, 136, 0.08)" : "#F8FAFC",
                    color: categoryFilter !== "__all__" ? "#0F766E" : "#334155",
                    cursor: "pointer",
                    outline: "none",
                  }}
                >
                  <option value="__all__">Category: All ({enabledGroups.length})</option>
                  {catList.map((c) => (
                    <option key={c.label} value={c.label}>
                      {c.label} ({c.count})
                    </option>
                  ))}
                  {catList.length > 0 && uncatCount > 0 && (
                    <option value="__uncategorized__">Uncategorized ({uncatCount})</option>
                  )}
                </select>
              </div>
            </>
          );
        })()}

        {openGroupWindowIds.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px", padding: "3px 7px", borderRadius: "6px", background: "rgba(13, 148, 136, 0.08)", border: "1px solid rgba(13, 148, 136, 0.25)" }}>
            <span style={{ fontSize: "10px", fontWeight: 700, color: "#0F766E" }}>
              {openGroupWindowIds.length} Floating Group Window{openGroupWindowIds.length === 1 ? "" : "s"} Open
            </span>
            <button
              type="button"
              onClick={() => { setOpenGroupWindowIds([]); setWindowZOrder([]); }}
              style={{ border: "none", background: "transparent", color: "#DC2626", fontSize: "10px", fontWeight: 700, cursor: "pointer", padding: 0 }}
            >
              Close All
            </button>
          </div>
        )}

        <select
          value={String(state.selectedId)}`;

src = src.replace(oldSortAndCatRe, newDropdownToolbar);

// 2e. Wrap the main Groups list inside a collapsible Filterable Groups Dropdown where clicking any group opens its floating popup
const oldListHeaderRe = /<div data-ecmd-groups-accordion-list="true" style=\{\{ display: "flex", flexDirection: "column", gap: "6px" \}\}>/;
if (oldListHeaderRe.test(src)) {
  src = src.replace(
    oldListHeaderRe,
    `<div data-ecmd-groups-dropdown-wrapper="true" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <button
                type="button"
                data-ecmd-groups-dropdown-toggle="true"
                onClick={() => setGroupsDropdownOpen((v) => !v)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "6px 9px",
                  borderRadius: "7px",
                  border: "1px solid #CBD5E1",
                  background: "#F8FAFC",
                  color: "#0F172A",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <span>Groups List ({visibleGroups.length} of {enabledGroups.length}) — Click to Pop Out</span>
                <span>{groupsDropdownOpen ? "▴" : "▾"}</span>
              </button>
              {groupsDropdownOpen && (
              <div data-ecmd-groups-accordion-list="true" style={{ display: "flex", flexDirection: "column", gap: "5px" }}>`
  );

  // Close the conditional `{groupsDropdownOpen && (` right after the accordion list closes
  src = src.replace(
    /(\}\)\}\s*\n\s*<\/div>\s*\n\s*\)\s*\n\s*\) : \()/,
    `})}
              </div>
              )}
            </div>
          )
        ) : (`
  );
}

// 2f. Clicking a group row in the filterable dropdown opens its floating window instead of expanding inline
src = src.replace(
  /onClick=\{\(\) => handleToggleGroupAccordion\(grp\.id\)\}/g,
  `onClick={() => openFloatingGroupWindow(grp.id)}`
);

// 2g. Render the independent floating windows right next to studioModal portal
const portalRenderRe = /\{panelOpen && \(portalTarget \? createPortal\(studioModal, portalTarget\) : studioModal\)\}/;
if (!portalRenderRe.test(src)) {
  throw new Error("Could not locate studioModal portal render in EcmdDynamicGroupManager.tsx");
}

const floatingPortalsCode = `{panelOpen && (portalTarget ? createPortal(studioModal, portalTarget) : studioModal)}
      {openGroupWindowIds.map((gid, idx) => {
        const gObj = state.groups[String(gid)];
        if (!gObj || !gObj.enabled) return null;
        const zOffset = Math.max(0, windowZOrder.indexOf(gid));
        const cascadeX = Math.max(16, (winBox.left > 400 ? winBox.left - 384 : winBox.left + winBox.width + 16) + (idx % 4) * 26);
        const cascadeY = Math.max(16, winBox.top + (idx % 4) * 26);
        const primarySel = ((gObj.selector || (".gm-group-" + gObj.id)).split(",")[0] || "").trim();
        return (
          <EcmdFloatingGroupWindow
            key={gid}
            groupId={gid}
            title={gObj.name || ("Group " + gObj.id)}
            subtitle={primarySel}
            swatchBg={isMs ? gObj.msBg : gObj.clBg}
            swatchText={isMs ? gObj.msText : gObj.clText}
            initialLeft={cascadeX}
            initialTop={cascadeY}
            zIndex={2147483560 + zOffset}
            portalTarget={portalTarget}
            onFocus={() => focusFloatingGroupWindow(gid)}
            onClose={() => closeFloatingGroupWindow(gid)}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px", paddingBottom: "6px", borderBottom: "1px solid #F1F5F9" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", fontWeight: 700, color: "#0F172A", cursor: "pointer" }}>
                <input type="checkbox" checked={gObj.enabled} onChange={(e) => updateSingleGroup(gObj.id, { enabled: e.target.checked })} />
                <span>Enabled (#{gObj.id})</span>
              </label>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                {renderCopyAttributesTrigger(gObj)}
                <button type="button" onClick={() => setConfirmDeleteId(gObj.id)} style={{ border: "1px solid rgba(220,38,38,0.25)", background: "rgba(239,68,68,0.10)", color: "#DC2626", borderRadius: "5px", padding: "2px 8px", fontSize: "10px", fontWeight: 700, cursor: "pointer" }}>Delete</button>
              </div>
            </div>
            {renderCopyAttributesDropdownAndNotice(gObj)}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "11.5px", color: "#334155", fontWeight: 500, width: "86px", flexShrink: 0 }}>Name</span>
              <input
                type="text"
                value={gObj.name}
                placeholder={"Group " + gObj.id}
                onChange={(e) => updateSingleGroup(gObj.id, { name: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={{ flex: 1, minWidth: 0, padding: "4px 8px", fontSize: "11.5px", borderRadius: "6px", border: "1px solid #E2E8F0", background: "#F8FAFC", color: "#0F172A", outline: "none" }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "11.5px", color: "#334155", fontWeight: 500, width: "86px", flexShrink: 0 }}>CSS Selector</span>
              <input
                type="text"
                value={gObj.selector}
                placeholder={".group-" + gObj.id}
                onChange={(e) => updateSingleGroup(gObj.id, { selector: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={{ flex: 1, minWidth: 0, padding: "4px 8px", fontSize: "11px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", borderRadius: "6px", border: "1px solid #E2E8F0", background: "#F8FAFC", color: "#0F172A", outline: "none" }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "11.5px", color: "#334155", fontWeight: 500, width: "86px", flexShrink: 0 }}>Category</span>
              <input
                type="text"
                list="ecmd-group-category-suggestions"
                value={String(gObj.category || "")}
                placeholder="e.g. Buttons, Text, Modals..."
                onChange={(e) => updateSingleGroup(gObj.id, { category: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={{ flex: 1, minWidth: 0, padding: "4px 8px", fontSize: "11px", borderRadius: "6px", border: "1px solid #E2E8F0", background: "#F8FAFC", color: "#0F172A", outline: "none" }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "11.5px", color: "#334155", fontWeight: 500, width: "86px", flexShrink: 0 }}>Attr Profile</span>
              <select
                value={gObj.attributeProfileId && attrStore.profiles.some((p) => p.id === gObj.attributeProfileId) ? gObj.attributeProfileId : ""}
                onChange={(e) => { if (e.target.value) applyProfileToSingleGroup(gObj.id, e.target.value); }}
                style={{ flex: 1, minWidth: 0, padding: "4px 7px", fontSize: "11px", fontWeight: 600, borderRadius: "6px", border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#0F766E", cursor: "pointer", outline: "none" }}
              >
                <option value="">Apply Attribute Profile...</option>
                {attrStore.profiles.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "11.5px", color: "#334155", fontWeight: 500, width: "86px", flexShrink: 0 }}>Breakpoint</span>
              <select
                value={gObj.breakpointTarget || "all"}
                onChange={(e) => updateSingleGroup(gObj.id, { breakpointTarget: e.target.value as ThemeGroupBreakpointTarget })}
                style={{ flex: 1, minWidth: 0, padding: "4px 7px", fontSize: "11px", fontWeight: 600, borderRadius: "6px", border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#334155", cursor: "pointer", outline: "none" }}
              >
                {THEME_GROUP_BREAKPOINT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <EcmdPlasmicColorRow
              propKey="bg"
              label="Background"
              value={isMs ? gObj.msBg : gObj.clBg}
              enabled={isPropEnabled(gObj, "bg")}
              onToggleEnabled={(en) => toggleSingleGroupProp(gObj.id, "bg", en)}
              onChange={(v) => updateSingleGroup(gObj.id, isMs ? { msBg: v } : { clBg: v })}
            />
            <EcmdPlasmicColorRow
              propKey="text"
              label="Text"
              value={isMs ? gObj.msText : gObj.clText}
              enabled={isPropEnabled(gObj, "text")}
              onToggleEnabled={(en) => toggleSingleGroupProp(gObj.id, "text", en)}
              onChange={(v) => updateSingleGroup(gObj.id, isMs ? { msText: v } : { clText: v })}
            />
            <EcmdPlasmicColorRow
              propKey="border"
              label="Border"
              value={isMs ? gObj.msBorder : gObj.clBorder}
              enabled={isPropEnabled(gObj, "border")}
              onToggleEnabled={(en) => toggleSingleGroupProp(gObj.id, "border", en)}
              onChange={(v) => updateSingleGroup(gObj.id, isMs ? { msBorder: v } : { clBorder: v })}
            />
            <EcmdPlasmicColorRow
              propKey="icon"
              label="Icon Color"
              value={isMs ? gObj.msIcon : gObj.clIcon}
              enabled={isPropEnabled(gObj, "icon")}
              onToggleEnabled={(en) => toggleSingleGroupProp(gObj.id, "icon", en)}
              onChange={(v) => updateSingleGroup(gObj.id, isMs ? { msIcon: v } : { clIcon: v })}
            />
            <EcmdPlasmicShadowRow
              mode="outer"
              propKey="outerShadow"
              label="Outer Shadow"
              value={(isMs ? (gObj.msOuterShadow ?? gObj.msShadow) : (gObj.clOuterShadow ?? gObj.clShadow)) || ""}
              enabled={isPropEnabled(gObj, "outerShadow")}
              onToggleEnabled={(en) => toggleSingleGroupProp(gObj.id, "outerShadow", en)}
              onChange={(v) => updateSingleGroup(gObj.id, isMs ? { msOuterShadow: v, msShadow: v } : { clOuterShadow: v, clShadow: v })}
            />
            <EcmdPlasmicShadowRow
              mode="inner"
              propKey="innerShadow"
              label="Inner Shadow"
              value={(isMs ? gObj.msInnerShadow : gObj.clInnerShadow) || ""}
              enabled={isPropEnabled(gObj, "innerShadow")}
              onToggleEnabled={(en) => toggleSingleGroupProp(gObj.id, "innerShadow", en)}
              onChange={(v) => updateSingleGroup(gObj.id, isMs ? { msInnerShadow: v } : { clInnerShadow: v })}
            />
          </EcmdFloatingGroupWindow>
        );
      })}`;

src = src.replace(portalRenderRe, floatingPortalsCode);

fs.writeFileSync(mgrPath, src, "utf8");
console.log("2. Refactored EcmdDynamicGroupManager.tsx with dropdowns, filterable Groups Dropdown & multi-window floating group popups");
