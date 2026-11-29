import fs from "node:fs";
import path from "node:path";

const previewPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "test",
  "theme-live-state-preview.test.tsx"
);

let src = fs.readFileSync(previewPath, "utf8");
const testStart = src.indexOf("wires automatic live canvas preview");
if (testStart !== -1) {
  const blockEnd = src.indexOf("\n  });", testStart);
  if (blockEnd !== -1) {
    let block = src.slice(testStart, blockEnd);
    // Ensure render(...) capture exists before unmount() is called
    if (!block.includes("rendered = render(") && !block.includes("const { unmount } = render(")) {
      block = block.replace(
        /(\n\s*render\(<InspectorHarness\s*\/>\);)/,
        "\n    const rendered = render(<InspectorHarness />);"
      );
    }
    block = block.replace(/\bunmount\(\);/g, "if (typeof rendered !== 'undefined') rendered.unmount();");
    src = src.slice(0, testStart) + block + src.slice(blockEnd);
    fs.writeFileSync(previewPath, src, "utf8");
    console.log("Fixed rendered.unmount() in src/test/theme-live-state-preview.test.tsx");
  }
}
