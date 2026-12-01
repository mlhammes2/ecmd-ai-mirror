import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Inspect & upgrade EcmdMsbContainer.tsx so:
//    - It reads any pending desired state for its msbId on mount (fixes unmounted modal timing!)
//    - Fuzzy-matches state1 ("whatsIncludeState" / "whatsIncludedState") and state2 ("inclusionInfo")
//      by id, name, or slot index so naming differences never miss!
//    - Re-applies applyPendingWhatsIncludedDom after transition settles too!
// ============================================================================
const msbPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let msbSrc = fs.readFileSync(msbPath, "utf8").replace(/\r\n/g, "\n");

// Check how EcmdMsbContainer listens to "ecmd-msb-set-state"
console.log("--- EcmdMsbContainer event listener snippet ---");
const idx = msbSrc.indexOf("ecmd-msb-set-state");
console.log(idx >= 0 ? msbSrc.slice(Math.max(0, idx - 400), idx + 900) : "NOT FOUND");

// Also check which rows in What_s+Included+(Auto).csv actually have videos!
const csvPath = path.join(hubRoot, "public", "data", "wix-cms-exports", "What_s+Included+(Auto).csv");
if (fs.existsSync(csvPath)) {
  const txt = fs.readFileSync(csvPath, "utf8");
  const videoMatches = txt.match(/wix:video:\/\/[^\s,"]+|https?:\/\/[^\s,"]+\.mp4/gi) || [];
  console.log(`\nFound ${videoMatches.length} video URI(s) in What_s+Included+(Auto).csv:`);
  videoMatches.slice(0, 10).forEach((m, i) => console.log(`  [${i + 1}] ${m}`));
}
