import fs from "node:fs";
import path from "node:path";

const btnPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdBrushedMetalButton.tsx");
let src = fs.readFileSync(btnPath, "utf8");

const targetBlock = `      <span className="ecmd-metal-btn-face">
        {children ?? <span className="ecmd-metal-btn-label">{resolvedLabel}</span>}
      </span>`;

const replacementBlock = `      <span className="ecmd-metal-btn-face">
        {children ?? <span className="ecmd-metal-btn-label">{resolvedLabel}</span>}
      </span>`;

// Ensure label prop always updates cleanly even when slot is empty or undefined
if (!src.includes("const resolvedLabel =")) {
  throw new Error("Could not find resolvedLabel in EcmdBrushedMetalButton.tsx");
}

src = src.replace(
  'const resolvedLabel = (label ?? "Exterior").trim() || "Exterior";',
  'const resolvedLabel = typeof label === "string" && label.length > 0 ? label : "Exterior";'
);

if (src.includes(targetBlock)) {
  src = src.replace(targetBlock, replacementBlock);
}

fs.writeFileSync(btnPath, src, "utf8");
console.log("Updated EcmdBrushedMetalButton label prop handling!");
