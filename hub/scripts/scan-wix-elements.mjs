import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const hubSrcDir = path.join(hubRoot, "src");
const wixRunnerDir = "C:\\ECMD\\.ai-mirror\\runner\\src";
const outPath = path.join(hubRoot, "public", "wix-element-index.json");

// Short file table -> integer index so 1,000+ element mappings compress into ~18 KB!
const files = [];
const fileToIdx = new Map();
function regFile(tag) {
  if (!fileToIdx.has(tag)) {
    fileToIdx.set(tag, files.length);
    files.push(tag);
  }
  return fileToIdx.get(tag);
}

const elementMap = new Map(); // elementId -> Set<fileIdx>
const stateMap = new Map();   // stateName -> Set<fileIdx>

function addHit(map, key, fIdx) {
  if (!key || key.length < 2 || key.length > 64) return;
  if (/^[0-9a-fA-F]{3,8}$/.test(key)) return; // skip hex colors like #0F172A!
  if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(key)) return;
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  set.add(fIdx);
}

function scanSourceText(txt, tag) {
  const fIdx = regFile(tag);
  const patterns = [
    /\$w\(\s*["'`]#([a-zA-Z0-9_-]+)["'`]\s*\)/g,
    /getElementById\(\s*["'`]([a-zA-Z0-9_-]+)["'`]\s*\)/g,
    /\[id=["']([a-zA-Z0-9_-]+)["']\]/g,
    /querySelector(?:All)?(?:<[^>]+>)?\([^)]*?#([a-zA-Z][a-zA-Z0-9_-]{2,})/g,
    /closest(?:<[^>]+>)?\([^)]*?#([a-zA-Z][a-zA-Z0-9_-]{2,})/g,
    /(?:boxId|triggerId|overlayId|modalId|msbId)\s*:\s*["']([a-zA-Z0-9_-]+)["']/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(txt)) !== null) {
      addHit(elementMap, m[1], fIdx);
    }
  }

  const statePatterns = [
    /changeState\(\s*["'`]([a-zA-Z0-9_-]+)["'`]\s*\)/g,
    /dispatchMsbState\([^,]+,\s*["'`]([a-zA-Z0-9_-]+)["'`]/g,
    /\b([a-zA-Z0-9]+(?:ProfileState|LightboxState|PopupState|PromptsState|MessageState|IncludeState|JobState))\b/g,
  ];
  for (const sre of statePatterns) {
    let sm;
    while ((sm = sre.exec(txt)) !== null) {
      addHit(stateMap, sm[1], fIdx);
    }
  }
}

function walkDir(dir, prefix, exts) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git" || ent.name === "test") continue;
    const full = path.join(dir, ent.name);
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      walkDir(full, rel, exts);
    } else if (exts.some((ext) => ent.name.toLowerCase().endsWith(ext))) {
      try {
        scanSourceText(fs.readFileSync(full, "utf8"), rel);
      } catch {}
    }
  }
}

walkDir(wixRunnerDir, "wix", [".js", ".jsw"]);
walkDir(hubSrcDir, "hub:src", [".ts", ".tsx"]);

const elementsObj = {};
for (const [el, set] of Array.from(elementMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
  elementsObj[el] = Array.from(set).map((i) => files[i]);
}

const statesObj = {};
for (const [st, set] of Array.from(stateMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
  statesObj[st] = Array.from(set).map((i) => files[i]);
}

const outPayload = {
  generatedAt: new Date().toISOString(),
  totalElements: Object.keys(elementsObj).length,
  totalStates: Object.keys(statesObj).length,
  totalFilesIndexed: files.length,
  pinCommandHint: "node scripts/ai-pin.mjs <elementId_or_fileName_1> <elementId_or_fileName_2>",
  states: statesObj,
  elements: elementsObj,
};

fs.writeFileSync(outPath, JSON.stringify(outPayload), "utf8");
console.log(
  `[element-index] Indexed ${outPayload.totalElements} #elementIds & ${outPayload.totalStates} MSB states across ${files.length} Wix+Hub files (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`
);
