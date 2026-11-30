import { describe, expect, it } from "vitest";
import React from "react";
import { render, fireEvent } from "@testing-library/react";
import { EcmdBrushedSteelButton, parseSanitizedSvg } from "../components/EcmdBrushedSteelButton";
import {
  EcmdMetalButtonThemeGroupSection,
  publishActiveMetalButtonGroups,
  type MetalButtonGroupConfig,
} from "../components/EcmdMetalButtonThemeGroupSection";

describe("Alloy Brushed Steel Button & Site Themes Metal Button Group", () => {
  it("sanitizes custom SVG markup to currentColor and strips unsafe tags", () => {
    const parsed = parseSanitizedSvg(
      `<svg viewBox="0 0 24 24" fill="#ff0000"><script>alert(1)</script><path d="M12 4v16M4 12h16" stroke="#123456" stroke-width="2"/></svg>`
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.viewBox).toBe("0 0 24 24");
    expect(parsed?.fill).toBe("currentColor");
    expect(parsed?.innerHtml).toContain('stroke="currentColor"');
    expect(parsed?.innerHtml).not.toContain("script");
  });

  it("applies 999px circle radius, CNC engraving, Flush mounting, and lockPositionWhenSelected", () => {
    const { container } = render(
      <EcmdBrushedSteelButton
        label="+"
        width={48}
        height={48}
        radius={999}
        contentMode="Icon only"
        icon="Plus"
        engraveDepth={0.8}
        mounting="Flush with seam"
        lockPositionWhenSelected={true}
      />
    );
    const root = container.querySelector(".ecmd-steel-button-root") as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.getAttribute("data-ecmd-lock-selected")).toBe("true");
    expect(root.getAttribute("data-ecmd-mounting")).toBe("Flush with seam");
    expect(root.style.getPropertyValue("--button-radius")).toBe("999px");
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("broadcasts Alloy group attributes from Site Themes Metal Button Group to matching buttons", () => {
    const groupCfg: MetalButtonGroupConfig = {
      enabled: true,
      grainStyle: "linear",
      mounting: "Flush seamless",
      contentMode: "Icon + Text",
      icon: "Check",
      engraveDepth: 0.7,
      selectedGlow: true,
      radius: 300,
      hoverDirection: "Recess / Depress",
      selectDirection: "Recess / Latch In",
      cl: { finish: "Aluminum", tint: "#D2D5D2", selectedColor: "#54E9EA" },
    };

    publishActiveMetalButtonGroups("cl", [
      { id: 1, selector: ".test-alloy-grp", breakpointTarget: "all", config: groupCfg },
    ]);

    const { container } = render(<EcmdBrushedSteelButton className="test-alloy-grp" label="Exterior" />);
    const root = container.querySelector(".ecmd-steel-button-root") as HTMLElement;
    expect(root.getAttribute("data-ecmd-grain")).toBe("linear");
    expect(root.getAttribute("data-ecmd-mounting")).toBe("Flush seamless");
    expect(root.style.getPropertyValue("--button-radius")).toBe("300px");

    let latestCfg = groupCfg;
    const editor = render(
      <EcmdMetalButtonThemeGroupSection
        config={latestCfg}
        isMs={false}
        currentSelector=".test-alloy-grp"
        onChangeConfig={(next) => {
          latestCfg = next;
        }}
      />
    );
    fireEvent.click(editor.getByText("SVG/Engrave"));
    expect(editor.getByText(/CNC Recessed Engraving/i)).toBeTruthy();

    publishActiveMetalButtonGroups("cl", []);
  });
});
