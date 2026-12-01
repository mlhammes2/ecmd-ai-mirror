import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade src/components/EcmdMsbContainer.tsx
//    - Wix-style Variants Dropdown + Add / Rename / Delete custom control
//    - 8 dedicated state slots (state1..state8)
//    - Preserves native Plasmic Design tools + 3D Coverflow / Inner-Slide / Fade
// ============================================================================
const msbCode = `import React, { useEffect, useMemo, useRef, useState } from "react";

export type MsbTransitionType = "none" | "fade" | "inner-slide" | "coverflow-3d";
export type MsbTransitionDirection = "auto" | "forward" | "backward";

export type VariantSlotId =
  | "state1"
  | "state2"
  | "state3"
  | "state4"
  | "state5"
  | "state6"
  | "state7"
  | "state8";

export const ALL_VARIANT_SLOT_IDS: VariantSlotId[] = [
  "state1",
  "state2",
  "state3",
  "state4",
  "state5",
  "state6",
  "state7",
  "state8",
];

export interface VariantStateDef {
  id: VariantSlotId;
  label: string;
}

export interface VariantsConfigPayload {
  activeId: VariantSlotId;
  states: VariantStateDef[];
}

export function parseVariantsConfig(raw?: string): VariantsConfigPayload {
  if (typeof raw === "string" && raw.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.states) && parsed.states.length > 0) {
        const validStates: VariantStateDef[] = parsed.states
          .filter((s: any) => s && ALL_VARIANT_SLOT_IDS.includes(s.id))
          .map((s: any) => ({
            id: s.id as VariantSlotId,
            label: String(s.label || s.id).trim() || String(s.id),
          }));
        if (validStates.length > 0) {
          const activeId = validStates.some((s) => s.id === parsed.activeId)
            ? (parsed.activeId as VariantSlotId)
            : validStates[0]!.id;
          return { activeId, states: validStates };
        }
      }
    } catch {}
  }
  return {
    activeId: "state1",
    states: [
      { id: "state1", label: "State 1" },
      { id: "state2", label: "State 2" },
    ],
  };
}

export function EcmdVariantsManagerControl(props: any) {
  const cfg = parseVariantsConfig(props?.value);
  const activeStateObj = cfg.states.find((s) => s.id === cfg.activeId) || cfg.states[0]!;

  const commit = (next: VariantsConfigPayload) => {
    const serialized = JSON.stringify(next);
    if (typeof props?.updateValue === "function") props.updateValue(serialized);
    if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) {
      props.onChange(serialized);
    }
  };

  const handleSelect = (nextId: string) => {
    if (!ALL_VARIANT_SLOT_IDS.includes(nextId as VariantSlotId)) return;
    commit({ ...cfg, activeId: nextId as VariantSlotId });
  };

  const handleAddState = () => {
    const used = new Set(cfg.states.map((s) => s.id));
    const nextSlot = ALL_VARIANT_SLOT_IDS.find((id) => !used.has(id));
    if (!nextSlot) return;
    const num = nextSlot.replace("state", "");
    const nextStates = [...cfg.states, { id: nextSlot, label: \`State \${num}\` }];
    commit({ activeId: nextSlot, states: nextStates });
  };

  const handleRename = (nextLabel: string) => {
    const nextStates = cfg.states.map((s) =>
      s.id === activeStateObj.id ? { ...s, label: nextLabel } : s
    );
    commit({ ...cfg, states: nextStates });
  };

  const handleDelete = () => {
    if (cfg.states.length <= 1) return;
    const nextStates = cfg.states.filter((s) => s.id !== activeStateObj.id);
    commit({ activeId: nextStates[0]!.id, states: nextStates });
  };

  const canAdd = cfg.states.length < ALL_VARIANT_SLOT_IDS.length;
  const canDelete = cfg.states.length > 1;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <select
          aria-label="Active Variant"
          value={activeStateObj.id}
          onChange={(e) => handleSelect(e.target.value)}
          style={{
            flex: 1,
            minWidth: 0,
            padding: "5px 7px",
            fontSize: "11.5px",
            fontWeight: 600,
            borderRadius: "6px",
            border: "1px solid #CBD5E1",
            background: "#FFFFFF",
            color: "#0F172A",
            cursor: "pointer",
            outline: "none",
          }}
        >
          {cfg.states.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label} ({s.id})
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!canAdd}
          onClick={handleAddState}
          title={canAdd ? "Add a new empty variant state" : "Max 8 states reached"}
          style={{
            padding: "5px 8px",
            fontSize: "11px",
            fontWeight: 700,
            borderRadius: "6px",
            border: canAdd ? "1px solid rgba(13, 148, 136, 0.45)" : "1px solid #E2E8F0",
            background: canAdd ? "rgba(13, 148, 136, 0.12)" : "#F1F5F9",
            color: canAdd ? "#0F766E" : "#94A3B8",
            cursor: canAdd ? "pointer" : "not-allowed",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          + Add
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <input
          type="text"
          aria-label="Rename active variant"
          value={activeStateObj.label}
          placeholder="Variant name..."
          onChange={(e) => handleRename(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          style={{
            flex: 1,
            minWidth: 0,
            padding: "4px 7px",
            fontSize: "11px",
            borderRadius: "6px",
            border: "1px solid #E2E8F0",
            background: "#F8FAFC",
            color: "#0F172A",
            outline: "none",
          }}
        />
        <button
          type="button"
          disabled={!canDelete}
          onClick={handleDelete}
          title={canDelete ? "Delete active variant" : "Keep at least 1 variant"}
          style={{
            padding: "4px 7px",
            fontSize: "10.5px",
            fontWeight: 700,
            borderRadius: "6px",
            border: canDelete ? "1px solid rgba(220, 38, 38, 0.30)" : "1px solid #E2E8F0",
            background: canDelete ? "rgba(239, 68, 68, 0.10)" : "#F1F5F9",
            color: canDelete ? "#DC2626" : "#94A3B8",
            cursor: canDelete ? "pointer" : "not-allowed",
            flexShrink: 0,
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export interface EcmdMsbContainerProps {
  id?: string | undefined;
  msbId?: string | undefined;
  variantsConfigJson?: string | undefined;
  activeState?: string | undefined;
  transitionType?: MsbTransitionType | undefined;
  transitionDurationMs?: number | undefined;
  transitionDirection?: MsbTransitionDirection | undefined;
  clipOverflow?: boolean | undefined;
  fixedHeight?: string | undefined;
  themeGroup?: string | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
  state1?: React.ReactNode;
  state2?: React.ReactNode;
  state3?: React.ReactNode;
  state4?: React.ReactNode;
  state5?: React.ReactNode;
  state6?: React.ReactNode;
  state7?: React.ReactNode;
  state8?: React.ReactNode;
  children?: React.ReactNode;
}

export function EcmdMsbContainer({
  id,
  msbId = "mainLightboxMsb",
  variantsConfigJson,
  activeState = "",
  transitionType = "inner-slide",
  transitionDurationMs = 240,
  transitionDirection = "auto",
  clipOverflow = true,
  fixedHeight = "auto",
  themeGroup = "variants",
  className = "",
  style,
  state1,
  state2,
  state3,
  state4,
  state5,
  state6,
  state7,
  state8,
  children,
}: EcmdMsbContainerProps) {
  const cfg = useMemo(() => parseVariantsConfig(variantsConfigJson), [variantsConfigJson]);
  const stateKeys = useMemo(() => cfg.states.map((s) => s.id), [cfg.states]);

  const resolveStateId = (input?: string): VariantSlotId => {
    const clean = String(input || "").trim().toLowerCase();
    if (!clean) return cfg.activeId;
    const byId = cfg.states.find((s) => s.id.toLowerCase() === clean);
    if (byId) return byId.id;
    const byLabel = cfg.states.find((s) => s.label.trim().toLowerCase() === clean);
    if (byLabel) return byLabel.id;
    return cfg.activeId;
  };

  const [currentState, setCurrentState] = useState<VariantSlotId>(() =>
    activeState?.trim() ? resolveStateId(activeState) : cfg.activeId
  );
  const [phase, setPhase] = useState<"idle" | "exit" | "enter">("idle");
  const [dir, setDir] = useState<"forward" | "backward">("forward");
  const timerRef = useRef<number | null>(null);

  const safeDuration = Math.max(60, Math.min(1200, Number(transitionDurationMs) || 240));
  const halfDuration = Math.round(safeDuration / 2);

  const transitionTo = (
    nextInput: string,
    requestedDir: MsbTransitionDirection = transitionDirection
  ) => {
    const target = resolveStateId(nextInput);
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

  // Sync immediately when switching the Variants dropdown in Plasmic Studio
  useEffect(() => {
    if (cfg.activeId !== currentState) {
      transitionTo(cfg.activeId, transitionDirection);
    }
  }, [cfg.activeId]);

  // Sync if activeState prop is driven dynamically
  useEffect(() => {
    const next = activeState?.trim();
    if (next) {
      const resolved = resolveStateId(next);
      if (resolved !== currentState) {
        transitionTo(resolved, transitionDirection);
      }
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
  }, [msbId, id, currentState, transitionType, safeDuration, cfg]);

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

  const slotMap: Record<VariantSlotId, React.ReactNode> = {
    state1: state1 ?? children ?? null,
    state2: state2 ?? null,
    state3: state3 ?? null,
    state4: state4 ?? null,
    state5: state5 ?? null,
    state6: state6 ?? null,
    state7: state7 ?? null,
    state8: state8 ?? null,
  };

  const activeDef = cfg.states.find((s) => s.id === currentState) || cfg.states[0]!;
  const resolvedThemeGroup = themeGroup && themeGroup !== "none" ? themeGroup : undefined;

  return (
    <div
      id={id?.trim() || undefined}
      data-ecmd-msb-id={msbId?.trim() || undefined}
      data-ecmd-msb-state={activeDef.id}
      data-ecmd-msb-label={activeDef.label}
      data-ecmd-transition={transitionType}
      data-ecmd-theme-group={resolvedThemeGroup}
      className={\`ecmd-msb-container \${className}\`.trim()}
      style={{
        ...(fixedHeight && fixedHeight !== "auto" ? { height: fixedHeight } : {}),
        ...(clipOverflow ? { overflow: "hidden" } : {}),
        ...(transitionType === "coverflow-3d" ? { perspective: "1100px" } : {}),
        ...style,
      }}
    >
      <div
        className="ecmd-msb-stage"
        style={{
          display: "flex",
          flexDirection: "inherit" as any,
          alignItems: "inherit" as any,
          justifyContent: "inherit" as any,
          gap: "inherit" as any,
          width: "100%",
          flex: "1 1 auto",
          transformStyle: transitionType === "coverflow-3d" ? "preserve-3d" : undefined,
          willChange: "transform, opacity",
          ...stageTransform(),
        }}
      >
        {slotMap[activeDef.id]}
      </div>
    </div>
  );
}
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdMsbContainer.tsx"), msbCode, "utf8");
console.log("1. Upgraded src/components/EcmdMsbContainer.tsx with Wix-style Variants Dropdown + 8 dedicated slots");

// ============================================================================
// 2. Update EcmdMsbContainer registration in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

// Update import to include EcmdVariantsManagerControl
initSrc = initSrc.replace(
  /import\s*\{\s*EcmdMsbContainer\s*\}\s*from\s*"\.\/components\/EcmdMsbContainer";/,
  `import { EcmdMsbContainer, EcmdVariantsManagerControl } from "./components/EcmdMsbContainer";`
);

const regRe = /registerEcmdComponent\(EcmdMsbContainer,\s*\{[\s\S]*?\}\);\s*$/;
if (!regRe.test(initSrc)) {
  throw new Error("Could not locate EcmdMsbContainer registration in src/plasmic-init.ts");
}

const newReg = `registerEcmdComponent(EcmdMsbContainer, {
  name: "EcmdMsbContainer",
  displayName: "Container: Variants",
  styleSections: true,
  defaultStyles: {
    display: "flex",
    flexDirection: "column",
    position: "relative",
    width: "stretch",
    maxWidth: "100%",
    minHeight: "80px",
  },
  description: "Wix-style Multi-State Variants container with dropdown switcher, dedicated state slots, and 3D Coverflow / Inner-Slide / Fade transitions.",
  props: {
    variantsConfigJson: {
      type: "custom",
      displayName: "Variants",
      control: EcmdVariantsManagerControl,
    },
    msbId: { type: "string", displayName: "Container ID", defaultValue: "mainLightboxMsb" },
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
      options: ["variants", "none"],
      defaultValue: "variants",
    },
    id: { type: "string", displayName: "HTML ID" },
    state1: { type: "slot", displayName: "State 1" },
    state2: { type: "slot", displayName: "State 2" },
    state3: { type: "slot", displayName: "State 3" },
    state4: { type: "slot", displayName: "State 4" },
    state5: { type: "slot", displayName: "State 5" },
    state6: { type: "slot", displayName: "State 6" },
    state7: { type: "slot", displayName: "State 7" },
    state8: { type: "slot", displayName: "State 8" },
  },
});
`;

initSrc = initSrc.replace(regRe, newReg);
fs.writeFileSync(initPath, initSrc, "utf8");
console.log("2. Updated Container: Variants registration in src/plasmic-init.ts");
