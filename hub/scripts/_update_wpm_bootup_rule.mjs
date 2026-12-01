import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Update Wix Parity Migration (WPM) in AGENTS.md, CLAUDE.md, README.md
//    with explicit Copy-Paste Plasmic Element IDs rule
// ============================================================================
const updatedWpmSection = `## Named Workflow Term: \`Wix Parity Migration\` (\`WPM\`)

Whenever the user invokes **\`Wix Parity Migration\`** (or **\`WPM\`**) and provides a function description, legacy Wix JS file (e.g., \`fileWhatsIncludedG.js\`, \`fileSummary.js\`), or Wix \`$w("#...")\` element names, execute this exact 3-step workflow:

1. **Copy-Paste Plasmic Element IDs List (Mandatory First Output):** Immediately provide a clean, ready-to-paste list of exact HTML \`id\` strings (stripped of \`#\` prefixes) so the user can paste them straight into Plasmic's **HTML attributes → ID** field, paired with each element's role and expand/collapse rule.
2. **1:1 Behavior & State Engine:** Port the exact Wix click handlers, \`Container: Variants\` (\`ecmd-msb-set-state\`) transitions, \`returnBreadcrumb\` navigation, bullet/HTML formatting, and conditional expand/collapse logic into TypeScript.
3. **CMS / Media Data Wiring:** Bind the matching CSV / Supabase columns in \`/data/wix-cms-exports/\` (automatically resolving \`wix:image://v1/...\` and \`wix:video://v1/...\` URIs).
`;

const wpmRegex = /## Named Workflow Term: `Wix Parity Migration` \(`WPM`\)[\s\S]*$/;

for (const docFile of ["AGENTS.md", "CLAUDE.md", "README.md"]) {
  const fullDocPath = path.join(hubRoot, docFile);
  if (fs.existsSync(fullDocPath)) {
    const cur = fs.readFileSync(fullDocPath, "utf8");
    const next = wpmRegex.test(cur)
      ? cur.replace(wpmRegex, updatedWpmSection)
      : cur.trimEnd() + "\n\n" + updatedWpmSection;
    fs.writeFileSync(fullDocPath, next, "utf8");
    console.log(`1. Updated WPM Copy-Paste IDs rule in ${docFile}`);
  }
}

// ============================================================================
// 2. Update the /workflow page banner so it explicitly documents the Copy-Paste IDs list
// ============================================================================
const pagesDir = path.join(srcDir, "pages");
if (fs.existsSync(pagesDir)) {
  const wfFiles = fs.readdirSync(pagesDir).filter((f) => /workflow/i.test(f) && f.endsWith(".tsx"));
  for (const wf of wfFiles) {
    const wfPath = path.join(pagesDir, wf);
    let wfSrc = fs.readFileSync(wfPath, "utf8");
    wfSrc = wfSrc.replace(
      /\(1\) Exact Plasmic HTML IDs to assign,/g,
      "(1) A ready-to-paste list of exact Plasmic HTML IDs (no #) from your function or Wix element names,"
    );
    fs.writeFileSync(wfPath, wfSrc, "utf8");
    console.log(`2. Updated WPM banner in src/pages/${wf}`);
  }
}

// ============================================================================
// 3. Also log WPM into public/data/wix-cms-exports/AI+Capabilities+&+Rules.csv
//    so it lives in your CMS AI Brain CSVs as well!
// ============================================================================
const aiRulesCsv = path.join(hubRoot, "public", "data", "wix-cms-exports", "AI+Capabilities+&+Rules.csv");
if (fs.existsSync(aiRulesCsv)) {
  const rawCsv = fs.readFileSync(aiRulesCsv, "utf8");
  if (!rawCsv.includes("Wix Parity Migration")) {
    const firstLine = rawCsv.split(/\r?\n/)[0] || "";
    const colCount = firstLine.split(",").length;
    if (colCount >= 3) {
      const cols = new Array(colCount).fill('""');
      cols[0] = `"wpm_bootup_rule"`;
      cols[1] = `"Wix Parity Migration (WPM)"`;
      cols[2] = `"When user provides a function description, Wix JS file, or Wix element names under WPM: (1) Output a clean copy-paste list of exact Plasmic HTML element IDs (without #), (2) Port 1:1 state/click/collapse behavior to TypeScript, (3) Wire CSV/Supabase & Wix media URIs."`;
      const appended = rawCsv.trimEnd() + "\n" + cols.join(",") + "\n";
      fs.writeFileSync(aiRulesCsv, appended, "utf8");
      console.log("3. Registered Wix Parity Migration (WPM) rule in AI+Capabilities+&+Rules.csv");
    }
  }
}
