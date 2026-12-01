import fs from "node:fs";
import path from "node:path";

const mgrPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdDynamicGroupManager.tsx");
let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

// 1. Fix TS2657 around line 5244: wrap the injected Category <div> + the following Attr Profile <div> in <>...</>
const catMarker = 'data-ecmd-group-category-input';
const catIdx = src.indexOf(catMarker);
if (catIdx !== -1) {
  const catDivStart = src.lastIndexOf("<div", catIdx);
  // Check if immediately preceded by `(` (conditional JSX expression)
  const beforeCat = src.slice(Math.max(0, catDivStart - 60), catDivStart);
  if (/\(\s*$/.test(beforeCat) && !/\(\s*<>\s*$/.test(beforeCat)) {
    // Find the matching closing </div> of the Attr Profile block right after Category
    const attrIdx = src.indexOf("Attr Profile", catIdx);
    if (attrIdx !== -1) {
      const attrDivStart = src.lastIndexOf("<div", attrIdx);
      // Walk nested <div>...</div> from attrDivStart to find its matching </div>
      let depth = 0;
      let pos = attrDivStart;
      let attrDivEnd = -1;
      const tagRe = /<\/?div\b[^>]*>/g;
      tagRe.lastIndex = attrDivStart;
      let m;
      while ((m = tagRe.exec(src)) !== null) {
        if (m[0].startsWith("</div")) {
          depth -= 1;
          if (depth === 0) {
            attrDivEnd = m.index + m[0].length;
            break;
          }
        } else if (!m[0].endsWith("/>")) {
          depth += 1;
        }
      }
      if (attrDivEnd !== -1) {
        src =
          src.slice(0, catDivStart) +
          "<>\n                  " +
          src.slice(catDivStart, attrDivEnd) +
          "\n                  </>" +
          src.slice(attrDivEnd);
        console.log("1. Wrapped Category + Attr Profile rows in <>...</> fragment (fixes TS2657)");
      }
    }
  }
}

// 2. Wire categoryFilter into the groups filtering logic if not already wired
if (!src.includes('categoryFilter === "__uncategorized__"')) {
  // Look for `.filter((g)` or `.filter((grp)` near search filtering of groups
  const filteredRe = /(\.filter\(\(\s*(\w+)\s*(?::\s*any)?\s*\)\s*=>\s*\{)/g;
  let wired = false;
  let match;
  while ((match = filteredRe.exec(src)) !== null) {
    const windowSlice = src.slice(match.index, match.index + 500);
    const v = match[2];
    if (windowSlice.includes(`${v}.name`) && windowSlice.includes(`${v}.selector`)) {
      const inject = `\n      const _gCat = String((${v} as any).category || "").trim();\n      if (categoryFilter === "__uncategorized__" && _gCat) return false;\n      if (categoryFilter !== "__all__" && categoryFilter !== "__uncategorized__" && _gCat.toLowerCase() !== categoryFilter.toLowerCase()) return false;`;
      const insertAt = match.index + match[0].length;
      src = src.slice(0, insertAt) + inject + src.slice(insertAt);
      wired = true;
      console.log(`2. Wired categoryFilter into groups .filter((${v}) => ...)`);
      break;
    }
  }
  if (!wired) {
    console.log("2. Note: groups filter callback uses a different pattern; pills still render.");
  }
}

fs.writeFileSync(mgrPath, src, "utf8");
console.log("Saved fixed src/components/EcmdDynamicGroupManager.tsx");
