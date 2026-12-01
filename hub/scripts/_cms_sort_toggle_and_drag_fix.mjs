import fs from "node:fs";
import path from "node:path";

const cmsPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "pages", "CmsStudio.tsx");
let src = fs.readFileSync(cmsPath, "utf8").replace(/\r\n/g, "\n");

// 1. Add sortEnabled state + Suppress click-sort right after column drag
if (!src.includes("const [sortEnabled, setSortEnabled]")) {
  src = src.replace(
    `const [sortRules, setSortRules] = useState<SortRule[]>([]);`,
    `const [sortRules, setSortRules] = useState<SortRule[]>([]);\n  const [sortEnabled, setSortEnabled] = useState<boolean>(true);\n  const justDraggedColRef = useRef<boolean>(false);`
  );
}

// 2. Respect sortEnabled inside orderedIndices without clearing sortRules
src = src.replace(
  `if (sortRules.length === 0) return base;`,
  `if (!sortEnabled || sortRules.length === 0) return base;`
);
src = src.replace(
  `}, [rows.length, headers, sortRules, sortTriggerVersion]);`,
  `}, [rows.length, headers, sortEnabled, sortRules, sortTriggerVersion]);`
);

// 3. Add a Sort ON/OFF toggle button right next to Sort Priority in the toolbar & inside the Sort popup
const sortBtnMarker = `<button
                  type="button"
                  onClick={() => {
                    setSortPopupOpen((o) => !o);
                    setColumnsPopupOpen(false);
                  }}`;

if (src.includes(sortBtnMarker) && !src.includes("data-ecmd-cms-sort-toggle")) {
  src = src.replace(
    sortBtnMarker,
    `<div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <button
                  type="button"
                  data-ecmd-cms-sort-toggle="true"
                  onClick={() => {
                    setSortEnabled((prev) => !prev);
                    setSortTriggerVersion((v) => v + 1);
                  }}
                  title={
                    sortEnabled
                      ? "Sort is ACTIVE — click to pause sorting (keeps your saved sort rules)"
                      : "Sort is PAUSED — click to re-apply your saved sort rules"
                  }
                  style={{
                    background: sortEnabled ? "rgba(16, 185, 129, 0.16)" : "rgba(245, 158, 11, 0.14)",
                    color: sortEnabled ? "#6EE7B7" : "#FCD34D",
                    border: sortEnabled ? "1px solid #10B981" : "1px solid #F59E0B",
                    borderRadius: 8,
                    padding: "6px 9px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {sortEnabled ? "⇅ Sort: ON" : "⏸ Sort: OFF"}
                </button>
                ` + sortBtnMarker
  );

  // Close the flex wrapper right after `{sortPopupOpen && ( ... )}`'s parent button
  src = src.replace(
    `⇅ Sort Priority ({sortRules.length}) ▾\n                </button>`,
    `Priority ({sortRules.length}) ▾\n                </button>\n                </div>`
  );
}

// 4. Prevent dragging/grabbing column headers from auto-sorting!
//    - Remove header-wide `onClick={(e) => handleHeaderSortClick(h, e.shiftKey)}`
//    - Track drag start/end via justDraggedColRef
//    - Add a dedicated small sort button on the header that only sorts when clicked intentionally (and auto-enables sort if clicked)
const oldHeaderBlockRe = /onDragStart=\{\(\) => setDragColName\(h\)\}\s*\n\s*onDragOver=\{\(e\) => e\.preventDefault\(\)\}\s*\n\s*onDrop=\{\(\) => \{\s*\n\s*if \(dragColName && dragColName !== h\) moveColumnOrder\(dragColName, h\);\s*\n\s*setDragColName\(null\);\s*\n\s*\}\}\s*\n\s*onClick=\{\(e\) => handleHeaderSortClick\(h, e\.shiftKey\)\}\s*\n\s*title=\{`Drag header to reorder "\$\{h\}" · Click to sort · Shift\+Click to add Multi-Sort priority`\}/;

if (!oldHeaderBlockRe.test(src)) {
  throw new Error("Could not locate draggable <th> header block in CmsStudio.tsx");
}

src = src.replace(
  oldHeaderBlockRe,
  `onDragStart={() => {
                          justDraggedColRef.current = true;
                          setDragColName(h);
                        }}
                        onDragEnd={() => {
                          setDragColName(null);
                          setTimeout(() => {
                            justDraggedColRef.current = false;
                          }, 80);
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragColName && dragColName !== h) moveColumnOrder(dragColName, h);
                          setDragColName(null);
                        }}
                        title={\`Drag header to reorder "\${h}" (does NOT sort)\`}`
);

// Dim activeRule styling when sortEnabled is false, and add explicit sort icon button inside header
src = src
  .replace(
    `background: activeRule ? "#112830" : "#0F172A",`,
    `background: activeRule && sortEnabled ? "#112830" : "#0F172A",`
  )
  .replace(
    `borderBottom: activeRule ? "2px solid #14B8A6" : "1px solid #334155",`,
    `borderBottom: activeRule && sortEnabled ? "2px solid #14B8A6" : "1px solid #334155",`
  )
  .replace(
    `color: activeRule ? "#FFFFFF" : "#5EEAD4",`,
    `color: activeRule && sortEnabled ? "#FFFFFF" : "#5EEAD4",`
  );

const oldSortBadgeRe = /\{activeRule && \(\s*\n\s*<span style=\{\{ fontSize: 10\.5, background: "#14B8A6", color: "#042F2E", borderRadius: 4, padding: "0 4px", fontWeight: 800 \}\}>\s*\n\s*\{sortRules\.length > 1 \? `\$\{sortIdx \+ 1\}` : ""\}\s*\n\s*\{activeRule\.dir === "asc" \? "↑" : "↓"\}\s*\n\s*<\/span>\s*\n\s*\)\}/;

if (oldSortBadgeRe.test(src)) {
  src = src.replace(
    oldSortBadgeRe,
    `<button
                              type="button"
                              title={
                                sortEnabled
                                  ? \`Sort by "\${h}" (Shift+Click to add Multi-Sort priority)\`
                                  : \`Sort is currently OFF (turn Sort ON to sort by "\${h}")\`
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (justDraggedColRef.current || !sortEnabled) return;
                                handleHeaderSortClick(h, e.shiftKey);
                              }}
                              style={{
                                fontSize: 10.5,
                                background: activeRule ? (sortEnabled ? "#14B8A6" : "#334155") : "rgba(30, 41, 59, 0.75)",
                                color: activeRule ? (sortEnabled ? "#042F2E" : "#94A3B8") : "#64748B",
                                border: "none",
                                borderRadius: 4,
                                padding: "1px 5px",
                                fontWeight: 800,
                                cursor: sortEnabled ? "pointer" : "not-allowed",
                                opacity: sortEnabled ? 1 : 0.55,
                              }}
                            >
                              {activeRule
                                ? \`\${sortRules.length > 1 ? sortIdx + 1 : ""}\${activeRule.dir === "asc" ? "↑" : "↓"}\`
                                : "⇅"}
                            </button>`
  );
}

fs.writeFileSync(cmsPath, src, "utf8");
console.log("Updated CmsStudio.tsx: added Sort ON/OFF toggle + decoupled column dragging from sorting!");
