import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Create src/components/EcmdMsbContainer.tsx
// ============================================================================
const msbCode = `import React, { useEffect, useMemo, useRef, useState } from "react";

export type MsbTransitionType = "none" | "fade" | "inner-slide" | "coverflow-3d";
export type MsbTransitionDirection = "auto" | "forward" | "backward";

export interface EcmdMsbContainerProps {
  id?: string | undefined;
  msbId?: string | undefined;
  activeState?: string | undefined;
  studioShowAll?: boolean | undefined;
  transitionType?: MsbTransitionType | undefined;
  transitionDurationMs?: number | undefined;
  transitionDirection?: MsbTransitionDirection | undefined;
  clipOverflow?: boolean | undefined;
  fixedHeight?: string | undefined;
  themeGroup?: string | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
  children?: React.ReactNode;
}

function getChildStateKey(child: React.ReactNode, index: number): string {
  if (React.isValidElement(child)) {
    const p = child.props as Record<string, any> | null;
    const explicit =
      p?.["data-msb-state"] ||
      p?.msbState ||
      p?.id ||
      p?.name ||
      "";
    if (String(explicit).trim()) return String(explicit).trim();
  }
  return \`state\${index + 1}\`;
}

export function EcmdMsbContainer({
  id,
  msbId = "mainLightboxMsb",
  activeState = "",
  studioShowAll = false,
  transitionType = "inner-slide",
  transitionDurationMs = 240,
  transitionDirection = "auto",
  clipOverflow = true,
  fixedHeight = "auto",
  themeGroup = "msb",
  className = "",
  style,
  children,
}: EcmdMsbContainerProps) {
  const childArray = useMemo(() => React.Children.toArray(children), [children]);
  const stateKeys = useMemo(
    () => childArray.map((c, i) => getChildStateKey(c, i)),
    [childArray]
  );

  const defaultKey = activeState?.trim() || stateKeys[0] || "state1";
  const [currentState, setCurrentState] = useState<string>(defaultKey);
  const [phase, setPhase] = useState<"idle" | "exit" | "enter">("idle");
  const [dir, setDir] = useState<"forward" | "backward">("forward");
  const timerRef = useRef<number | null>(null);

  const safeDuration = Math.max(60, Math.min(1200, Number(transitionDurationMs) || 240));
  const halfDuration = Math.round(safeDuration / 2);

  const transitionTo = (nextState: string, requestedDir: MsbTransitionDirection = transitionDirection) => {
    const target = nextState.trim();
    if (!target || target === currentState) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (transitionType === "none") {
      setCurrentState(target);
      setPhase("idle");
      return;
    }

    let resolvedDir: "forward" | "backward" = "forward";
    if (requestedDir === "forward" || requestedDir === "backward") {
      resolvedDir = requestedDir;
    } else {
      const prevIdx = stateKeys.indexOf(currentState);
      const nextIdx = stateKeys.indexOf(target);
      resolvedDir = nextIdx >= 0 && prevIdx >= 0 && nextIdx < prevIdx ? "backward" : "forward";
    }

    setDir(resolvedDir);
    setPhase("exit");

    timerRef.current = window.setTimeout(() => {
      setCurrentState(target);
      setPhase("enter");
      timerRef.current = window.setTimeout(() => {
        setPhase("idle");
        timerRef.current = null;
      }, halfDuration);
    }, halfDuration);
  };

  // Sync with prop changes (e.g. switching Active State in Plasmic Studio)
  useEffect(() => {
    const next = activeState?.trim();
    if (next && next !== currentState) {
      transitionTo(next, transitionDirection);
    }
  }, [activeState]);

  // Listen for global state-change events: new CustomEvent("ecmd-msb-set-state", { detail: { msbId, state, direction } })
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onSetState = (e: Event) => {
      const ce = e as CustomEvent;
      const targetMsb = String(ce.detail?.msbId || "").trim().toLowerCase();
      const myMsb = String(msbId || id || "").trim().toLowerCase();
      if (!targetMsb || targetMsb !== myMsb) return;
      const nextState = String(ce.detail?.state || "").trim();
      if (nextState) {
        transitionTo(nextState, ce.detail?.direction || "auto");
      }
    };
    window.addEventListener("ecmd-msb-set-state", onSetState);
    return () => window.removeEventListener("ecmd-msb-set-state", onSetState);
  }, [msbId, id, currentState, transitionType, safeDuration, stateKeys]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const stageTransform = (): React.CSSProperties => {
    if (transitionType === "none" || phase === "idle") {
      return {
        opacity: 1,
        transform: "translate3d(0, 0, 0) rotateY(0deg) scale(1)",
        transition: \`transform \${halfDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity \${halfDuration}ms ease\`,
      };
    }

    if (transitionType === "fade") {
      return {
        opacity: phase === "exit" ? 0 : 1,
        transition: \`opacity \${halfDuration}ms ease\`,
      };
    }

    const sign = dir === "forward" ? 1 : -1;

    if (transitionType === "inner-slide") {
      if (phase === "exit") {
        return {
          opacity: 0,
          transform: \`translate3d(\${-100 * sign}%, 0, 0)\`,
          transition: \`transform \${halfDuration}ms cubic-bezier(0.4, 0, 0.2, 1), opacity \${halfDuration}ms ease\`,
        };
      }
      return {
        opacity: 1,
        transform: "translate3d(0, 0, 0)",
        transition: \`transform \${halfDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity \${halfDuration}ms ease\`,
      };
    }

    // coverflow-3d
    if (phase === "exit") {
      return {
        opacity: 0,
        transform: \`translate3d(\${-28 * sign}%, 0, -140px) rotateY(\${-34 * sign}deg) scale(0.9)\`,
        transition: \`transform \${halfDuration}ms cubic-bezier(0.4, 0, 0.2, 1), opacity \${halfDuration}ms ease\`,
      };
    }
    return {
      opacity: 1,
      transform: "translate3d(0, 0, 0) rotateY(0deg) scale(1)",
      transition: \`transform \${halfDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity \${halfDuration}ms ease\`,
    };
  };

  const activeIndex = stateKeys.findIndex(
    (k) => k.toLowerCase() === currentState.toLowerCase()
  );
  const resolvedIndex = activeIndex >= 0 ? activeIndex : 0;
  const resolvedThemeGroup = themeGroup && themeGroup !== "none" ? themeGroup : undefined;

  return (
    <div
      id={id?.trim() || undefined}
      data-ecmd-msb-id={msbId?.trim() || undefined}
      data-ecmd-msb-state={stateKeys[resolvedIndex] || currentState}
      data-ecmd-transition={transitionType}
      data-ecmd-theme-group={resolvedThemeGroup}
      className={\`ecmd-msb-container \${className}\`.trim()}
      style={{
        position: "relative",
        width: "100%",
        height: fixedHeight || "auto",
        overflow: clipOverflow ? "hidden" : "visible",
        perspective: transitionType === "coverflow-3d" ? "1100px" : undefined,
        ...style,
      }}
    >
      {studioShowAll ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
          {childArray.map((child, idx) => (
            <div key={stateKeys[idx] || idx} data-ecmd-msb-preview-item={stateKeys[idx]}>
              {child}
            </div>
          ))}
        </div>
      ) : (
        <div
          className="ecmd-msb-stage"
          style={{
            width: "100%",
            height: fixedHeight && fixedHeight !== "auto" ? "100%" : "auto",
            transformStyle: transitionType === "coverflow-3d" ? "preserve-3d" : undefined,
            willChange: "transform, opacity",
            ...stageTransform(),
          }}
        >
          {childArray[resolvedIndex] ?? null}
        </div>
      )}
    </div>
  );
}
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdMsbContainer.tsx"), msbCode, "utf8");
console.log("1. Created src/components/EcmdMsbContainer.tsx");

// ============================================================================
// 2. Register Container: MSB in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("EcmdMsbContainer")) {
  // Add import near EcmdModalShell import
  if (initSrc.includes("EcmdModalShell")) {
    initSrc = initSrc.replace(
      /(import\s+\{[^}]*EcmdModalShell[^}]*\}\s+from\s+["'][^"']+["'];)/,
      `$1\nimport { EcmdMsbContainer } from "./components/EcmdMsbContainer";`
    );
  } else {
    initSrc = `import { EcmdMsbContainer } from "./components/EcmdMsbContainer";\n` + initSrc;
  }

  const registration = `
