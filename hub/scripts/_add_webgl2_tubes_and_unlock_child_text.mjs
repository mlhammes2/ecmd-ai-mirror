import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const surfPath = path.join(hubRoot, "src", "components", "EcmdAutomotivePaintSurface.tsx");
const initPath = path.join(hubRoot, "src", "plasmic-init.ts");

if (!fs.existsSync(surfPath)) {
  throw new Error("Missing src/components/EcmdAutomotivePaintSurface.tsx");
}

let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

// 1. Add WebGL2 showroom light-tube props if not present
if (!surf.includes("tubeCount?:")) {
  surf = surf.replace(
    /interactiveTiltGlare\?: boolean \| undefined;/,
    `interactiveTiltGlare?: boolean | undefined;\n  enableWebglTubes?: boolean | undefined;\n  tubeCount?: number | undefined;\n  tubeAngle?: number | undefined;\n  tubeIntensity?: number | undefined;`
  );
  surf = surf.replace(
    /textColor,\n\s*autoContrastText = true,/,
    `textColor,\n    autoContrastText = true,\n    enableWebglTubes = true,\n    tubeCount = 3,\n    tubeAngle = 125,\n    tubeIntensity = 75,`
  );
}

// 2. Replace heavy !important cascade lock with non-locking cascade rules so child text edits in Plasmic work freely
const cascadeBlockRegex = /const cascadeRulesCss = useMemo\(\(\) => \{[\s\S]*?\n\s*\}, \[\n\s*uid,[\s\S]*?\n\s*\]\);/;
const unlockedCascadeBlock = `const cascadeRulesCss = useMemo(() => {
    if (!resolvedCascadeText) return "";
    const declarations: string[] = [\`color: \${resolvedTextColor};\`];
    if (resolvedFontFamily && resolvedFontFamily !== "inherit") {
      declarations.push(\`font-family: \${resolvedFontFamily};\`);
    }
    if (resolvedFontSizeCss) {
      declarations.push(\`font-size: \${resolvedFontSizeCss};\`);
    }
    if (resolvedFontWeightVal !== undefined) {
      declarations.push(\`font-weight: \${String(resolvedFontWeightVal)};\`);
    }
    if (resolvedFontLineHeight !== undefined) {
      declarations.push(\`line-height: \${String(resolvedFontLineHeight)};\`);
    }
    const declText = declarations.join(" ");
    return \`
/* ECMD_PAINT_TEXT_CASCADE_UNLOCKED */
[data-ecmd-autopaint-id="\${uid}"] [data-ecmd-cascade-text="true"] {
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
    resolvedFontLineHeight,
  ]);`;

if (cascadeBlockRegex.test(surf)) {
  surf = surf.replace(cascadeBlockRegex, unlockedCascadeBlock);
}

// Ensure resolvedFontLineHeight alias exists cleanly
if (!surf.includes("resolvedFontLineHeight") && surf.includes("resolvedLineHeightVal")) {
  surf = surf.replace(/resolvedLineHeightVal/g, "resolvedFontLineHeight");
}

