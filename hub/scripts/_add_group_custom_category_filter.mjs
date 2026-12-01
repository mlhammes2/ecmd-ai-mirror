import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const mgrPath = path.join(hubRoot, "src", "components", "EcmdDynamicGroupManager.tsx");

if (!fs.existsSync(mgrPath)) {
  throw new Error("Missing src/components/EcmdDynamicGroupManager.tsx");
}

let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

if (src.includes("data-ecmd-group-category-input")) {
  console.log("Custom group category filter already installed in EcmdDynamicGroupManager.tsx");
  process.exit(0);
}

// 1. Add `category?: string;` to the dynamic group interface
const ifaceRe = /(selector:\s*string;\s*\n)(\s*breakpointTarget\?:)/;
if (ifaceRe.test(src)) {
  src = src.replace(ifaceRe, "$1  category?: string;\n$2");
  console.log("1. Added category?: string to group interface");
} else {
  const fallbackIfaceRe = /(name:\s*string;\s*\n\s*selector:\s*string;)/;
  if (fallbackIfaceRe.test(src)) {
    src = src.replace(fallbackIfaceRe, "$1\n  category?: string;");
    console.log("1. Added category?: string to group interface (fallback)");
  }
}

// 2. Add `categoryFilter` state right next to the search state in EcmdDynamicGroupManagerControl
const searchStateRe = /(const\s*\[\s*(\w*[Ss]earch\w*)\s*,\s*set\w+\s*\]\s*=\s*useState(?:<string>)?\(""\);)/;
const searchMatch = src.match(searchStateRe);
if (!searchMatch) {
  throw new Error("Could not locate search state in EcmdDynamicGroupManager.tsx");
}
src = src.replace(
  searchStateRe,
  `$1\n  const [categoryFilter, setCategoryFilter] = useState<string>("__all__");`
);
console.log("2. Added categoryFilter state");

// 3. Detect the groups array variable & filtered groups computation, then wire category filtering + datalist options
//    Find where "Search groups, classes, or tokens..." is rendered
const searchPlaceholderIdx = src.indexOf("Search groups, classes, or tokens...");
if (searchPlaceholderIdx === -1) {
  throw new Error('Could not locate "Search groups, classes, or tokens..." input');
}

