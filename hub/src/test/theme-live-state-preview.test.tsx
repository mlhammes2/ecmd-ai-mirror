import React, { useState } from "react";
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { render, fireEvent, act } from "@testing-library/react";
import {
  ECMD_DYNAMIC_STYLES_ID,
  ECMD_LIVE_STATE_PREVIEW_STYLE_ID,
  compileGroupStatePreviewCss,
  createThemeDesignToken,
  setLiveStatePreview,
  updateThemeDesignTokenValue,
  type ThemeDesignToken,
} from "../lib/ecmdThemeEngine";
import {
  EcmdDynamicGroupManagerControl,
  bindTokenToGroupState,
  buildInitialGroupsFromProps,
  type DynamicGroupItem,
  type DynamicGroupsPayload,
} from "../components/EcmdDynamicGroupManager";

describe("Theme Groups Inspector — Live Canvas State Preview (`#ecmd-theme-live-state-preview`)", () => {
  beforeEach(() => {
    localStorage.clear();
    setLiveStatePreview(null);
    document.head.innerHTML = "";
  });

  afterEach(() => {
    setLiveStatePreview(null);
  });

  it("compiles merged Default + State CSS (Hover, Focus, Selected+Hover, Disabled) onto base selectors without pseudo-classes, including Solid<->Gradient, Border 0px, Shadows, and linked Design Tokens", () => {
    const gradPaint = "linear-gradient(135deg, #059669 0%, #0EA5E9 100%)";
    const hoverShadowLight = "0px 10px 24px -4px rgba(15,23,42,0.28)";
    const hoverShadowDark = "0px 16px 36px -4px rgba(0,0,0,0.72)";

    let tokens: ThemeDesignToken[] = [
      createThemeDesignToken([], {
        name: "Hover Lift Token",
        type: "boxShadow",
        value: { css: hoverShadowLight },
      }),
      createThemeDesignToken([], {
        name: "Hover Glow Text",
        type: "textShadow",
        value: {
          textShadowEnabled: true,
          textShadowX: 0,
          textShadowY: 2,
          textShadowBlur: 6,
          textShadowColor: "#10B981",
          textShadowOpacity: 60,
          textShadowCustom: "",
        },
      }),
      createThemeDesignToken([], {
        name: "Ocean Gradient Paint",
        type: "paint",
        value: gradPaint,
      }),
    ];
    const shadowTokId = tokens[0]!.id;
    const textShadowTokId = tokens[1]!.id;
    const paintTokId = tokens[2]!.id;

    // Add per-theme dark override to the boxShadow token
    tokens = updateThemeDesignTokenValue(
      tokens,
      shadowTokId,
      { css: hoverShadowDark },
      { scope: "theme", themeId: "midnight-slate" }
    );

    const payload = buildInitialGroupsFromProps({}, undefined);
    // Group 6 (Filled Button): Default has solid bg & 2px border; Hover switches to Gradient Paint token, 0px border, BoxShadow token, TextShadow token
    let g6: DynamicGroupItem = {
      ...payload.groups["6"]!,
      clBg: "#0B57D0",
      clText: "#FFFFFF",
      clBorder: "#0EA5E9",
      borderWidth: "2px",
      borderStyle: "solid" as const,
      stateOverrides: {
        ...payload.groups["6"]!.stateOverrides,
        hover: {
          borderMode: "none" as const,
          borderNone: true,
          borderWidth: "0px",
          cl: {
            text: "#F8FAFC",
          },
        },
        focus: {
          cl: {
            border: "#10B981",
          },
          borderWidth: "2px",
        },
        selected: {
          cl: {
            bg: "#047857",
            text: "#ECFDF5",
          },
        },
        selectedHover: {
          cl: {
            border: "#34D399",
            outerShadow: "0px 12px 28px 0px rgba(16,185,129,0.40)",
          },
        },
        disabled: {
          opacity: "45%",
          cursorNotAllowed: true,
          cl: {
            bg: "#94A3B8",
          },
        },
      },
    };
    g6 = bindTokenToGroupState(g6, "hover", "background", paintTokId);
    g6 = bindTokenToGroupState(g6, "hover", "boxShadow", shadowTokId);
    g6 = bindTokenToGroupState(g6, "hover", "textShadow", textShadowTokId);

    // 1. Default returns empty string
    expect(compileGroupStatePreviewCss(g6, "default", "cl", tokens)).toBe("");

    // 2. Hover: Solid -> Gradient Paint token, Border 0px, Light BoxShadow token, TextShadow token, NO :hover
    const hoverLightCss = compileGroupStatePreviewCss(g6, "hover", "cl", tokens);
    expect(hoverLightCss).toContain(".gm-btn-filled:not(#ecmd_preview_none)");
    expect(hoverLightCss).not.toContain(":hover");
    expect(hoverLightCss).toContain(`background-image: ${gradPaint} !important;`);
    expect(hoverLightCss).toContain("background-color: transparent !important;");
    expect(hoverLightCss).toContain("border: 0px none transparent !important;");
    expect(hoverLightCss).toContain("border-width: 0px !important;");
    expect(hoverLightCss).toContain("border-style: none !important;");
    expect(hoverLightCss).toContain(`box-shadow: ${hoverShadowLight} !important;`);
    expect(hoverLightCss).toContain("text-shadow: 0px 2px 6px rgba(16, 185, 129, 0.6) !important;");
    expect(hoverLightCss).toContain(".gm-btn-filled:not(#ecmd_preview_none) *");

    // Dark theme resolves themeOverrides on the linked token!
    const hoverDarkCss = compileGroupStatePreviewCss(g6, "hover", "ms", tokens);
    expect(hoverDarkCss).toContain(`box-shadow: ${hoverShadowDark} !important;`);

    // 3. Gradient -> Solid Hover transition emits background-image: none !important
    const gradDefaultGroup = {
      ...payload.groups["4"]!,
      clBg: gradPaint,
      stateOverrides: {
        hover: {
          cl: { bg: "#0F766E" },
        },
      },
    };
    const gradToSolidHoverCss = compileGroupStatePreviewCss(gradDefaultGroup, "hover", "cl", tokens);
    expect(gradToSolidHoverCss).toContain("background-image: none !important;");
    expect(gradToSolidHoverCss).toContain("background-color: #0F766E !important;");

    // 4. Selected + Hover cascades Default -> Selected -> Sel+Hover
    const selHoverCss = compileGroupStatePreviewCss(g6, "selectedHover", "cl", tokens);
    expect(selHoverCss).not.toContain(":hover");
    expect(selHoverCss).not.toContain("data-ecmd-selected");
    expect(selHoverCss).toContain("background-color: #047857 !important;");
    expect(selHoverCss).toContain("color: #ECFDF5 !important;");
    expect(selHoverCss).toContain("border-color: #34D399 !important;");
    expect(selHoverCss).toContain("box-shadow: 0px 12px 28px 0px rgba(16,185,129,0.40) !important;");

    // 5. Focus emits focus ring outline directly without :focus
    const focusCss = compileGroupStatePreviewCss(g6, "focus", "cl", tokens);
    expect(focusCss).not.toContain(":focus");
    expect(focusCss).toContain("border-color: #10B981 !important;");
    expect(focusCss).toContain("outline: 2px solid #10B981 !important;");

    // 6. Disabled emits opacity & cursor: not-allowed directly without :disabled
    const disabledCss = compileGroupStatePreviewCss(g6, "disabled", "cl", tokens);
    expect(disabledCss).not.toContain(":disabled");
    expect(disabledCss).toContain("background-color: #94A3B8 !important;");
    expect(disabledCss).toContain("opacity: 0.45 !important;");
    expect(disabledCss).toContain("cursor: not-allowed !important;");
  });

  it("injects #ecmd-theme-live-state-preview into document.head directly AFTER #ecmd-theme-dynamic-styles and removes it cleanly on null or default", () => {
    const dyn = document.createElement("style");
    dyn.id = ECMD_DYNAMIC_STYLES_ID;
    dyn.textContent = ".gm-btn-filled { background-color: #0B57D0 !important; }";
    document.head.appendChild(dyn);

    const payload = buildInitialGroupsFromProps({}, undefined);
    const g6 = payload.groups["6"]!;

    setLiveStatePreview({
      groupId: "6",
      selector: g6.selector,
      stateKey: "hover",
      group: g6,
      activeTheme: "cl",
      designTokens: [],
    });

    const previewEl = document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID);
    expect(previewEl).not.toBeNull();
    expect(previewEl?.parentNode).toBe(document.head);
    expect(dyn.nextSibling).toBe(previewEl);
    expect(previewEl?.getAttribute("data-ecmd-preview-state")).toBe("hover");
    expect(previewEl?.textContent).toContain("background-color: #0842A0 !important;");
    expect(previewEl?.textContent).not.toContain(":hover");

    // Passing stateKey: "default" removes the preview style tag cleanly
    setLiveStatePreview({
      groupId: "6",
      selector: g6.selector,
      stateKey: "default",
      group: g6,
      activeTheme: "cl",
      designTokens: [],
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();

    // Re-injecting Hover and clearing with null removes the preview style tag cleanly
    setLiveStatePreview({
      groupId: "6",
      selector: g6.selector,
      stateKey: "hover",
      group: g6,
      activeTheme: "cl",
      designTokens: [],
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).not.toBeNull();
    setLiveStatePreview(null);
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();
  });

  it("auto-previews active non-default states in EcmdDynamicGroupManagerControl, supports pause toggle & tab switching, and cleans up on Default or unmount", () => {
    const base = buildInitialGroupsFromProps({}, undefined);
    const payload: DynamicGroupsPayload = {
      ...base,
      selectedId: 6,
      multiIds: [6],
    };

    function Harness() {
      const [json, setJson] = useState<string>(() => JSON.stringify(payload));
      return (
        <EcmdDynamicGroupManagerControl
          value={json}
          updateValue={(next: string) => setJson(next)}
          componentProps={{ presetTheme: "coastal-light" }}
        />
      );
    }

    const { unmount } = render(<Harness />);

    // Open Theme Groups Inspector
    act(() => {
      fireEvent.click(document.querySelector('button[title="Open Theme Groups Inspector"]')!);
    });

    // Default state has no live preview overlay
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();

    // Selecting Hover activates live canvas state preview
    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-state-tab="hover"]')!);
    });
    const hoverPreview = document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID);
    expect(hoverPreview).not.toBeNull();
    expect(hoverPreview?.getAttribute("data-ecmd-preview-state")).toBe("hover");

    // Pausing live preview toggle removes the overlay; toggling back restores it
    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-live-state-preview-toggle="true"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();

    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-live-state-preview-toggle="true"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).not.toBeNull();

    // Switching studio tab away from Groups clears the live state preview
    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-studio-tab="images"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();

    // Switching back to Groups restores Hover preview; closing/switching to Default clears it
    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-studio-tab="groups"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).not.toBeNull();

    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-state-tab="default"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();

    act(() => {
      fireEvent.click(document.querySelector('[data-ecmd-state-tab="disabled"]')!);
    });
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).not.toBeNull();
    unmount();
    expect(document.getElementById(ECMD_LIVE_STATE_PREVIEW_STYLE_ID)).toBeNull();
  });
});