// 3. Add lightweight post-paint WebGL2 showroom light-tube overlay when enableWebglTubes is true
if (!surf.includes("webglTubeCanvasRef")) {
  surf = surf.replace(
    /const canvasRef = useRef<HTMLCanvasElement \| null>\(null\);/,
    `const canvasRef = useRef<HTMLCanvasElement | null>(null);\n  const webglTubeCanvasRef = useRef<HTMLCanvasElement | null>(null);`
  );

  const webglEffect = `
  useEffect(() => {
    if (resolvedTransparent || !props.enableWebglTubes) return;
    const glCanvas = webglTubeCanvasRef.current;
    if (!glCanvas || typeof glCanvas.getContext !== "function") return;
    const gl = glCanvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) return;

    let rafId = 0;
    let disposed = false;

    const vsSource = \`#version 300 es
      in vec2 aPos;
      out vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    \`;

    const fsSource = \`#version 300 es
      precision highp float;
      in vec2 vUv;
      out vec4 fragColor;
      uniform vec2 uPointer;
      uniform float uAngleDeg;
      uniform float uTubeCount;
      uniform float uIntensity;
      uniform float uTime;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float rad = radians(uAngleDeg);
        float c = cos(rad);
        float s = sin(rad);
        vec2 rot = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + uPointer * 0.25;
        float count = max(1.0, uTubeCount);
        float wave = sin(rot.y * 3.14159265 * count + uTime * 0.6);
        float tube = pow(max(0.0, wave), 14.0);
        float hdr = tube * uIntensity * 0.45;
        vec3 col = vec3(0.95, 0.98, 1.0) * hdr;
        fragColor = vec4(col, clamp(hdr * 0.65, 0.0, 0.55));
      }
    \`;

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uPointer = gl.getUniformLocation(prog, "uPointer");
    const uAngleDeg = gl.getUniformLocation(prog, "uAngleDeg");
    const uTubeCount = gl.getUniformLocation(prog, "uTubeCount");
    const uIntensity = gl.getUniformLocation(prog, "uIntensity");
    const uTime = gl.getUniformLocation(prog, "uTime");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    const renderFrame = (nowMs: number) => {
      if (disposed) return;
      if (typeof document !== "undefined" && document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 1.5);
      const targetW = Math.max(16, Math.round(size.w * dpr));
      const targetH = Math.max(16, Math.round(size.h * dpr));
      if (glCanvas.width !== targetW || glCanvas.height !== targetH) {
        glCanvas.width = targetW;
        glCanvas.height = targetH;
      }
      gl.viewport(0, 0, targetW, targetH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uAngleDeg, Number(props.tubeAngle ?? lgtCfg.lightAngle ?? 125));
      gl.uniform1f(uTubeCount, Number(props.tubeCount ?? 3));
      gl.uniform1f(uIntensity, clamp(Number(props.tubeIntensity ?? 75) / 100, 0, 1));
      gl.uniform1f(uTime, nowMs * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [resolvedTransparent, props.enableWebglTubes, props.tubeCount, props.tubeAngle, props.tubeIntensity, lgtCfg.lightAngle, size.w, size.h, pointer.x, pointer.y]);
`;

  surf = surf.replace(
    /(useEffect\(\(\) => \{\n\s*return \(\) => \{)/,
    webglEffect + "\n  $1"
  );

  surf = surf.replace(
    /(<canvas\s+ref=\{canvasRef\}[\s\S]*?\/>)/,
    `$1
          {(props.enableWebglTubes !== false) && (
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
          )}`
  );
}

fs.writeFileSync(surfPath, surf, "utf8");
console.log("Updated EcmdAutomotivePaintSurface.tsx with non-locking text cascade & WebGL2 showroom light-tubes");

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");
  if (!initSrc.includes("enableWebglTubes:")) {
    initSrc = initSrc.replace(
      /(interactiveTiltGlare:\s*\{\s*type:\s*"boolean",\s*defaultValue:\s*true,\s*displayName:\s*"Interactive Cursor Glare Motion",\s*\},)/,
      `$1
    enableWebglTubes: {
      type: "boolean",
      defaultValue: true,
      displayName: "WebGL2 Showroom Light-Tubes",
    },
    tubeCount: {
      type: "number",
      defaultValue: 3,
      min: 1,
      max: 8,
      displayName: "Showroom Tube Count",
    },
    tubeAngle: {
      type: "number",
      defaultValue: 125,
      min: 0,
      max: 360,
      displayName: "Showroom Tube Angle (deg)",
    },
    tubeIntensity: {
      type: "number",
      defaultValue: 75,
      min: 0,
      max: 100,
      displayName: "Showroom Tube Intensity (%)",
    },`
    );
    fs.writeFileSync(initPath, initSrc, "utf8");
    console.log("Registered WebGL2 showroom light-tube props in src/plasmic-init.ts");
  }
}
