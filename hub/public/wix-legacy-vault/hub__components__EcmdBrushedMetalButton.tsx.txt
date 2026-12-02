import React from "react";
import { EcmdBrushedSteelButton, type EcmdBrushedSteelButtonProps } from "./EcmdBrushedSteelButton";
import type { MetalButtonFinishPreset } from "./EcmdMetalButtonPopupControls";

export type AlloyFinishPreset = MetalButtonFinishPreset;
export type EcmdBrushedMetalButtonProps = EcmdBrushedSteelButtonProps;

export function EcmdBrushedMetalButton(props: EcmdBrushedSteelButtonProps) {
  return (
    <EcmdBrushedSteelButton
      grainStyle="linear"
      width="100%"
      clickBehavior="toggle"
      {...props}
    />
  );
}

export default EcmdBrushedMetalButton;
