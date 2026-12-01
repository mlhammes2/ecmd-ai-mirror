import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const mode = (process.argv[2] || "supabase").toLowerCase();

const run = (cmd) => {
  console.log("> " + cmd);
  return execSync(cmd, { cwd: hubRoot, encoding: "utf8", stdio: "pipe" });
};

const outLog = [];
try {
  outLog.push(run("node scripts/scan-wix-elements.mjs"));
  outLog.push(run("node scripts/generate-architecture-index.mjs"));
  outLog.push(run("node scripts/build-supabase-micro-vault.mjs"));

  if (mode === "supabase" || mode === "all") {
    if (fs.existsSync(path.join(hubRoot, "scripts", "sync-csvs-to-supabase.mjs"))) {
      outLog.push(run("node scripts/sync-csvs-to-supabase.mjs"));
    }
    if (fs.existsSync(path.join(hubRoot, "scripts", "sync-plasmic-hydration.mjs"))) {
      outLog.push(run("node scripts/sync-plasmic-hydration.mjs"));
    }
    // Pull fresh Supabase snapshots to C:\ECMD\.ai-mirror without pushing GitHub unless requested
    if (mode === "supabase" && fs.existsSync("C:\\ECMD\\scripts\\sync-ai-mirror.mjs")) {
      outLog.push(run("node C:\\ECMD\\scripts\\sync-ai-mirror.mjs"));
    }
    outLog.push(run("node scripts/build-supabase-micro-vault.mjs"));
  }

  if (mode === "github" || mode === "all") {
    if (fs.existsSync("C:\\ECMD\\scripts\\sync-ai-mirror.mjs")) {
      outLog.push(run("node C:\\ECMD\\scripts\\sync-ai-mirror.mjs --push"));
    }
  }

  console.log(`[sync-cloud-now] Completed '${mode}' sync cleanly!`);
} catch (err) {
  console.error("[sync-cloud-now] Error:", err.message || err);
  process.exit(1);
}
