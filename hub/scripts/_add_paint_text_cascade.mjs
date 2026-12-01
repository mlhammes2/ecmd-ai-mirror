import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Update EcmdAutomotivePaintSurface.tsx to cascade text attributes to children cleanly
const surfPath = path.join(srcDir, "components", "EcmdAutomotivePaintSurface.tsx");
if (fs.existsSync(surfPath)) {
  let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

  if (!surf.includes("cascadeTextToChildren")) {
    surf = surf.replace(
      /autoContrastText\?: boolean \| undefined;/,
      `autoContrastText?: boolean | undefined;\n  cascadeTextToChildren?: boolean | undefined;\n  fontFamily?: string | undefined;\n  fontSize?: string | number | undefined;\n  fontWeight?: string | number | undefined;\n  lineHeight?: string | number | undefined;`
    );

    surf = surf.replace(
      /textColor,\n\s*autoContrastText = true,/,
      `textColor,\n    autoContrastText = true,\n    cascadeTextToChildren = true,\n    fontFamily,\n    fontSize,\n    fontWeight,\n    lineHeight,`
    );

    const cascadeSnippet = `
  const resolvedCascadeText = props.cascadeTextToChildren !== false;
  const resolvedFontFamily = (fontFamily ?? props.font ?? "").trim();
  const resolvedFontSizeCss =
    fontSize !== undefined && String(fontSize).trim() !== ""
      ? toCssMeasure(fontSize, "")
      : "";
  const resolvedFontWeightVal =
    fontWeight !== undefined && String(fontWeight).trim() !== "" ? fontWeight : undefined;
  const resolvedLineHeightVal =
    lineHeight !== undefined && String(lineHeight).trim() !== "" ? lineHeight : undefined;

  const cascadeContentStyle: CSSProperties = {
    position: "relative",
    zIndex: 1,
    width: "100%",
    height: "100%",
    ...(resolvedCascadeText
      ? {
          color: "inherit",
          ...(resolvedFontFamily && resolvedFontFamily !== "inherit" ? { fontFamily: resolvedFontFamily } : {}),
          ...(resolvedFontSizeCss ? { fontSize: resolvedFontSizeCss } : {}),
          ...(resolvedFontWeightVal !== undefined
            ? { fontWeight: resolvedFontWeightVal as CSSProperties["fontWeight"] }
            : {}),
          ...(resolvedLineHeightVal !== undefined ? { lineHeight: resolvedLineHeightVal } : {}),
        }
      : {
          color: "initial",
        }),
  };
`;

    surf = surf.replace(
      /(const shadowDepth = resolvedTransparent \? 0 :)/,
      cascadeSnippet + "\n  $1"
    );

    surf = surf.replace(
      /<div style=\{\{ position: "relative", zIndex: 1, width: "100%", height: "100%" \}\}>\{children\}<\/div>/,
      `<div data-ecmd-cascade-text={resolvedCascadeText ? "true" : "false"} style={cascadeContentStyle}>{children}</div>`
    );

    fs.writeFileSync(surfPath, surf, "utf8");
    console.log("1. Added text attribute cascading to EcmdAutomotivePaintSurface.tsx");
  }
}

// 2. Expose cascadeTextToChildren & text typography cascade fields in src/plasmic-init.ts
const initPath = path.join(srcDir, "plasmic-init.ts");
if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");
  if (!initSrc.includes("cascadeTextToChildren:")) {
    initSrc = initSrc.replace(
      /(autoContrastText:\s*\{\s*type:\s*"boolean",\s*defaultValue:\s*true,\s*displayName:\s*"Auto Contrast Text",\s*\},)/,
      `$1
    cascadeTextToChildren: {
      type: "boolean",
      defaultValue: true,
      displayName: "Cascade Text Attributes to Children",
    },
    fontFamily: {
      type: "string",
      displayName: "Cascade Font Family",
      placeholder: 'e.g. "DM Sans", sans-serif',
    },
    fontSize: {
      type: "string",
      displayName: "Cascade Font Size (px/rem)",
    },
    fontWeight: {
      type: "string",
      displayName: "Cascade Font Weight (400-800)",
    },
    lineHeight: {
      type: "string",
      displayName: "Cascade Line Height",
    },`
    );
    fs.writeFileSync(initPath, initSrc, "utf8");
    console.log("2. Registered text cascade props on AutomotivePaintSurface in src/plasmic-init.ts");
  }
}
