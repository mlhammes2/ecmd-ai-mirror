import fs from "node:fs";
import path from "node:path";

const surfPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAutomotivePaintSurface.tsx");
let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

if (!surf.includes("font?: string | undefined;")) {
  surf = surf.replace(
    /fontFamily\?: string \| undefined;/,
    "fontFamily?: string | undefined;\n  font?: string | undefined;"
  );
  fs.writeFileSync(surfPath, surf, "utf8");
  console.log("Added optional font prop to EcmdAutomotivePaintSurfaceProps");
}
