import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

const previewPath = path.join(hubRoot, "src", "test", "theme-live-state-preview.test.tsx");
if (fs.existsSync(previewPath)) {
  const lines = fs.readFileSync(previewPath, "utf8").split(/\r?\n/);
  console.log("--- theme-live-state-preview.test.tsx (lines 335-375) ---");
  for (let i = 334; i < Math.min(lines.length, 375); i++) {
    console.log(`L${i + 1}: ${lines[i]}`);
  }
}

const ctrlCompPath = path.join(hubRoot, "src", "components", "EcmdThemeGroupController.tsx");
if (fs.existsSync(ctrlCompPath)) {
  const src = fs.readFileSync(ctrlCompPath, "utf8");
  const matches = [...src.matchAll(/data-ecmd-[a-z0-9-]+="[^"]+"/gi)].map((m) => m[0]);
  console.log("\n--- EcmdThemeGroupController data-ecmd-* attributes ---");
  console.log([...new Set(matches)].join("\n"));
}