registerEcmdComponent(EcmdMsbContainer, {
  name: "EcmdMsbContainer",
  displayName: "Container: MSB",
  description: "Multi-State Box container with built-in 3D Coverflow, Inner-Slide, and Fade state transitions + MSB Site Theme Group.",
  props: {
    id: { type: "string", displayName: "HTML ID" },
    msbId: { type: "string", displayName: "MSB ID", defaultValue: "mainLightboxMsb" },
    activeState: { type: "string", displayName: "Active State", defaultValue: "state1" },
    studioShowAll: { type: "boolean", displayName: "Studio: Show All States", defaultValue: false },
    transitionType: {
      type: "choice",
      displayName: "Transition Type",
      options: ["inner-slide", "coverflow-3d", "fade", "none"],
      defaultValue: "inner-slide",
    },
    transitionDurationMs: { type: "number", displayName: "Transition Duration (ms)", defaultValue: 240 },
    transitionDirection: {
      type: "choice",
      displayName: "Transition Direction",
      options: ["auto", "forward", "backward"],
      defaultValue: "auto",
    },
    clipOverflow: { type: "boolean", displayName: "Clip Overflow", defaultValue: true },
    fixedHeight: { type: "string", displayName: "Fixed Height", defaultValue: "auto" },
    themeGroup: {
      type: "choice",
      displayName: "Site Theme Group",
      options: ["msb", "none"],
      defaultValue: "msb",
    },
    children: { type: "slot" },
  },
});
`;
  initSrc = initSrc.trimEnd() + "\n" + registration;
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("2. Registered Container: MSB (EcmdMsbContainer) in src/plasmic-init.ts");
}

// ============================================================================
// 3. Add "msb" profile to Site Theme Groups in src/lib/ecmdThemeEngine.ts (if present)
// ============================================================================
const themePath = path.join(srcDir, "lib", "ecmdThemeEngine.ts");
if (fs.existsSync(themePath)) {
  const themeSrc = fs.readFileSync(themePath, "utf8").replace(/\r\n/g, "\n");
  const hasMsb = /["']msb["']/i.test(themeSrc);
  if (hasMsb) {
    console.log("3. Site Theme Engine already includes an MSB profile.");
  } else {
    // Print where theme groups are defined so we can wire it cleanly without guessing schema
    const groupLines = themeSrc
      .split("\n")
      .map((l, i) => ({ line: l, num: i + 1 }))
      .filter(({ line }) => /themeGroup|THEME_GROUPS|groups\s*[:=]|card|modal/i.test(line))
      .slice(0, 12);
    console.log("3. Theme Group locations in src/lib/ecmdThemeEngine.ts (for MSB profile wiring):");
    groupLines.forEach(({ num, line }) => console.log(`   L${num}: ${line.trim()}`));
  }
}
