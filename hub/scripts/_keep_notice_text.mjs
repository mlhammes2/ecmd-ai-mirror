import fs from "node:fs";
import path from "node:path";

const engPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "lib", "ecmdWhatsIncludedEngine.ts");
let src = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

const oldNoticeRe = /if \(noticeEl\) \{[\s\S]*?\n  \}/;
const newNoticeBlock = `if (noticeEl) {
    setVisible(noticeEl, Boolean(combinedNotices));
  }`;

if (!oldNoticeRe.test(src)) {
  throw new Error("Could not locate noticeEl block in ecmdWhatsIncludedEngine.ts");
}

src = src.replace(oldNoticeRe, newNoticeBlock);
fs.writeFileSync(engPath, src, "utf8");
console.log("Updated noticeWhatsIncluded: now toggles expand/collapse only without overwriting your text");
