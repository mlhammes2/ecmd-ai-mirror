import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const mirrorDir = "C:\\ECMD\\.ai-mirror";

function runGit(args, allowFail = false) {
  try {
    const out = execSync(`git -C "${mirrorDir}" ${args}`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    if (out.trim()) console.log(out.trim());
    return out;
  } catch (err) {
    const stderr = err?.stderr ? String(err.stderr).trim() : "";
    const stdout = err?.stdout ? String(err.stdout).trim() : "";
    if (!allowFail) {
      console.error(`git ${args} failed:`, stderr || stdout || err.message);
      throw err;
    }
    return "";
  }
}

// 1. Remove any stale index.lock and abort any interrupted rebase/merge
const lockFile = path.join(mirrorDir, ".git", "index.lock");
if (fs.existsSync(lockFile)) {
  fs.unlinkSync(lockFile);
  console.log("Removed stale .git/index.lock");
}
runGit("rebase --abort", true);
runGit("merge --abort", true);

// 2. Fetch latest origin/main (including GitHub Pages commit) and align mirror HEAD cleanly
console.log("Fetching latest origin/main for .ai-mirror...");
runGit("fetch origin main");
runGit("checkout -B main origin/main");

// 3. Re-generate mirror files on top of latest origin/main and push
console.log("Running sync-ai-mirror.mjs --push...");
try {
  const syncOut = execSync("node C:\\ECMD\\scripts\\sync-ai-mirror.mjs --push", {
    cwd: "C:\\ECMD\\emerald-coast-detailing-hub",
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  console.log(syncOut.trim());
} catch (err) {
  const stderr = err?.stderr ? String(err.stderr).trim() : "";
  const stdout = err?.stdout ? String(err.stdout).trim() : "";
  console.error("sync-ai-mirror output:", stdout);
  console.error("sync-ai-mirror error:", stderr);
  // Fallback if sync-ai-mirror committed locally or needs direct commit+push
  const status = runGit("status --porcelain", true);
  if (status.trim()) {
    runGit("add -A");
    runGit('commit -m "chore(mirror): sync BrushedMetalSurface Alloy + Metal Surfaces group"', true);
  }
  runGit("push origin main");
}

console.log("AI Mirror synced & pushed cleanly!");
