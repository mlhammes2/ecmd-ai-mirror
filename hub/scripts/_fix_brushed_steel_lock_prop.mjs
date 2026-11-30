import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const filePath = path.join(hubRoot, "src", "components", "EcmdBrushedSteelButton.tsx");

if (!fs.existsSync(filePath)) {
  throw new Error("Could not find src/components/EcmdBrushedSteelButton.tsx");
}

let code = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");

// 1. Ensure lockPositionWhenSelected?: boolean is present in props type/interface if one exists
if (!/lockPositionWhenSelected\s*\?:/.test(code)) {
  code = code.replace(
    /(interface\s+EcmdBrushedSteelButtonProps[^{]*\{)/,
    "$1\n  lockPositionWhenSelected?: boolean;"
  );
  code = code.replace(
    /(type\s+EcmdBrushedSteelButtonProps\s*=\s*\{)/,
    "$1\n  lockPositionWhenSelected?: boolean;"
  );
}

// 2. Ensure lockPositionWhenSelected is declared/destructured inside EcmdBrushedSteelButton
const fnMatch = code.match(/(export\s+(?:default\s+)?function\s+EcmdBrushedSteelButton\s*\(([\s\S]*?)\)\s*\{)/) ||
                code.match(/(function\s+EcmdBrushedSteelButton\s*\(([\s\S]*?)\)\s*\{)/);

if (fnMatch) {
  const fullSigStart = fnMatch[0];
  const paramsText = fnMatch[2];
  const insertPos = fnMatch.index + fullSigStart.length;

  if (!paramsText.includes("lockPositionWhenSelected") && !code.slice(insertPos, insertPos + 600).includes("lockPositionWhenSelected")) {
    // If params are an object destructuring pattern like ({ a, b }: Props)
    const braceCloseIdx = paramsText.lastIndexOf("}");
    if (braceCloseIdx !== -1 && paramsText.includes("{")) {
      const updatedSig = fullSigStart.replace(
        /(\}\s*(?::\s*[^)]+)?\s*\)\s*\{)$/,
        ",\n  lockPositionWhenSelected = false,\n$1"
      );
      code = code.replace(fullSigStart, updatedSig);
    } else if (paramsText.trim().length > 0) {
      // Single props parameter like (props: EcmdBrushedSteelButtonProps)
      const propsArgName = paramsText.split(":")[0].trim().replace(/[^A-Za-z0-9_$]/g, "") || "props";
      code =
        code.slice(0, insertPos) +
        `\n  const lockPositionWhenSelected = Boolean((${propsArgName} as { lockPositionWhenSelected?: boolean } | undefined)?.lockPositionWhenSelected);` +
        code.slice(insertPos);
    } else {
      code =
        code.slice(0, insertPos) +
        `\n  const lockPositionWhenSelected = false;` +
        code.slice(insertPos);
    }
  }
} else {
  // Fallback arrow function: const EcmdBrushedSteelButton = (...) => {
  const arrowMatch = code.match(/((?:export\s+)?const\s+EcmdBrushedSteelButton\s*=\s*(?:\([^)]*\)|[A-Za-z0-9_$]+)\s*(?::\s*[^=]+)?=>\s*\{)/);
  if (arrowMatch) {
    const pos = arrowMatch.index + arrowMatch[0].length;
    if (!code.slice(pos, pos + 600).includes("lockPositionWhenSelected")) {
      code =
        code.slice(0, pos) +
        `\n  const lockPositionWhenSelected = false;` +
        code.slice(pos);
    }
  }
}

// 3. Last-resort safety guard before line 510 if still referenced outside scope
const lines = code.split("\n");
const line510 = lines[509] || "";
if (line510.includes("lockPositionWhenSelected")) {
  // Check if declared in any enclosing block above line 510
  const aboveText = lines.slice(0, 510).join("\n");
  if (!/(?:const|let|var)\s+lockPositionWhenSelected\b|lockPositionWhenSelected\s*=/.test(aboveText)) {
    lines[509] = line510.replace(/\blockPositionWhenSelected\b/g, "false");
    code = lines.join("\n");
  }
}

fs.writeFileSync(filePath, code, "utf8");
console.log("Patched src/components/EcmdBrushedSteelButton.tsx for lockPositionWhenSelected.");
