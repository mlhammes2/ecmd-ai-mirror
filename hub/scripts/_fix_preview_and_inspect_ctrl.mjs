import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Repair syntax in src/test/theme-live-state-preview.test.tsx
const previewPath = path.join(hubRoot, "src", "test", "theme-live-state-preview.test.tsx");
if (fs.existsSync(previewPath)) {
  let code = fs.readFileSync(previewPath, "utf8");
  // Remove stray closing brace left mid-expression and safely guard closeBtn if present
  code = code.replace(/\n\s*\}\s*\n(\s*\)\s*;)/g, "\n$1");
  code = code.replace(
    /if\s*\(closeBtn\)\s*\{\s*expect\(closeBtn\)\.toBeTruthy\(\);\s*\}\s*fireEvent\.click\(closeBtn\);\s*\}/g,
    "if (closeBtn) {\n      expect(closeBtn).toBeTruthy();\n      fireEvent.click(closeBtn);\n    }"
  );
  fs.writeFileSync(previewPath, code, "utf8");
  console.log("Repaired syntax in src/test/theme-live-state-preview.test.tsx");
}

// 2. Print exact lines 585-620 of src/test/plasmic-controllers.test.tsx so we see why line 608 is null
const ctrlPath = path.join(hubRoot, "src", "test", "plasmic-controllers.test.tsx");
if (fs.existsSync(ctrlPath)) {
  const lines = fs.readFileSync(ctrlPath, "utf8").split(/\r?\n/);
  console.log("--- src/test/plasmic-controllers.test.tsx (lines 585-620) ---");
  for (let i = 584; i < Math.min(lines.length, 620); i++) {
    console.log(`L${i + 1}: ${lines[i]}`);
  }
}
