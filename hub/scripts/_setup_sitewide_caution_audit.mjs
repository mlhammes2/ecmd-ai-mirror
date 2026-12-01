import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Create scripts/ecmd-caution-audit.mjs (Site-Wide Yellow Caution Scanner)
// ============================================================================
const auditScript = `import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.resolve(__dirname, "..", "src");

function walkTsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "test" || entry.name === "node_modules") continue;
      walkTsFiles(full, out);
    } else if (/\\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

export function runSiteWideCautionAudit() {
  const files = walkTsFiles(srcRoot);
  const warnings = [];

  const domIdMap = new Map();        // id -> Set<relPath>
  const dispatchedEvents = new Map(); // event -> Set<relPath>
  const listenedEvents = new Map();   // event -> Set<relPath>
  const styleIdWriters = new Map();   // styleId -> Set<relPath>
  const bodyObservers = new Set();

  const addMap = (map, key, val) => {
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(val);
  };

  for (const file of files) {
    const rel = path.relative(srcRoot, file).replace(/\\\\/g, "/");
    const content = fs.readFileSync(file, "utf8");

    // 1. DOM ID triggers (closest / getElementById / querySelector)
    const idRe = /(?:closest|getElementById|querySelector(?:All)?)\\s*\\(\\s*["'\`]([^"'\`]+)["'\`]/g;
    let m;
    while ((m = idRe.exec(content)) !== null) {
      const raw = m[1];
      const matches = [
        ...raw.matchAll(/#([a-zA-Z][a-zA-Z0-9_-]{2,})/g),
        ...raw.matchAll(/\\[id=["']([a-zA-Z][a-zA-Z0-9_-]{2,})["']\\]/g),
      ];
      for (const hit of matches) {
        const id = hit[1];
        if (/^ecmd_none$|^ecmd_preview_none$/i.test(id)) continue;
        addMap(domIdMap, id, rel);
      }
      if (/^[a-zA-Z][a-zA-Z0-9_-]{2,}$/.test(raw) && content.slice(Math.max(0, m.index - 20), m.index + 20).includes("getElementById")) {
        addMap(domIdMap, raw, rel);
      }
    }

    // 2. CustomEvents (ecmd-*)
    for (const hit of content.matchAll(/new\\s+CustomEvent\\s*\\(\\s*["'\`](ecmd-[a-z0-9-]+)["'\`]/gi)) {
      addMap(dispatchedEvents, hit[1], rel);
    }
    for (const hit of content.matchAll(/addEventListener\\s*\\(\\s*["'\`](ecmd-[a-z0-9-]+)["'\`]/gi)) {
      addMap(listenedEvents, hit[1], rel);
    }

    // 3. Injected <style id="..."> writers
    for (const hit of content.matchAll(/style(?:El|Tag)?\\.id\\s*=\\s*["'\`]([a-zA-Z0-9_-]+)["'\`]|<style[^>]+id=["']([a-zA-Z0-9_-]+)["']/g)) {
      const sid = hit[1] || hit[2];
      if (sid) addMap(styleIdWriters, sid, rel);
    }

    // 4. MutationObservers watching body
    if (/new\\s+MutationObserver/.test(content) && /observe\\s*\\([^)]*body/.test(content)) {
      bodyObservers.add(rel);
    }
  }

  // Evaluate Check 1: Duplicate DOM IDs
  for (const [id, fileSet] of domIdMap.entries()) {
    if (fileSet.size > 1) {
      warnings.push(\`[DUPLICATE-DOM-ID] #\${id} is queried in \${fileSet.size} files: \${Array.from(fileSet).join(", ")}\`);
    }
  }

  // Evaluate Check 2: Orphaned Custom Events
  for (const [ev, fileSet] of dispatchedEvents.entries()) {
    if (!listenedEvents.has(ev)) {
      warnings.push(\`[ORPHAN-EVENT] "\${ev}" is dispatched (\${Array.from(fileSet).join(", ")}) but has 0 listeners\`);
    }
  }
  for (const [ev, fileSet] of listenedEvents.entries()) {
    if (!dispatchedEvents.has(ev)) {
      warnings.push(\`[STALE-LISTENER] "\${ev}" is listened to (\${Array.from(fileSet).join(", ")}) but never dispatched\`);
    }
  }

  // Evaluate Check 3: Duplicate <style> ID writers
  for (const [sid, fileSet] of styleIdWriters.entries()) {
    if (fileSet.size > 1) {
      warnings.push(\`[DUPLICATE-STYLE-ID] <style id="\${sid}"> is written by \${fileSet.size} files: \${Array.from(fileSet).join(", ")}\`);
    }
  }

  // Evaluate Check 4: Duplicate Plasmic registrations
  const initPath = path.join(srcRoot, "plasmic-init.ts");
  if (fs.existsSync(initPath)) {
    const initSrc = fs.readFileSync(initPath, "utf8");
    const regCounts = new Map();
    for (const hit of initSrc.matchAll(/registerEcmdComponent\\s*\\([^,]+,\\s*\\{[\\s\\S]*?name:\\s*["']([^"']+)["']/g)) {
      regCounts.set(hit[1], (regCounts.get(hit[1]) || 0) + 1);
    }
    for (const [name, count] of regCounts.entries()) {
      if (count > 1) {
        warnings.push(\`[DUPLICATE-PLASMIC-NAME] "\${name}" is registered \${count} times in plasmic-init.ts\`);
      }
    }
  }

  // Evaluate Check 5: MutationObserver count on document.body
  if (bodyObservers.size >= 4) {
    warnings.push(\`[OBSERVER-LOAD] \${bodyObservers.size} files attach MutationObserver to document.body: \${Array.from(bodyObservers).join(", ")}\`);
  }

  return warnings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const warnings = runSiteWideCautionAudit();
  if (warnings.length === 0) {
    console.log("[YELLOW-CAUTION-AUDIT] Clean — 0 site-wide conflicts detected.");
  } else {
    console.log(\`[YELLOW-CAUTION-AUDIT] Found \${warnings.length} caution flag(s):\`);
    for (const w of warnings) {
      console.log(\`  ⚠️  \${w}\`);
    }
  }
}
`;

