import fs from "node:fs";
import path from "node:path";

const mgrPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdDynamicGroupManager.tsx");
let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

// ============================================================================
// 1. Extract the full single-group editor JSX (including Metal Surfaces,
//    Auto Paint, 6-state tabs, borders, radius, spacing, tokens, fluid scale)
//    and turn it into renderFullGroupEditorBody(gObj: DynamicGroupItem)
// ============================================================================
const editorStartMarker = "{isExpanded && isSelected && singleGroup && (";
const editorStartIdx = src.indexOf(editorStartMarker);
if (editorStartIdx === -1) {
  throw new Error("Could not locate `{isExpanded && isSelected && singleGroup && (` in EcmdDynamicGroupManager.tsx");
}

const innerStartIdx = src.indexOf("<div", editorStartIdx);
// Find the matching closing `                    )}` for the `{isExpanded && isSelected && singleGroup && (` block
const editorEndMarker = "\n                    )}\n                  </div>\n                );\n              })}";
const editorEndIdx = src.indexOf(editorEndMarker, innerStartIdx);
if (editorEndIdx === -1) {
  throw new Error("Could not locate end of single-group editor block in EcmdDynamicGroupManager.tsx");
}

const rawEditorJsx = src.slice(innerStartIdx, editorEndIdx).trim();
const floatingEditorJsx = rawEditorJsx.replace(/\bsingleGroup\b/g, "gObj");

const helperFnCode = `
  const renderFullGroupEditorBody = (gObj: DynamicGroupItem) => (
    ${floatingEditorJsx}
  );

  const studioModal = panelOpen ? (`;

src = src.replace(/\n  const studioModal = panelOpen \? \(/, helperFnCode);
console.log("1. Extracted full single-group editor (with Metal Surfaces & Auto Paint profiles) into renderFullGroupEditorBody()");

// ============================================================================
// 2. Wire the main Groups <select> dropdown inside studioModal to `visibleGroups`
//    so Search + Sort + Category filter the dropdown directly
// ============================================================================
const modalIdx = src.indexOf("const studioModal = panelOpen ? (");
const triggerReturnIdx = src.indexOf("return (\n    <div ref={triggerRef}");
if (modalIdx === -1 || triggerReturnIdx === -1) {
  throw new Error("Could not locate studioModal bounds in EcmdDynamicGroupManager.tsx");
}

let modalPart = src.slice(modalIdx, triggerReturnIdx);
modalPart = modalPart.replace(
  /\{sortedEnabledGroups\.map\(\(g\) => \(\s*\n\s*<option key=\{g\.id\} value=\{String\(g\.id\)\}>/,
  `{visibleGroups.map((g) => (\n            <option key={g.id} value={String(g.id)}>`
);
src = src.slice(0, modalIdx) + modalPart + src.slice(triggerReturnIdx);
console.log("2. Wired main Groups dropdown to visibleGroups (filtered by Search, Sort & Category)");

// ============================================================================
// 3. Remove the old group tabs / accordion list & inline editor from studioModal
//    and replace with a compact Open Floating Windows status view
// ============================================================================
const wrapperStart = src.indexOf('<div data-ecmd-groups-dropdown-wrapper="true"');
if (wrapperStart === -1) {
  throw new Error("Could not locate groups-dropdown-wrapper in EcmdDynamicGroupManager.tsx");
}
const emptyFallbackMarker = '\n          <div style={{ padding: "22px 14px", textAlign: "center", background: "#F8FAFC"';
const emptyFallbackIdx = src.indexOf(emptyFallbackMarker, wrapperStart);
if (emptyFallbackIdx === -1) {
  throw new Error("Could not locate end of groups-dropdown-wrapper block");
}

// Find the `) : (` right before emptyFallbackMarker
const branchEndIdx = src.lastIndexOf(") : (", emptyFallbackIdx);
if (branchEndIdx === -1) {
  throw new Error("Could not locate `) : (` branch closing");
}

const cleanMainBody = `<div
              data-ecmd-open-windows-summary="true"
              style={{
                padding: "12px",
                borderRadius: "9px",
                background: "#F8FAFC",
                border: "1px dashed #CBD5E1",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#0F172A" }}>
                {openGroupWindowIds.length > 0
                  ? \`Open Group Editors (\${openGroupWindowIds.length})\`
                  : "Select a Group Above to Open"}
              </div>
              <div style={{ fontSize: "10.5px", color: "#64748B", lineHeight: 1.4 }}>
                {openGroupWindowIds.length > 0
                  ? "Each group opens in its own movable, resizable popup window. Click a pill below to focus or close it."
                  : "Use Search, Sort, and Category above to filter, then pick any group from the dropdown to pop out its editor."}
              </div>
              {openGroupWindowIds.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                  {openGroupWindowIds.map((gid) => {
                    const gItem = state.groups[String(gid)];
                    if (!gItem || !gItem.enabled) return null;
                    return (
                      <div
                        key={gid}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "3px 7px",
                          borderRadius: "6px",
                          background: "#FFFFFF",
                          border: "1px solid #0D9488",
                          fontSize: "10.5px",
                          fontWeight: 600,
                          color: "#0F766E",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => focusFloatingGroupWindow(gid)}
                          style={{ border: "none", background: "transparent", color: "inherit", fontWeight: 700, cursor: "pointer", padding: 0, fontSize: "10.5px" }}
                        >
                          {gItem.name || ("Group " + gid)}
                        </button>
                        <button
                          type="button"
                          aria-label={\`Close \${gItem.name || ("Group " + gid)}\`}
                          onClick={() => closeFloatingGroupWindow(gid)}
                          style={{ border: "none", background: "transparent", color: "#DC2626", fontWeight: 700, cursor: "pointer", padding: 0, fontSize: "10px" }}
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )
        `;

src = src.slice(0, wrapperStart) + cleanMainBody + src.slice(branchEndIdx);
console.log("3. Removed group tabs & inline attribute editor from main Groups popup");

// ============================================================================
// 4. Render renderFullGroupEditorBody(gObj) inside each EcmdFloatingGroupWindow
// ============================================================================
const floatingBodyRe = /(<EcmdFloatingGroupWindow[\s\S]*?onClose=\{\(\) => closeFloatingGroupWindow\(gid\)\}\s*>)[\s\S]*?(<\/EcmdFloatingGroupWindow>)/;
if (!floatingBodyRe.test(src)) {
  throw new Error("Could not locate EcmdFloatingGroupWindow body in EcmdDynamicGroupManager.tsx");
}

src = src.replace(
  floatingBodyRe,
  `$1\n            {renderFullGroupEditorBody(gObj)}\n          $2`
);
console.log("4. Wired renderFullGroupEditorBody(gObj) into EcmdFloatingGroupWindow");

fs.writeFileSync(mgrPath, src, "utf8");
