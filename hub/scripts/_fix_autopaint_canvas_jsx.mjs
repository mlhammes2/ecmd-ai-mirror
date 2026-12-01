import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const surfPath = path.join(hubRoot, "src", "components", "EcmdAutomotivePaintSurface.tsx");

if (!fs.existsSync(surfPath)) {
  throw new Error("Missing src/components/EcmdAutomotivePaintSurface.tsx");
}

let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

// Fix malformed conditional canvas block around {!resolvedTransparent && (...)}
const badCanvasBlockRe = /\{!resolvedTransparent && \([\s\S]*?webglTubeCanvasRef[\s\S]*?\)\s*\}\s*\)/m;
const cleanCanvasBlock = `{!resolvedTransparent && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              borderRadius: "inherit",
              pointerEvents: "none",
              zIndex: 0,
              display: "block",
            }}
          />
          {props.enableWebglTubes !== false && (
            <canvas
              ref={webglTubeCanvasRef}
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                borderRadius: "inherit",
                pointerEvents: "none",
                zIndex: 1,
                display: "block",
              }}
            />
          )}
        </>
      )}`;

if (badCanvasBlockRe.test(surf)) {
  surf = surf.replace(badCanvasBlockRe, cleanCanvasBlock);
} else {
  // Fallback if slightly differently formatted: clean up stray `)}` before `{showFloorGlow`
  surf = surf.replace(/\}\s*\)\s*\n(\s*\{showFloorGlow)/m, "}\n      $1");
}

fs.writeFileSync(surfPath, surf, "utf8");
console.log("Repaired canvas JSX block in src/components/EcmdAutomotivePaintSurface.tsx");
