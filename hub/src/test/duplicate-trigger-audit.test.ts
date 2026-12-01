import { describe, it, expect } from "vitest";
// @ts-ignore — ESM audit script
import { runSiteWideCautionAudit } from "../../scripts/ecmd-caution-audit.mjs";

describe("Site-Wide Yellow Caution Audit", () => {
  it("scans for duplicate DOM triggers, orphaned events, style collisions, and observer load", () => {
    const warnings: string[] = runSiteWideCautionAudit();
    if (warnings.length > 0) {
      console.warn(`⚠️ YELLOW CAUTION (${warnings.length} flag(s)):`);
      for (const w of warnings) console.warn("  ⚠️ " + w);
    }
    expect(Array.isArray(warnings)).toBe(true);
  });
});
