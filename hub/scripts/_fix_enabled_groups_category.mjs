import fs from "node:fs";
import path from "node:path";

const mgrPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdDynamicGroupManager.tsx");
let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

// 1. Replace (groups || []) with enabledGroups in the category pills block
src = src.replace(/\(groups \|\| \[\]\)/g, "enabledGroups");

// 2. Wire categoryFilter directly onto visibleGroups
const visibleBlockRe = /(const visibleGroups = filterAndSortThemeGroups\(enabledGroups,\s*\{[\s\S]*?focusedRenameId\s*\}\));/;
if (visibleBlockRe.test(src) && !src.includes('categoryFilter === "__uncategorized__" ? !_gCat')) {
  src = src.replace(
    visibleBlockRe,
    `$1.filter((g) => {
    const _gCat = String(g.category || "").trim();
    if (categoryFilter === "__uncategorized__") return !_gCat;
    if (categoryFilter !== "__all__") return _gCat.toLowerCase() === categoryFilter.toLowerCase();
    return true;
  });`
  );
  console.log("2. Wired categoryFilter into visibleGroups");
}

// 3. Also reset categoryFilter when clicking Clear Search in the empty state
src = src.replace(
  /onClick=\{\(\) => setGroupSearch\(""\)\}/g,
  'onClick={() => { setGroupSearch(""); setCategoryFilter("__all__"); }}'
);

fs.writeFileSync(mgrPath, src, "utf8");
console.log("1. Replaced (groups || []) -> enabledGroups and saved src/components/EcmdDynamicGroupManager.tsx");
