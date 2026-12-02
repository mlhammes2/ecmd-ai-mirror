import { describe, expect, it } from "vitest";
import React from "react";
import { render } from "@testing-library/react";
import { EcmdBrushedMetalSurface } from "../components/EcmdBrushedMetalSurface";
import { BUILTIN_ATTRIBUTE_PROFILES } from "../components/EcmdAttributeProfilesModal";
import { publishActiveMetalButtonGroups } from "../components/EcmdMetalButtonThemeGroupSection";

describe("BrushedMetalSurface Alloy Upgrade, Metal Surfaces Group & Stick-To", () => {
  it("renames built-in profile id 'metal-button' display name to 'Metal Surfaces'", () => {
    const metalProfile = BUILTIN_ATTRIBUTE_PROFILES.find((p) => p.id === "metal-button");
    expect(metalProfile).toBeDefined();
    expect(metalProfile?.name).toBe("Metal Surfaces");
  });

  it("applies customClass, themeGroup, and data-ecmd-stick-to onto BrushedMetalSurface root", () => {
    const { container } = render(
      <EcmdBrushedMetalSurface
        elementId="vehicleTraySurface"
        themeGroup="ecmd-group-6"
        customClass=".vehicle-tray, tray-metal"
        stickTo="above:#siteFooter:0"
        mounting="Flush with seam"
        grainStyle="radial"
        borderRadius={300}
      >
        <div>Vehicle Tray Content</div>
      </EcmdBrushedMetalSurface>
    );
    const root = container.querySelector(".ecmd-brushed-metal-surface") as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.id).toBe("vehicleTraySurface");
    expect(root.classList.contains("ecmd-group-6")).toBe(true);
    expect(root.classList.contains("vehicle-tray")).toBe(true);
    expect(root.classList.contains("tray-metal")).toBe(true);
    expect(root.getAttribute("data-ecmd-stick-to")).toBe("above:#siteFooter:0");
    expect(root.getAttribute("data-ecmd-mounting")).toBe("Flush with seam");
    expect(root.getAttribute("data-ecmd-grain")).toBe("radial");
    expect(root.style.borderRadius).toBe("300px");
  });

  it("syncs BrushedMetalSurface live with Site Themes Metal Surfaces group via customClass", () => {
    publishActiveMetalButtonGroups("ms", [
      {
        id: 6,
        selector: ".vehicle-metal-tray",
        breakpointTarget: "all",
        config: {
          enabled: true,
          grainStyle: "radial",
          mounting: "Flush seamless",
          radius: 48,
          ms: { finish: "Graphite", tint: "#414A50" },
        },
      },
    ]);

    const { container } = render(
      <EcmdBrushedMetalSurface customClass="vehicle-metal-tray">
        <span>Synced Tray</span>
      </EcmdBrushedMetalSurface>
    );
    const root = container.querySelector(".ecmd-brushed-metal-surface") as HTMLElement;
    expect(root.getAttribute("data-ecmd-finish")).toBe("graphite");
    expect(root.getAttribute("data-ecmd-grain")).toBe("radial");
    expect(root.getAttribute("data-ecmd-mounting")).toBe("Flush seamless");
    expect(root.style.borderRadius).toBe("48px");

    publishActiveMetalButtonGroups("cl", []);
  });

  it("supports transparentSurface toggle directly and via Metal Surfaces group", () => {
    const direct = render(
      <EcmdBrushedMetalSurface transparentSurface={true}>
        <span>Clear Tray</span>
      </EcmdBrushedMetalSurface>
    );
    const directRoot = direct.container.querySelector(".ecmd-brushed-metal-surface") as HTMLElement;
    expect(directRoot.getAttribute("data-ecmd-transparent")).toBe("true");
    expect(direct.container.innerHTML).toContain("background-color: transparent");

    publishActiveMetalButtonGroups("cl", [
      {
        id: 9,
        selector: ".clear-metal-group",
        breakpointTarget: "all",
        config: { enabled: true, transparentSurface: true },
      },
    ]);
    const grouped = render(
      <EcmdBrushedMetalSurface customClass="clear-metal-group">
        <span>Group Clear Tray</span>
      </EcmdBrushedMetalSurface>
    );
    const grpRoot = grouped.container.querySelector(".ecmd-brushed-metal-surface") as HTMLElement;
    expect(grpRoot.getAttribute("data-ecmd-transparent")).toBe("true");
    publishActiveMetalButtonGroups("cl", []);
  });
});
