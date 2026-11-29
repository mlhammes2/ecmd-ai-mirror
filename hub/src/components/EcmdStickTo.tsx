import React, { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  attachStickToTarget,
  type StickToConfig,
  type StickToSide,
  type StickToMode,
} from "../lib/ecmdStickTo";

export type { StickToConfig, StickToSide, StickToMode };

export interface EcmdStickToProps {
  stickTo?: StickToConfig;
  enabled?: boolean;
  side?: StickToSide;
  targetId?: string;
  gapPx?: number;
  mode?: StickToMode;
  matchTargetWidth?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function EcmdStickTo({
  stickTo,
  enabled = true,
  side = "above",
  targetId = "siteFooter",
  gapPx = 0,
  mode = "fixed-relative",
  matchTargetWidth = false,
  children,
  className = "",
  style,
}: EcmdStickToProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedEnabled = stickTo?.enabled ?? enabled;
  const resolvedSide = stickTo?.side ?? side;
  const resolvedTargetId = stickTo?.targetId ?? targetId;
  const resolvedGapPx = stickTo?.gapPx ?? gapPx;
  const resolvedMode = stickTo?.mode ?? mode;
  const resolvedMatchWidth = stickTo?.matchTargetWidth ?? matchTargetWidth;

  useEffect(() => {
    return attachStickToTarget(rootRef.current, {
      enabled: resolvedEnabled,
      side: resolvedSide,
      targetId: resolvedTargetId,
      gapPx: resolvedGapPx,
      mode: resolvedMode,
      matchTargetWidth: resolvedMatchWidth,
    });
  }, [resolvedEnabled, resolvedSide, resolvedTargetId, resolvedGapPx, resolvedMode, resolvedMatchWidth]);

  return (
    <div
      ref={rootRef}
      data-ecmd-stick-side={resolvedSide}
      data-ecmd-stick-target={resolvedTargetId}
      className={`ecmd-stick-to-root ${className}`.trim()}
      style={{ boxSizing: "border-box", maxWidth: "100%", ...style }}
    >
      {children}
    </div>
  );
}
