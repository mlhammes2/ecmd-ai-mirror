import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const surfPath = path.join(hubRoot, "src", "components", "EcmdAutomotivePaintSurface.tsx");

if (!fs.existsSync(surfPath)) {
  throw new Error("Missing src/components/EcmdAutomotivePaintSurface.tsx");
}

let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

if (!surf.includes("ECMD_PAINT_TEXT_CASCADE_STYLE")) {
  // Ensure uid is available in EcmdAutomotivePaintSurface
  if (!surf.includes("useId")) {
    surf = surf.replace(
      /import React, \{ useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode \} from "react";/,
      `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";`
    );
  }
  if (!surf.includes("const uid =")) {
    surf = surf.replace(
      /const rootRef = useRef<HTMLDivElement \| null>\(null\);/,
      `const uid = "ecmd-autopaint-" + useId().replace(/[^a-zA-Z0-9]/g, "");\n  const rootRef = useRef<HTMLDivElement | null>(null);`
    );
  }

  const cascadeBlock = `
  const cascadeRulesCss = useMemo(() => {
    if (!resolvedCascadeText) return "";
    const declarations: string[] = [\`color: \${resolvedTextColor} !important;\`];
    if (resolvedFontFamily && resolvedFontFamily !== "inherit") {
      declarations.push(\`font-family: \${resolvedFontFamily} !important;\`);
    }
    if (resolvedFontSizeCss) {
      declarations.push(\`font-size: \${resolvedFontSizeCss} !important;\`);
    }
    if (resolvedFontWeightVal !== undefined) {
      declarations.push(\`font-weight: \${String(resolvedFontWeightVal)} !important;\`);
    }
    if (resolvedLineHeightVal !== undefined) {
      declarations.push(\`line-height: \${String(resolvedLineHeightVal)} !important;\`);
    }
    const declText = declarations.join(" ");
    return \`
/* ECMD_PAINT_TEXT_CASCADE_STYLE */
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"],
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > div,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > span,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > p,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > h1,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > h2,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > h3,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] > h4,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] .__wab_rich_text,
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] .__wab_text {
  \${declText}
}
\`;
  }, [
    uid,
    resolvedCascadeText,
    resolvedTextColor,
    resolvedFontFamily,
    resolvedFontSizeCss,
    resolvedFontWeightVal,
    resolvedLineHeightVal,
  ]);
`;

  surf = surf.replace(
    /(const cascadeContentStyle: CSSProperties = \{[\s\S]*?\n\s*\};)/,
    "$1\n" + cascadeBlock
  );

  surf = surf.replace(
    /data-ecmd-transparent=\{resolvedTransparent \? "true" : "false"\}/,
    `data-ecmd-autopaint-id={uid}\n      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}`
  );

  surf = surf.replace(
    /(<div data-ecmd-cascade-text=\{resolvedCascadeText \? "true" : "false"\} style=\{cascadeContentStyle\}>)/,
    `{cascadeRulesCss && <style dangerouslySetInnerHTML={{ __html: cascadeRulesCss }} />}\n      $1`
  );

  fs.writeFileSync(surfPath, surf, "utf8");
  console.log("Updated EcmdAutomotivePaintSurface.tsx with scoped child container text cascade");
}
