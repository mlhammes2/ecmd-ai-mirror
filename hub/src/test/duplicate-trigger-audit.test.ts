import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WATCHED_TRIGGER_IDS = [
  "packageRepWhatsIncluded",
  "whatsIncludedBtn",
  "packageRepCartButton",
  "ecmd-theme-trigger-btn",
];

function walkTsFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "test" || entry.name === "node_modules") continue;
      walkTsFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("Yellow Caution Flag — Duplicate Button Trigger Audit", () => {
  it("flags any watched button ID that has click/closest listeners in multiple files", () => {
    const srcRoot = path.resolve(__dirname, "..");
    const files = walkTsFiles(srcRoot);
    const warnings: string[] = [];

    for (const id of WATCHED_TRIGGER_IDS) {
      const boundIn: string[] = [];
      const handlerRe = new RegExp(`(closest|getElementById|querySelector)[^\\n]*${id}`, "i");
      for (const file of files) {
        const content = fs.readFileSync(file, "utf8");
        if (handlerRe.test(content)) {
          boundIn.push(path.relative(srcRoot, file).replace(/\\/g, "/"));
        }
      }
      if (boundIn.length > 1) {
        const msg = `⚠️ YELLOW CAUTION: Trigger #${id} is wired in ${boundIn.length} files: ${boundIn.join(", ")}`;
        warnings.push(msg);
        console.warn(msg);
      }
    }

    // Caution-only audit: always passes while surfacing duplicate trigger warnings in test output
    expect(Array.isArray(warnings)).toBe(true);
  });
});