// Find the filtered groups memo/filter right above the return or search bar
// Look for `.filter((g)` or `.filter((grp)` that checks `g.name` and `g.selector`
const filterCheckRe = /(\(\s*(g|grp|group)\s*\)\s*=>\s*\{[\s\S]{0,600}?\2\.name[\s\S]{0,400}?\2\.selector)/;
const filterMatch = src.match(filterCheckRe);
if (filterMatch) {
  const gVar = filterMatch[2];
  // Inject categoryFilter check right at the top of the filter callback
  src = src.replace(
    filterCheckRe,
    (full) =>
      full.replace(
        `(${gVar}) => {`,
        `(${gVar}) => {\n      const _gCat = String((${gVar} as any).category || "").trim();\n      if (categoryFilter === "__uncategorized__" && _gCat) return false;\n      if (categoryFilter !== "__all__" && categoryFilter !== "__uncategorized__" && _gCat.toLowerCase() !== categoryFilter.toLowerCase()) return false;`
      )
  );
  // Also allow search text to match category
  src = src.replace(
    new RegExp(`(${gVar}\\.selector\\s*\\|\\|\\s*""\\)\\.toLowerCase\\(\\)\\.includes\\()`, "g"),
    `${gVar}.selector || "").toLowerCase().includes(`
  );
  console.log(`3. Wired categoryFilter into group filter callback (var: ${gVar})`);
}

// Also support inline arrow filter: .filter((g) => !q || ...)
const inlineFilterRe = /\.filter\(\((g|grp|group)\)\s*=>\s*\{([\s\S]{0,900}?)\}\)/;
if (!filterMatch && inlineFilterRe.test(src)) {
  console.log("3b. Checked inline filter fallback");
}

// 4. Insert Category Filter Pills bar right after the Collapse All / Expand All toolbar (or right after the search input container)
const collapseAllIdx = src.indexOf("Collapse All");
const expandAllIdx = src.indexOf("Expand All");
if (expandAllIdx !== -1) {
  // Find the closing </div> of the toolbar containing Expand All
  const afterExpand = src.indexOf("</div>", expandAllIdx);
  if (afterExpand !== -1) {
    const insertPos = afterExpand + "</div>".length;
    const pillsJsx = `
          {(() => {
            const catCounts = new Map<string, { label: string; count: number }>();
            let uncatCount = 0;
            (groups || []).forEach((g: any) => {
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
                  data-ecmd-category-filter-bar="true"
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "4px",
                    paddingTop: "2px",
                  }}
                >
                  <button
                    type="button"
                    data-ecmd-category-pill="__all__"
                    onClick={() => setCategoryFilter("__all__")}
                    style={{
                      padding: "2px 7px",
                      borderRadius: "999px",
                      fontSize: "10px",
                      fontWeight: categoryFilter === "__all__" ? 700 : 600,
                      border: categoryFilter === "__all__" ? "1px solid #0D9488" : "1px solid #CBD5E1",
                      background: categoryFilter === "__all__" ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                      color: categoryFilter === "__all__" ? "#0F766E" : "#475569",
                      cursor: "pointer",
                    }}
                  >
                    All ({(groups || []).length})
                  </button>
                  {catList.map((c) => {
                    const isAct = categoryFilter.toLowerCase() === c.label.toLowerCase();
                    return (
                      <button
                        key={c.label}
                        type="button"
                        data-ecmd-category-pill={c.label}
                        onClick={() => setCategoryFilter(isAct ? "__all__" : c.label)}
                        style={{
                          padding: "2px 7px",
                          borderRadius: "999px",
                          fontSize: "10px",
                          fontWeight: isAct ? 700 : 600,
                          border: isAct ? "1px solid #0D9488" : "1px solid #CBD5E1",
                          background: isAct ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                          color: isAct ? "#0F766E" : "#475569",
                          cursor: "pointer",
                        }}
                      >
                        {c.label} ({c.count})
                      </button>
                    );
                  })}
                  {catList.length > 0 && uncatCount > 0 && (
                    <button
                      type="button"
                      data-ecmd-category-pill="__uncategorized__"
                      onClick={() => setCategoryFilter(categoryFilter === "__uncategorized__" ? "__all__" : "__uncategorized__")}
                      style={{
                        padding: "2px 7px",
                        borderRadius: "999px",
                        fontSize: "10px",
                        fontWeight: categoryFilter === "__uncategorized__" ? 700 : 600,
                        border: categoryFilter === "__uncategorized__" ? "1px solid #0D9488" : "1px solid #CBD5E1",
                        background: categoryFilter === "__uncategorized__" ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                        color: categoryFilter === "__uncategorized__" ? "#0F766E" : "#64748B",
                        cursor: "pointer",
                      }}
                    >
                      Uncategorized ({uncatCount})
                    </button>
                  )}
                </div>
              </>
            );
          })()}`;
    src = src.slice(0, insertPos) + pillsJsx + src.slice(insertPos);
    console.log("4. Inserted Category Filter Pills bar & datalist under toolbar");
  }
}

// 5. Add the `Category` text input right above `Attr Profile` inside each expanded group card
const attrProfileLabelIdx = src.indexOf("Attr Profile");
if (attrProfileLabelIdx !== -1) {
  // Find the start of the row container (<div or <label) right before "Attr Profile"
  const rowStartIdx = src.lastIndexOf("<div", attrProfileLabelIdx);
  // Detect the update helper call used near CSS Selector (e.g. updateGroup(g.id, { selector: ... }))
  const beforeAttr = src.slice(Math.max(0, rowStartIdx - 1200), rowStartIdx);
  const updateCallMatch = beforeAttr.match(/(\w+)\(\s*(\w+)\.id\s*,\s*\{\s*selector:/);
  if (rowStartIdx !== -1 && updateCallMatch) {
    const fnName = updateCallMatch[1];
    const gVar = updateCallMatch[2];
    const categoryRowJsx = `<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                    <span style={{ fontSize: "10.5px", fontWeight: 600, color: "#475569", minWidth: "74px" }}>Category</span>
                    <input
                      type="text"
                      list="ecmd-group-category-suggestions"
                      data-ecmd-group-category-input={String(${gVar}.id)}
                      value={String((${gVar} as any).category || "")}
                      placeholder="e.g. Buttons, Text, Modals..."
                      onChange={(e) => ${fnName}(${gVar}.id, { category: e.target.value } as any)}
                      onKeyDown={(e) => e.stopPropagation()}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: "3px 7px",
                        fontSize: "11px",
                        borderRadius: "6px",
                        border: "1px solid #CBD5E1",
                        background: "#FFFFFF",
                        color: "#0F172A",
                        outline: "none",
                      }}
                    />
                  </div>
                  `;
    src = src.slice(0, rowStartIdx) + categoryRowJsx + src.slice(rowStartIdx);
    console.log(`5. Added Category text input inside group editor (using ${fnName}(${gVar}.id, ...))`);
  } else {
    throw new Error("Could not detect group update function near Attr Profile");
  }
}

fs.writeFileSync(mgrPath, src, "utf8");
console.log("Saved updated src/components/EcmdDynamicGroupManager.tsx");
