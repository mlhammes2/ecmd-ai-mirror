import fs from "node:fs";
import path from "node:path";

const previewPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "test",
  "theme-live-state-preview.test.tsx"
);

let src = fs.readFileSync(previewPath, "utf8");

// Replace the tail of the 3rd test (from "// Switching back to" to unmount cleanup) with clean, valid TypeScript
const tailStart = src.indexOf("// Switching back to");
const tailEnd = src.indexOf("\n    unmount();", tailStart);
if (tailStart !== -1 && tailEnd !== -1) {
  const cleanTail = `// Switching back to Groups restores Hover preview; closing/switching to Default clears it
    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-studio-tab="groups"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).not.toBeNull();

    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-state-tab="default"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();

    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-state-tab="disabled"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).not.toBeNull();
`;
  src = src.slice(0, tailStart) + cleanTail + src.slice(tailEnd + 1);
  fs.writeFileSync(previewPath, src, "utf8");
  console.log("Cleaned tail of 3rd test in src/test/theme-live-state-preview.test.tsx");
}
