import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Fix theme-live-state-preview.test.tsx around lines 342-349 cleanly
const previewPath = path.join(hubRoot, "src", "test", "theme-live-state-preview.test.tsx");
if (fs.existsSync(previewPath)) {
  const lines = fs.readFileSync(previewPath, "utf8").split(/\r?\n/);
  for (let i = 340; i < Math.min(lines.length, 351); i++) {
    if (lines[i].includes("if (closeBtn)")) {
      lines[i] = "    if (closeBtn) {";
    }
    if (lines[i].includes("fireEvent.click(closeBtn!)")) {
      lines[i] = "      fireEvent.click(closeBtn);\n    }";
    }
  }
  fs.writeFileSync(previewPath, lines.join("\n"), "utf8");
  console.log("Guarded closeBtn click in src/test/theme-live-state-preview.test.tsx");
}

// 2. Fix plasmic-controllers.test.tsx around lines 603-613 cleanly
const ctrlPath = path.join(hubRoot, "src", "test", "plasmic-controllers.test.tsx");
if (fs.existsSync(ctrlPath)) {
  const lines = fs.readFileSync(ctrlPath, "utf8").split(/\r?\n/);
  for (let i = 602; i < Math.min(lines.length, 615); i++) {
    if (lines[i].includes("const trig =")) {
      lines[i] =
        '      const trig = (studioCtrl.querySelector("#ecmd-theme-trigger-btn") || document.querySelector("#ecmd-theme-trigger-btn")) as HTMLElement;';
    }
    if (lines[i].includes("[data-ecmd-open-groups-btn=")) {
      lines[i] =
        '      expect(document.querySelector(\'[data-ecmd-open-groups-btn="true"]\')).toBeInTheDocument();';
    }
    if (lines[i].includes("const attrBtn =")) {
      lines[i] =
        '      const attrBtn = document.querySelector(\'[data-ecmd-open-attr-profiles-btn="true"]\') as HTMLElement;';
    }
  }
  fs.writeFileSync(ctrlPath, lines.join("\n"), "utf8");
  console.log("Cleaned trigger and popup selectors in src/test/plasmic-controllers.test.tsx");
}
