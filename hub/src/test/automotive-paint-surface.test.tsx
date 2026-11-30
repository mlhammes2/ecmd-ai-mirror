import { describe, expect, it } from "vitest";
import React from "react";
import { render } from "@testing-library/react";
import {
  EcmdAutomotivePaintSurface,
  hexToRgbTuple,
  renderAutomotiveSurfaceBuffer,
  sdRoundBoxWithGrad,
} from "../components/EcmdAutomotivePaintSurface";

describe("EcmdAutomotivePaintSurface Optical Clear-Coat & Chrome Engine", () => {
  it("computes accurate signed distance and corner normals via sdRoundBoxWithGrad", () => {
    const center = sdRoundBoxWithGrad(0, 0, 100, 100, 24);
    expect(center.dist).toBeLessThan(0);

    const topRightOutside = sdRoundBoxWithGrad(105, -105, 100, 100, 24);
    expect(topRightOutside.dist).toBeGreaterThan(0);
    expect(topRightOutside.gx).toBeGreaterThan(0.5);
    expect(topRightOutside.gy).toBeLessThan(-0.5);
  });

  it("renders non-transparent clear-coat & tubular chrome pixels into RGBA buffer", () => {
    const w = 64;
    const h = 64;
    const buf = new Uint8ClampedArray(w * h * 4);
    renderAutomotiveSurfaceBuffer(buf, w, h, {
      width: 200,
      height: 200,
      radiusPx: 32,
      baseRgb: hexToRgbTuple("#063B33"),
      flopRgb: hexToRgbTuple("#14B8A6"),
      flopStrength: 50,
      clearcoatGloss: 95,
      clearcoatDepth: 85,
      flakeIntensity: 40,
      flakeScale: 1.2,
      fresnelRim: 70,
      bezelMode: "chrome-bezel",
      bezelWidth: 14,
      innerGrooveWidth: 3,
      panelDomeCurvature: 28,
      chromeRgb: hexToRgbTuple("#F8FAFC"),
      chromeContrast: 88,
      chromeGlintIntensity: 85,
      chromeGlintSize: 28,
      lightAngleDeg: 125,
      horizonPositionPct: 46,
      horizonCurvePct: 18,
      softboxIntensity: 80,
      softboxSharpness: 88,
      edgeWarpStrength: 78,
      pointerX: 0.2,
      pointerY: -0.15,
    });

    // Center pixel should be opaque painted clearcoat
    const midIdx = (32 * w + 32) * 4;
    expect(buf[midIdx + 3]).toBe(255);

    // Far corner outside rounded radius should be antialiased transparent
    expect(buf[3]).toBe(0);
  });

  it("mounts EcmdAutomotivePaintSurface with customClass, stickTo, bezelMode, and transparent toggle", () => {
    const { container, rerender } = render(
      <EcmdAutomotivePaintSurface
        preset="emerald-metallic"
        bezelMode="sculpted-cushion"
        customClass="showroom-card"
        stickTo="above:#siteFooter:0"
      >
        <div>Showroom Package</div>
      </EcmdAutomotivePaintSurface>
    );
    const root = container.querySelector(".ecmd-automotive-paint-surface") as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.classList.contains("showroom-card")).toBe(true);
    expect(root.getAttribute("data-ecmd-stick-to")).toBe("above:#siteFooter:0");
    expect(root.getAttribute("data-ecmd-bezel-mode")).toBe("sculpted-cushion");
    expect(container.querySelector("canvas")).not.toBeNull();

    rerender(
      <EcmdAutomotivePaintSurface transparentSurface={true}>
        <div>Clear Mode</div>
      </EcmdAutomotivePaintSurface>
    );
    expect(root.getAttribute("data-ecmd-transparent")).toBe("true");
    expect(container.querySelector("canvas")).toBeNull();
  });
});
