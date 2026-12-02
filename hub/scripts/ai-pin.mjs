import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const wixRoot = "C:\\ECMD\\.ai-mirror\\runner\\src";
const tablesDir = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\tables";
const indexFile = path.join(hubRoot, "public", "wix-element-index.json");
const outPinFile = path.join(hubRoot, "public", "ai-pinned-focus.json");

const args = process.argv.slice(2).filter((a) => a && a !== "--");
if (args.length === 0 || args[0] === "--clear") {
  fs.writeFileSync(outPinFile, JSON.stringify({ updatedAt: new Date().toISOString(), items: [] }), "utf8");
  console.log("[ai-pin] Cleared pinned focus box on /errors.");
  process.exit(0);
}

const elIndex = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : { elements: {}, states: {} };
const resolvedPaths = new Set();

function findMatchingFilesInDir(baseDir, tagPrefix, query) {
  if (!fs.existsSync(baseDir)) return;
  const q = query.toLowerCase();
  const walk = (d, rel = "") => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (ent.name === "node_modules" || ent.name === ".git") continue;
      const full = path.join(d, ent.name);
      const r = rel ? `${rel}/${ent.name}` : ent.name;
      if (ent.isDirectory()) walk(full, r);
      else if (r.toLowerCase().includes(q)) resolvedPaths.add(`${tagPrefix}:${r}`);
    }
  };
  walk(baseDir);
}

for (const rawArg of args) {
  const clean = rawArg.replace(/^#/, "").trim();
  // 1. Check exact element ID or state name in index!
  const elHits = elIndex.elements?.[clean] || elIndex.states?.[clean];
  if (Array.isArray(elHits)) {
    elHits.forEach((h) => resolvedPaths.add(h));
  }
  // 2. Also match by filename / table name substring
  findMatchingFilesInDir(path.join(hubRoot, "src"), "hub:src", clean);
  findMatchingFilesInDir(wixRoot, "wix", clean);
  if (fs.existsSync(tablesDir)) {
    for (const f of fs.readdirSync(tablesDir)) {
      if (f.toLowerCase().includes(clean.toLowerCase())) {
        resolvedPaths.add(`db:${f}`);
      }
    }
  }
}

const pinnedItems = [];
for (const ref of resolvedPaths) {
  let fullPath = "";
  if (ref.startsWith("hub:src/")) fullPath = path.join(hubRoot, "src", ref.slice("hub:src/".length));
  else if (ref.startsWith("wix/")) fullPath = path.join(wixRoot, ref.slice("wix/".length));
  else if (ref.startsWith("wix:")) fullPath = path.join(wixRoot, ref.slice("wix:".length));
  else if (ref.startsWith("hub:src:")) fullPath = path.join(hubRoot, "src", ref.slice("hub:src:".length));
  else if (ref.startsWith("db:")) fullPath = path.join(tablesDir, ref.slice("db:".length));

  if (fullPath && fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, "utf8");
    pinnedItems.push({
      ref,
      chars: content.length,
      content: content.slice(0, 120000),
    });
  }
}

fs.writeFileSync(
  outPinFile,
  JSON.stringify({ updatedAt: new Date().toISOString(), source: "ai-pin", exitCode: 0, query: args, items: pinnedItems, output: pinnedItems.map((p) => `=== ${p.ref} ===\n${p.content}`).join("\n\n") }, null, 2),
  "utf8"
);
console.log(`[ai-pin] Pinned ${pinnedItems.length} file(s) to Position #1 on /errors for query: ${args.join(", ")}`);
