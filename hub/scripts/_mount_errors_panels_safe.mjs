import fs from "node:fs";
import path from "node:path";

try {
  const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
  const srcDir = path.join(hubRoot, "src");

  // 1. Ensure #ecmd-architecture-index-json in EcmdArchitectureIndexPanel.tsx is always crisp & legible (no hidden/tiny box)
  const panelPath = path.join(srcDir, "components", "EcmdArchitectureIndexPanel.tsx");
  if (fs.existsSync(panelPath)) {
    let pSrc = fs.readFileSync(panelPath, "utf8");
    pSrc = pSrc.replace(
      /marginTop:\s*showRawJson\s*\?\s*"12px"\s*:\s*"0px"[\s\S]*?whiteSpace:\s*"pre-wrap",/,
      `marginTop: "12px",
          maxHeight: showRawJson ? "440px" : "120px",
          overflow: "auto",
          padding: "10px 12px",
          borderRadius: "8px",
          background: "#020617",
          border: "1px solid #1E293B",
          color: "#CBD5E1",
          fontSize: "11px",
          lineHeight: 1.45,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          whiteSpace: "pre-wrap",`
    );
    fs.writeFileSync(panelPath, pSrc, "utf8");
  }

  // 2. Find the exact /errors page component case-insensitively
  function walkTsx(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkTsx(full, acc);
      else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(full);
    }
    return acc;
  }

  const allTsx = walkTsx(srcDir);
  const realErrorsPage =
    allTsx.find((f) => {
      const txt = fs.readFileSync(f, "utf8");
      return /unified full-stack error/i.test(txt) || txt.includes("Single source of truth for Compiler/TSC");
    }) ||
    allTsx.find((f) => fs.readFileSync(f, "utf8").includes('id="ecmd-unified-errors-json"'));

  if (!realErrorsPage) {
    throw new Error("Could not locate /errors component in src/");
  }

  console.log("Matched /errors component:", path.relative(hubRoot, realErrorsPage));

  let errSrc = fs.readFileSync(realErrorsPage, "utf8").replace(/\r\n/g, "\n");

  let relCardImp = path
    .relative(path.dirname(realErrorsPage), path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard"))
    .replace(/\\/g, "/");
  if (!relCardImp.startsWith(".")) relCardImp = "./" + relCardImp;

  let relArchImp = path
    .relative(path.dirname(realErrorsPage), path.join(srcDir, "components", "EcmdArchitectureIndexPanel"))
    .replace(/\\/g, "/");
  if (!relArchImp.startsWith(".")) relArchImp = "./" + relArchImp;

  if (!errSrc.includes("EcmdWorkflowTwoWindowCard")) {
    errSrc = `import { EcmdWorkflowTwoWindowCard } from "${relCardImp}";\n` + errSrc;
  }
  if (!errSrc.includes("EcmdArchitectureIndexPanel")) {
    errSrc = `import { EcmdArchitectureIndexPanel } from "${relArchImp}";\n` + errSrc;
  }

  if (!errSrc.includes("<EcmdWorkflowTwoWindowCard />")) {
    // Place Persistent Boot-Up Reminder right above the main Errors & Issues hero header (or at the top of the page container),
    // and place the 0ms Master Brain Index + Source Loader at the bottom of /errors!
    const heroMatch = errSrc.match(/unified full-stack error/i);
    let insertedTop = false;

    if (heroMatch && heroMatch.index !== undefined) {
      const beforeHero = errSrc.slice(0, heroMatch.index);
      const containerMatches = [...beforeHero.matchAll(/<(main|div)\b[^>]*>/g)];
      if (containerMatches.length > 0) {
        const outer = containerMatches[0];
        const pos = outer.index + outer[0].length;
        errSrc = errSrc.slice(0, pos) + "\n      <EcmdWorkflowTwoWindowCard />" + errSrc.slice(pos);
        insertedTop = true;
      }
    }

    const lastMainClose = errSrc.lastIndexOf("</main>");
    const lastDivClose = errSrc.lastIndexOf("</div>");
    const closeIdx = lastMainClose !== -1 ? lastMainClose : lastDivClose;

    if (closeIdx === -1) {
      throw new Error("Could not find closing container tag in " + realErrorsPage);
    }

    const bottomInsert =
      (insertedTop ? "" : "      <EcmdWorkflowTwoWindowCard />\n") +
      "      <EcmdArchitectureIndexPanel />\n    ";
    errSrc = errSrc.slice(0, closeIdx) + bottomInsert + errSrc.slice(closeIdx);

    fs.writeFileSync(realErrorsPage, errSrc, "utf8");
    console.log("Mounted <EcmdWorkflowTwoWindowCard /> + <EcmdArchitectureIndexPanel /> into", path.relative(hubRoot, realErrorsPage));
  } else {
    console.log("Both panels already mounted in", path.relative(hubRoot, realErrorsPage));
  }

  // Clean accidental mount in PsErrorsOnlyBox.tsx if separate
  const psBoxPath = path.join(srcDir, "components", "PsErrorsOnlyBox.tsx");
  if (fs.existsSync(psBoxPath) && path.resolve(psBoxPath) !== path.resolve(realErrorsPage)) {
    let psSrc = fs.readFileSync(psBoxPath, "utf8");
    if (psSrc.includes("EcmdArchitectureIndexPanel")) {
      psSrc = psSrc
        .replace(/import\s+\{\s*EcmdArchitectureIndexPanel\s*\}\s+from\s+["'][^"']+["'];\r?\n?/g, "")
        .replace(/\s*<EcmdArchitectureIndexPanel\s*\/>\r?\n?/g, "\n");
      fs.writeFileSync(psBoxPath, psSrc, "utf8");
    }
  }
} catch (err) {
  console.log("SCRIPT ERROR:", err && err.stack ? err.stack : String(err));
  process.exit(1);
}
