import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
const initPath = path.join(hub, "src", "plasmic-init.ts");
let initCode = fs.readFileSync(initPath, "utf8");

if (!initCode.includes("EcmdStickTo")) {
  const block = [
    "",
    "// === ECMD_STICK_TO_START ===",
    'import { EcmdStickTo } from "./components/EcmdStickTo";',
    "registerEcmdComponent(EcmdStickTo, {",
    '  name: "EcmdStickTo",',
    '  displayName: "Layout: Stick To Target",',
    '  importPath: "./src/components/EcmdStickTo",',
    "  props: {",
    '    enabled: { type: "boolean", defaultValue: true, displayName: "Enable Stick To" },',
    "    side: {",
    '      type: "choice",',
    '      options: [',
    '        { value: "above", label: "Just Above" },',
    '        { value: "below", label: "Just Below" },',
    "      ],",
    '      defaultValue: "above",',
    '      displayName: "Position Relative to Target",',
    "    },",
    '    targetId: { type: "string", defaultValue: "", displayName: "Target Element ID" },',
    '    gapPx: { type: "number", defaultValue: 0, displayName: "Gap (px)" },',
    "    mode: {",
    '      type: "choice",',
    '      options: [',
    '        { value: "fixed-relative", label: "Track Fixed Target" },',
    '        { value: "flow-flush", label: "Flush in Flow" },',
    "      ],",
    '      defaultValue: "fixed-relative",',
    '      displayName: "Attachment Mode",',
    "    },",
    '    children: { type: "slot", displayName: "Content Slot" },',
    "  },",
    "});",
    "// === ECMD_STICK_TO_END ===",
    "",
  ].join("\n");

  initCode += block;
  fs.writeFileSync(initPath, initCode, "utf8");
  console.log("Registered EcmdStickTo in src/plasmic-init.ts");
} else {
  console.log("EcmdStickTo already present in src/plasmic-init.ts");
}

const tsc = spawnSync("npx", ["tsc", "--noEmit"], {
  cwd: hub,
  encoding: "utf8",
  shell: true,
});
console.log(tsc.stdout || "");
console.log(tsc.stderr || "");
if (tsc.status !== 0) {
  process.exit(tsc.status ?? 1);
}
console.log("TSC clean (0 errors)!");