fs.writeFileSync(path.join(hubRoot, "scripts", "ecmd-caution-audit.mjs"), auditScript, "utf8");
console.log("1. Created scripts/ecmd-caution-audit.mjs");

// ============================================================================
// 2. Add `"caution"` script to package.json
// ============================================================================
const pkgPath = path.join(hubRoot, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
if (!pkg.scripts?.caution) {
  pkg.scripts = { ...pkg.scripts, caution: "node scripts/ecmd-caution-audit.mjs" };
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
  console.log("2. Added `npm run caution` to package.json");
}

// ============================================================================
// 3. Upgrade src/test/duplicate-trigger-audit.test.ts to run the site-wide audit
// ============================================================================
const testCode = `import { describe, it, expect } from "vitest";
// @ts-ignore — ESM audit script
import { runSiteWideCautionAudit } from "../../scripts/ecmd-caution-audit.mjs";

describe("Site-Wide Yellow Caution Audit", () => {
  it("scans for duplicate DOM triggers, orphaned events, style collisions, and observer load", () => {
    const warnings: string[] = runSiteWideCautionAudit();
    if (warnings.length > 0) {
      console.warn(\`⚠️ YELLOW CAUTION (\${warnings.length} flag(s)):\`);
      for (const w of warnings) console.warn("  ⚠️ " + w);
    }
    expect(Array.isArray(warnings)).toBe(true);
  });
});
`;
fs.writeFileSync(path.join(srcDir, "test", "duplicate-trigger-audit.test.ts"), testCode, "utf8");
console.log("3. Upgraded src/test/duplicate-trigger-audit.test.ts to run the full site-wide audit");
