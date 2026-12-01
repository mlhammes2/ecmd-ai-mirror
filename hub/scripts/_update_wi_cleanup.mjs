import fs from "node:fs";
import path from "node:path";

const engPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "lib", "ecmdWhatsIncludedEngine.ts");
let src = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

// 1. Remove noticeWhatsIncluded DOM lookups & visibility toggles
src = src
  .replace(/const noticeEl = [^\n]*noticeWhatsIncluded[^\n]*;\n?/g, "")
  .replace(/if \(noticeEl\) \{\s*\n[\s\S]*?\n\s*\}\n?/g, "");

// 2. Support cleaner non-"Full" IDs alongside legacy IDs for repeaters & buttons
src = src
  .replace(
    /doc\.getElementById\("repFullInterior"\)/g,
    '(doc.getElementById("repInterior") || doc.getElementById("repFullInterior"))'
  )
  .replace(
    /doc\.getElementById\("repFullExterior"\)/g,
    '(doc.getElementById("repExterior") || doc.getElementById("repFullExterior"))'
  )
  .replace(
    /querySelector\("#buttonFullInterior"\)/g,
    'querySelector("#buttonInterior, #buttonFullInterior")'
  )
  .replace(
    /querySelector\("#buttonFullExterior"\)/g,
    'querySelector("#buttonExterior, #buttonFullExterior")'
  );

// 3. Ensure interiorFlexItem / exteriorFlexItem are what expand & collapse
if (!src.includes('doc.getElementById("interiorFlexItem")')) {
  console.log("Note: Verify interiorFlexItem / exteriorFlexItem toggle block in ecmdWhatsIncludedEngine.ts");
}

fs.writeFileSync(engPath, src, "utf8");
console.log("Updated ecmdWhatsIncludedEngine.ts: removed noticeWhatsIncluded & added repInterior/repExterior + buttonInterior/buttonExterior support");
