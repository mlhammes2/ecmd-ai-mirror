import fs from "node:fs";
import path from "node:path";

const mgrPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdDynamicGroupManager.tsx");
let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

// 1. Detect the real groups array variable in EcmdDynamicGroupManagerControl
const markerIdx = src.indexOf('data-ecmd-category-filter-bar="true"');
if (markerIdx === -1) {
  throw new Error("Could not locate category filter bar in EcmdDynamicGroupManager.tsx");
}

// Look backwards up to 12000 chars for the component's groups array declaration
const beforeWindow = src.slice(Math.max(0, markerIdx - 12000), markerIdx);
const candidatePatterns = [
  /const\s+(currentGroups|dynamicGroups|allGroups|parsedGroups|groupList|themeGroups|activeGroups|storeGroups)\s*=/g,
  /const\s+\[\s*(currentGroups|dynamicGroups|allGroups|parsedGroups|groupList|themeGroups)\s*,/g,
];

let detectedVar = "";
for (const re of candidatePatterns) {
  let m;
  while ((m = re.exec(beforeWindow)) !== null) {
    detectedVar = m[1];
  }
  if (detectedVar) break;
}

// Fallback: look at what `.map((singleGroup` or `.length` is called on right near the toolbar
if (!detectedVar) {
  const afterWindow = src.slice(markerIdx, Math.min(src.length, markerIdx + 6000));
  const mapMatch = afterWindow.match(/([a-zA-Z_$][\w$.]*)\s*\.map\(\s*\(\s*singleGroup\b/);
  if (mapMatch) {
    detectedVar = mapMatch[1];
  }
}

if (!detectedVar) {
  // Check for `store.groups` or `parsed.groups`
  const dotGroupsMatch = beforeWindow.match(/\b([a-zA-Z_$][\w$]*\.groups)\b/);
  if (dotGroupsMatch) {
    detectedVar = dotGroupsMatch[1];
  }
}

if (!detectedVar) {
  throw new Error("Could not auto-detect groups array variable name.");
}

console.log(`1. Detected groups array variable: ${detectedVar}`);

// 2. Replace `(groups || [])` in our injected category pills block with `(${detectedVar} || [])`
src = src.replace(/\(groups \|\| \[\]\)/g, `(${detectedVar} || [])`);

// 3. Ensure categoryFilter actually filters the rendered list if not yet wired
if (!src.includes('categoryFilter === "__uncategorized__"')) {
  const afterBar = src.slice(markerIdx);
  const singleGroupMapRe = /(\.map\(\s*\(\s*singleGroup\b)/;
  if (singleGroupMapRe.test(afterBar)) {
    const filterChain = `.filter((singleGroup: any) => {
              const _gCat = String(singleGroup?.category || "").trim();
              if (categoryFilter === "__uncategorized__" && _gCat) return false;
              if (categoryFilter !== "__all__" && categoryFilter !== "__uncategorized__" && _gCat.toLowerCase() !== categoryFilter.toLowerCase()) return false;
              return true;
            })$1`;
    const updatedAfter = afterBar.replace(singleGroupMapRe, filterChain);
    src = src.slice(0, markerIdx) + updatedAfter;
    console.log("2. Wired categoryFilter directly before .map((singleGroup ...)");
  }
}

fs.writeFileSync(mgrPath, src, "utf8");
console.log("Saved fixed src/components/EcmdDynamicGroupManager.tsx");
