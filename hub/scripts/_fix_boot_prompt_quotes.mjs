import fs from "node:fs";
import path from "node:path";

const bootPromptPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "lib",
  "ecmdBootPrompt.ts"
);

if (fs.existsSync(bootPromptPath)) {
  let bp = fs.readFileSync(bootPromptPath, "utf8");
  if (!bp.includes("ecmd-architecture-index-json")) {
    const usesTemplateBacktick = bp.includes("`- 0ms") || bp.includes("`\n") || bp.includes("export const ") && bp.includes("`");
    const safeRule = usesTemplateBacktick
      ? "- 0ms Master Architecture & Brain Index: On /workflow and /errors, read #ecmd-architecture-index-json automatically (0ms, zero GitHub PERMISSION_DENIED blocks) to map every Hub file, Wix legacy file, Plasmic component, #elementId, and Supabase table by domain brain. Use Window 1 Scout (pwsh -File .\\scripts\\ps-scout.ps1 -Files '<path>' or -SupabaseTable '<table>') to inspect full contents.\n- 0ms Live Supabase Visuals:"
      : "- 0ms Master Architecture & Brain Index: On /workflow and /errors, read #ecmd-architecture-index-json automatically (0ms, zero GitHub PERMISSION_DENIED blocks) to map every Hub file, Wix legacy file, Plasmic component, #elementId, and Supabase table by domain brain. Use Window 1 Scout (pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Files '<path>' or -SupabaseTable '<table>') to inspect full contents.\\n- 0ms Live Supabase Visuals:";

    if (bp.includes("- 0ms Live Supabase Visuals:")) {
      bp = bp.replace("- 0ms Live Supabase Visuals:", safeRule);
      fs.writeFileSync(bootPromptPath, bp, "utf8");
      console.log("Cleanly updated src/lib/ecmdBootPrompt.ts with quote-safe string escaping!");
    } else {
      console.log("Anchor not found in ecmdBootPrompt.ts — kept clean git version.");
    }
  }
}
