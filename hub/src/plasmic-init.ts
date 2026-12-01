import {
  EcmdMetalButtonLabelPopupControl,
  EcmdMetalButtonFinishPopupControl,
  EcmdMetalButtonBehaviorGlowPopupControl,
  EcmdMetalButtonDepthShadowPopupControl,
  EcmdFontFamilyPickerControl,
} from "./components/EcmdMetalButtonPopupControls";
import { EcmdBrushedMetalButton } from "./components/EcmdBrushedMetalButton";
import { EcmdBrushedMetalSurface } from "./components/EcmdBrushedMetalSurface";
import { EcmdAutomotivePaintSurface } from "./components/EcmdAutomotivePaintSurface";
import {
  EcmdAutoPaintFinishPopupControl,
  EcmdAutoPaintBezelPopupControl,
  EcmdAutoPaintLightingPopupControl,
} from "./components/EcmdAutomotivePaintPopupControls";
import "./lib/ecmdRuntimeBoot";
import { initPlasmicLoader } from "@plasmicapp/loader-react";
import { bindEcmdPlasmicLoader, registerEcmdComponent, reportEcmdRuntimeError } from "./lib/ecmdLiveComponentTelemetry";
import { EcmdGroupSelectControl, getEcmdGroupChoiceOptions, EcmdDynamicGroupManagerControl, getDynamicGroupOptionsForPlasmic } from "./components/EcmdDynamicGroupManager";
import { EcmdDeviceGlobalContext } from "./components/EcmdDeviceGlobalContext";
import { EcmdHoverTooltip } from "./components/EcmdHoverTooltip";
import { EcmdThemeGroupController } from "./components/EcmdThemeGroupController";
import { EcmdPaddingBoxControl, EcmdMarginBoxControl, EcmdGapControl, EcmdRadiusBoxControl, EcmdTogglesModalControl } from "./components/EcmdSpacingBoxControl";
import { EcmdThemeImage } from "./components/EcmdThemeImage";
import { EcmdAuthModalController, ECMD_AUTH_LOGO_DATA_URI } from "./components/EcmdAuthModalController";
import { EcmdSideMenuController } from "./components/EcmdSideMenuController";
import { EcmdModalShell } from "./components/EcmdModalShell";
import { EcmdMsbContainer, EcmdVariantsManagerControl, parseVariantsConfig } from "./components/EcmdMsbContainer";
import {
  EcmdShellPositionPopupControl,
  EcmdShellCardFramePopupControl,
  EcmdShellBackdropPopupControl,
  EcmdShellColorGradientPopupControl,
  EcmdShellPaddingMapPopupControl,
} from "./components/EcmdModalShellPopupControls";

export const PLASMIC = initPlasmicLoader({
  projects: [
    {
      id: "mrkoQykvpZZfVbEc1yjabw",
      token: "public_token_placeholder",
    },
  ],
  preview: true,
});

bindEcmdPlasmicLoader(PLASMIC);
registerEcmdComponent(EcmdModalShell, {
  name: "EcmdModalShell",
  displayName: "Modal: Shell",
  importPath: "./src/components/EcmdModalShell",
  providesData: true,
  props: {
    modalId: { type: "string", defaultValue: "ecmdModalShell", displayName: "Modal ID" },
    previewOpen: { type: "boolean", defaultValue: false, displayName: "Preview Open in Studio" },
    open: { type: "boolean", displayName: "Open (Controlled)" },
    defaultOpen: { type: "boolean", defaultValue: false, displayName: "Open by Default" },
    hideTrigger: { type: "boolean", defaultValue: false, displayName: "Hide Trigger Slot" },
    cardWidth: { type: "string", defaultValue: "min(560px, 92vw)", displayName: "Card Width (px, %, vw, vh, rem, auto, stretch)" },
    cardHeight: { type: "string", defaultValue: "auto", displayName: "Card Height (px, %, vh, dvh, rem, auto, stretch)" },
    cardMinWidth: { type: "string", defaultValue: "", displayName: "Card Min Width (px, %, vw, rem)" },
    cardMaxWidth: { type: "string", defaultValue: "", displayName: "Card Max Width (px, %, vw, rem)" },
    cardMinHeight: { type: "string", defaultValue: "", displayName: "Card Min Height (px, %, vh, dvh)" },
    cardMaxHeight: { type: "string", defaultValue: "", displayName: "Card Max Height (px, %, vh, dvh)" },
    triggerWidth: { type: "string", defaultValue: "auto", displayName: "Trigger Width (px, %, vw, vh, rem, auto, stretch)" },
    triggerHeight: { type: "string", defaultValue: "auto", displayName: "Trigger Height (px, %, vw, vh, rem, auto, stretch)" },
    positionSettings: {
      type: "custom",
      control: EcmdShellPositionPopupControl as any,
      displayName: "Placement & Anchor",
    },
    cardFrameSettings: {
      type: "custom",
      control: EcmdShellCardFramePopupControl as any,
      displayName: "Card Frame & Colors",
    },
    backdropDismissSettings: {
      type: "custom",
      control: EcmdShellBackdropPopupControl as any,
      displayName: "Backdrop & Close Rules",
    },
    colorGradientSettings: {
      type: "custom",
      control: EcmdShellColorGradientPopupControl as any,
      displayName: "Color, Gradient & Border",
    },
    paddingMapSettings: {
      type: "custom",
      control: EcmdShellPaddingMapPopupControl as any,
      displayName: "Padding Map & Spacing",
    },
    trigger: { type: "slot", displayName: "Trigger Slot" },
    children: { type: "slot", displayName: "Drop-In Card Slot" },
    onOpenChange: { type: "eventHandler", argTypes: [{ name: "open", type: "boolean" }] },
  },
});

function safePlasmicRegister(label: string, fn: () => void): void {
  try {
    fn();
  } catch (err) {
    reportEcmdRuntimeError(err, `plasmic-init:${label}`);
    console.error(`[ECMD plasmic-init] ${label} failed:`, err);
  }
}

// STRICT TOKEN REGISTRATION GUARDRAIL:
// @plasmicapp/loader-react does NOT implement registerDataToken, and PLASMIC.registerToken
// strictly allows ONLY CSS token types: ["color", "spacing", "opacity", "line-height", "font-size", "font-family"].
// String/class tokens (like Theme Image Group classes) are provided via DataProvider ($ctx.ecmdImgClass)
// in EcmdDeviceGlobalContext and via [Copy Class] inside [Site Themes] -> Images never registerToken!





registerEcmdComponent(EcmdAuthModalController, {
  name: "EcmdAuthModalController",
  displayName: "Modal: Auth (ECMD Engine)",
  importPath: "./src/components/EcmdAuthModalController",
  props: {
    open: { type: "boolean", displayName: "Open (Controlled)", description: "Toggle open in Studio to edit the modal interior" },
    defaultOpen: { type: "boolean", displayName: "Default Open", defaultValue: false },
    authMode: { type: "choice", options: ["login", "signup", "forgot"], defaultValue: "login", displayName: "Auth Mode (Login / Sign Up / Forgot)" },
    floatOverlay: { type: "boolean", defaultValue: true, displayName: "Open Outside Parent (Floating Overlay)?" },
    fixedBreakout: { type: "boolean", defaultValue: false, displayName: "Break Out of Clipped Parent (Fixed Position)?" },
    gapBelowTrigger: { type: "number", defaultValue: 10, displayName: "Gap Below Trigger Button" },
    alignModal: { type: "choice", options: ["left", "center", "right"], defaultValue: "right", displayName: "Align Trigger & Modal" },
    dimBackdrop: { type: "boolean", defaultValue: false, displayName: "Dim Page Behind Card?" },
    dimOpacity: { type: "number", defaultValue: 0, displayName: "Dim Opacity (0 to 1)" },
    blurBackdrop: { type: "boolean", defaultValue: false, displayName: "Blur Page Behind Card?" },
    overlayBlurPx: { type: "number", defaultValue: 3, displayName: "Backdrop Blur (px)" },
    hideTrigger: { type: "boolean", defaultValue: false, displayName: "Hide trigger button?" },
    showSecondTrigger: { type: "boolean", defaultValue: true, displayName: "Show Second Trigger Button (Sign Up)?" },
    secondTriggerText: { type: "string", defaultValue: "Sign Up", displayName: "Second Trigger Button Text" },
    autoSwapLogout: { type: "boolean", defaultValue: true, displayName: "Auto-Swap Trigger to Log Out When Logged In?" },
    loggedOutText: { type: "string", defaultValue: "Member Login", displayName: "Logged-Out Trigger Text" },
    loggedInText: { type: "string", defaultValue: "Log Out", displayName: "Logged-In Trigger Text" },
    previewState: { type: "choice", options: ["idle", "loading", "error", "success"], defaultValue: "idle", displayName: "Preview State (Design Banner)" },
    previewSuccessText: { type: "string", defaultValue: "Login Successful - Welcome back!", displayName: "Preview Green Success Text" },
    previewLoggedIn: { type: "boolean", defaultValue: false, displayName: "Preview Logged In State (Studio Only)" },
    showHeader: { type: "boolean", defaultValue: true, displayName: "Show Header Slot" },
    showFooter: { type: "boolean", defaultValue: true, displayName: "Show Footer Slot" },
    showCloseIcon: { type: "boolean", defaultValue: true, displayName: "Show X Close Button" },
    showPasswordEyeToggle: { type: "boolean", defaultValue: true, displayName: "Enable Show/Hide Password Eye" },
    showRememberMe: { type: "boolean", defaultValue: true, displayName: "Enable Remember Me Checkbox" },
    closeOnBackdropClick: { type: "boolean", defaultValue: true, displayName: "Close on Backdrop Click" },
    closeOnEscape: { type: "boolean", defaultValue: true, displayName: "Close on Escape Key" },
    shakeOnError: { type: "boolean", defaultValue: true, displayName: "Shake Card on Error" },
    autoCloseMs: { type: "number", defaultValue: 1200, displayName: "Auto-Close Delay (ms)" },
    supabaseUrl: { type: "string", defaultValue: "https://lvynkeuceiqxafgpgdvs.supabase.co/functions/v1/ecmd-carbon-bridge", displayName: "Auth Endpoint URL" },
    themeGroup: {
      type: "choice",
      options: (ps: any) => getEcmdGroupChoiceOptions(ps),
      defaultValue: "ecmd-group-3",
      displayName: "Theme Group (Sync with Site Themes)"
    },
    modalCardClassName: { type: "class", displayName: "Modal Card Style (Color Tokens, Bg, Border, Shadow)" },
    triggerSlotClassName: { type: "class", displayName: "Trigger Wrapper Style (Color Tokens)" },
    modalWidth: { type: "string", defaultValue: "420px", displayName: "Modal Width" },
    modalBackground: { type: "color", defaultValue: "#FFFFFF", displayName: "Modal Background" },
    modalBorderColor: { type: "color", defaultValue: "#E2E8F0", displayName: "Modal Border Color" },
    modalRadius: { type: "string", defaultValue: "12px", displayName: "Modal Corner Radius" },
    trigger: {
      type: "slot",
      defaultValue: [
        {
          type: "hbox",
          attrs: { id: "ecmd-auth-trigger-row" },
          styles: { alignItems: "center", justifyContent: "flex-start", columnGap: "0px", paddingTop: "8px", paddingBottom: "8px", paddingLeft: "0px", paddingRight: "0px", backgroundColor: "rgba(0,0,0,0)" },
          children: [
            {
              type: "button",
              value: "Member Login",
              attrs: { id: "ecmd-auth-trigger-btn" },
              styles: { backgroundColor: "rgba(248, 145, 145, 0)", color: "#FFFFFF", paddingTop: "0px", paddingBottom: "0px", paddingLeft: "10px", paddingRight: "10px", borderRadius: "8px", fontSize: "16px", fontWeight: 600 }
            },
            {
              type: "button",
              value: "Sign Up",
              attrs: { id: "ecmd-auth-signup-trigger-btn" },
              styles: { backgroundColor: "rgba(248, 145, 145, 0)", color: "#FFFFFF", paddingTop: "0px", paddingBottom: "0px", paddingLeft: "10px", paddingRight: "10px", borderRadius: "8px", fontSize: "16px", fontWeight: 600 }
            }
          ]
        }
      ]
    },
    closeIcon: {
      type: "slot",
      defaultValue: [{ type: "text", value: "", attrs: { id: "ecmd-auth-close-x" }, styles: {} }]
    },
    title: {
      type: "slot",
      defaultValue: [
        {
          type: "vbox",
          attrs: { id: "ecmd-auth-title-stack" },
          styles: { alignItems: "center", justifyContent: "flex-start", rowGap: "0px", width: "stretch", paddingTop: "8px", paddingBottom: "8px", paddingLeft: "0px", paddingRight: "0px" },
          children: [
            { type: "img", src: ECMD_AUTH_LOGO_DATA_URI, styles: { width: "100px", height: "80px" } },
            { type: "text", value: "Login", attrs: { id: "ecmd-auth-title-text" }, styles: {} }
          ]
        }
      ]
    },
    children: {
      type: "slot",
      defaultValue: [
        {
          type: "vbox",
          attrs: { id: "ecmd-auth-inputs-stack" },
          styles: { rowGap: "3px", alignItems: "center", justifyContent: "flex-start", width: "stretch", paddingTop: "8px", paddingBottom: "8px", paddingLeft: "0px", paddingRight: "0px" },
          children: [
            { type: "input", attrs: { id: "ecmd-auth-email-input", type: "email", placeholder: "Email Address" }, styles: { width: "stretch", height: "46.48px", paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px", borderRadius: "8px", backgroundColor: "#FFFFFF", fontSize: "16px", color: "#0F172A" } },
            { type: "input", attrs: { id: "ecmd-auth-password-input", type: "password", placeholder: "Password" }, styles: { width: "stretch", height: "46.48px", paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px", borderRadius: "8px", backgroundColor: "#FFFFFF", fontSize: "16px", color: "#0F172A" } },
            { type: "input", attrs: { id: "ecmd-auth-confirm-input", type: "password", placeholder: "Confirm Password" }, styles: { width: "stretch", height: "46.48px", paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px", borderRadius: "8px", backgroundColor: "#FFFFFF", fontSize: "16px", color: "#0F172A" } },
            {
              type: "hbox",
              attrs: { id: "ecmd-auth-links-row" },
              styles: { justifyContent: "space-between", alignItems: "stretch", width: "stretch", paddingTop: "4px", paddingBottom: "4px", paddingLeft: "8px", paddingRight: "8px" },
              children: [
                { type: "text", value: "Forgot Password?", attrs: { id: "ecmd-auth-forgot-link" }, styles: {} },
                {
                  type: "hbox",
                  attrs: { id: "ecmd-auth-signup-group" },
                  styles: { columnGap: "5px", alignItems: "center" },
                  children: [
                    { type: "text", value: "Need an account?", attrs: { id: "ecmd-auth-signup-prompt" }, styles: {} },
                    { type: "text", value: "Sign Up", attrs: { id: "ecmd-auth-signup-link" }, styles: {} }
                  ]
                }
              ]
            },
            {
              type: "hbox",
              attrs: { id: "ecmd-auth-extras-bar" },
              styles: { justifyContent: "space-between", alignItems: "center", width: "stretch", paddingTop: "4px", paddingBottom: "4px", paddingLeft: "0px", paddingRight: "0px" },
              children: [
                {
                  type: "hbox",
                  attrs: { id: "ecmd-auth-remember-row" },
                  styles: { columnGap: "5px", alignItems: "center", paddingTop: "8px", paddingBottom: "8px", paddingLeft: "0px", paddingRight: "0px" },
                  children: [
                    {
                      type: "hbox",
                      attrs: { id: "ecmd-auth-remember-box" },
                      styles: { width: "16px", height: "16px", borderRadius: "4px", backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
                      children: [
                        { type: "text", value: "", attrs: { id: "ecmd-auth-remember-check" }, styles: {} }
                      ]
                    },
                    { type: "text", value: "Remember me", attrs: { id: "ecmd-auth-remember-text" }, styles: {} }
                  ]
                },
                {
                  type: "hbox",
                  attrs: { id: "ecmd-auth-eye-toggle-btn" },
                  styles: { columnGap: "5px", alignItems: "center", justifyContent: "center", paddingTop: "8px", paddingBottom: "0px", paddingLeft: "8px", paddingRight: "8px" },
                  children: [
                    { type: "text", value: "", attrs: { id: "ecmd-auth-eye-icon" }, styles: {} },
                    { type: "text", value: "Show Password", attrs: { id: "ecmd-auth-eye-text" }, styles: {} }
                  ]
                }
              ]
            },
            { type: "text", value: "Login Successful - Welcome back!", attrs: { id: "ecmd-auth-status-banner" }, styles: { width: "stretch", paddingTop: "10px", paddingRight: "10px", paddingBottom: "10px", paddingLeft: "10px", borderRadius: "8px", fontSize: "16px", fontWeight: 600, color: "#10B981", textAlign: "center" } }
          ]
        }
      ]
    },
    footer: {
      type: "slot",
      defaultValue: [
        {
          type: "hbox",
          attrs: { id: "ecmd-auth-footer-row" },
          styles: { justifyContent: "flex-end", alignItems: "stretch", columnGap: "8px", width: "stretch", paddingTop: "0px", paddingBottom: "0px", paddingLeft: "8px", paddingRight: "8px" },
          children: [
            { type: "button", value: "Cancel", attrs: { id: "ecmd-auth-cancel-btn" }, styles: {} },
            { type: "button", value: "Login", attrs: { id: "ecmd-auth-submit-btn" }, styles: {} }
          ]
        }
      ]
    },
    onOpenChange: { type: "eventHandler", argTypes: [{ name: "open", type: "boolean" }] },
    onLogout: { type: "eventHandler", argTypes: [] },
    onAuthSuccess: { type: "eventHandler", argTypes: [{ name: "user", type: "object" }] },
    onAuthError: { type: "eventHandler", argTypes: [{ name: "error", type: "string" }] },
    onModeChange: { type: "eventHandler", argTypes: [{ name: "mode", type: "string" }] },
    onOk: { type: "eventHandler", argTypes: [] },
    onCancel: { type: "eventHandler", argTypes: [] }
  }
});

const makeBrandAssetProps = () => ({
  coastalLightSrc: { type: "imageUrl", defaultValue: "/ecmd-dolphin-logo.svg", displayName: "Coastal Light Upload (SVG/PNG)" },
  midnightSlateSrc: { type: "imageUrl", displayName: "Midnight Slate Upload (SVG/PNG)" },
  customSrc: { type: "imageUrl", hidden: () => true },
  emeraldDarkSrc: { type: "imageUrl", hidden: () => true },
  width: { type: "string", displayName: "Lock Exact Width (Optional, or use Design -> Size)" },
  height: { type: "string", displayName: "Lock Exact Height (Optional, or use Design -> Size)" },
  objectFit: { type: "choice", options: ["contain", "cover", "fill", "scale-down"], defaultValue: "contain", displayName: "Fit Mode" },
  alt: { type: "string", defaultValue: "Emerald Coast Mobile Detailing", displayName: "Alt Text" }
});

registerEcmdComponent(EcmdThemeImage, {
  name: "EcmdBrandIcon",
  displayName: "Image: Brand Icon",
  importPath: "./src/components/EcmdThemeImage",
  defaultStyles: { width: "97px", height: "71px" },
  props: makeBrandAssetProps()
});

registerEcmdComponent(EcmdThemeImage, {
  name: "EcmdBrandWordMark",
  displayName: "Image: Brand WordMark",
  importPath: "./src/components/EcmdThemeImage",
  defaultStyles: { width: "220px", height: "60px" },
  props: makeBrandAssetProps()
});


registerEcmdComponent(EcmdThemeGroupController, {
  name: "EcmdThemeGroupController",
  displayName: "Modal: Site Themes",
  importPath: "./src/components/EcmdThemeGroupController",
  props: {
    cardThemeGroup: {
      type: "custom",
      displayName: "Dropdown Card Theme Group",
      defaultValue: "ecmd-group-3",
      control: EcmdGroupSelectControl as any
    },
    triggerThemeGroup: {
      type: "custom",
      displayName: "Trigger Button Theme Group",
      defaultValue: "ecmd-group-4",
      control: EcmdGroupSelectControl as any
    },
    presetTheme: {
      type: "choice",
      options: [
        { value: "coastal-light", label: "Light theme" },
        { value: "midnight-slate", label: "Dark theme" }
      ],
      defaultValue: "coastal-light",
      displayName: "Active Theme (Switch Live Canvas & Edit Palette)"
    },
    toggleFlags: { type: "custom", control: EcmdTogglesModalControl as any, defaultValue: "", displayName: "Behavior Toggles" },
    dynamicGroupsJson: { type: "custom", control: EcmdDynamicGroupManagerControl as any, defaultValue: "", displayName: "Theme Groups" },
    openAttributeProfilesModal: { type: "boolean", defaultValue: false, displayName: "Open Attribute Profiles Popup" },
    activeEditorGroup: { hidden: () => true,
      type: "choice",
      options: (p: any) => {
        const opts = [
          { value: "Group 1", label: "Group 1 " + (p.group1Name || "Bars & Surfaces") },
          { value: "Group 2", label: "Group 2 " + (p.group2Name || "Header Buttons") },
          { value: "Group 3", label: "Group 3 " + (p.group3Name || "Modals") },
          { value: "Group 4", label: "Group 4 " + (p.group4Name || "Text buttons") }
        ];
        if (p.enableGroup5 !== false) opts.push({ value: "Group 5", label: "Group 5 " + (p.group5Name || "text buttons (on dark)") });
        if (p.enableGroup6) opts.push({ value: "Group 6", label: "Group 6 " + (p.group6Name || "Side Menu") });
        if (p.enableGroup7) opts.push({ value: "Group 7", label: "Group 7 " + (p.group7Name || "Group 7") });
        if (p.enableGroup8) opts.push({ value: "Group 8", label: "Group 8 " + (p.group8Name || "Group 8") });
        if (!p.enableGroup8) opts.push({ value: "Add Group", label: "Add Group" });
        opts.push({ value: "Expand All", label: "Expand All Groups" }, { value: "Collapse All", label: "Collapse All" });
        return opts;
      },
      defaultValue: "Group 5",
      displayName: "Click Group to Edit Colors (Live Group Names)"
    },
    enableGroup5: { type: "boolean", defaultValue: true, displayName: "Enabled", hidden: () => true},
    group5Name: { type: "string", defaultValue: "text buttons (on dark)", displayName: "Name", hidden: () => true},
    group5Selector: { type: "string", defaultValue: ".text-buttons-dark", displayName: "CSS Selector", hidden: () => true},
    group5Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group5Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group5Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group5Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group5Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    cl_g5Bg: { type: "color", defaultValue: "transparent", displayName: "Background", hidden: () => true},
    cl_g5Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    cl_g5Border: { type: "color", defaultValue: "transparent", displayName: "Border", hidden: () => true},
    cl_g5Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g5SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g5SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g5Bg: { type: "color", defaultValue: "transparent", displayName: "Background", hidden: () => true},
    ms_g5Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    ms_g5Border: { type: "color", defaultValue: "transparent", displayName: "Border", hidden: () => true},
    ms_g5Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g5SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g5SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    enableGroup6: { type: "boolean", defaultValue: false, displayName: "Enabled", hidden: () => true},
    group6Name: { type: "string", defaultValue: "Side Menu", displayName: "Name", hidden: () => true},
    group6Selector: { type: "string", defaultValue: ".side-menu", displayName: "CSS Selector", hidden: () => true},
    group6Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group6Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group6Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group6Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group6Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    cl_g6Bg: { type: "color", defaultValue: "#FFFFFF", displayName: "Background", hidden: () => true},
    cl_g6Text: { type: "color", defaultValue: "#0F172A", displayName: "Text", hidden: () => true},
    cl_g6Border: { type: "color", defaultValue: "#BAE6FD", displayName: "Border", hidden: () => true},
    cl_g6Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g6SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g6SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g6Bg: { type: "color", defaultValue: "#0F172A", displayName: "Background", hidden: () => true},
    ms_g6Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    ms_g6Border: { type: "color", defaultValue: "#334155", displayName: "Border", hidden: () => true},
    ms_g6Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g6SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g6SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    enableGroup7: { type: "boolean", defaultValue: false, displayName: "Enabled", hidden: () => true},
    group7Name: { type: "string", defaultValue: "Group 7", displayName: "Name", hidden: () => true},
    group7Selector: { type: "string", defaultValue: ".ecmd-group-7", displayName: "CSS Selector", hidden: () => true},
    group7Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group7Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group7Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group7Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group7Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    cl_g7Bg: { type: "color", defaultValue: "#FFFFFF", displayName: "Background", hidden: () => true},
    cl_g7Text: { type: "color", defaultValue: "#0F172A", displayName: "Text", hidden: () => true},
    cl_g7Border: { type: "color", defaultValue: "#BAE6FD", displayName: "Border", hidden: () => true},
    cl_g7Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g7SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g7SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g7Bg: { type: "color", defaultValue: "#1E293B", displayName: "Background", hidden: () => true},
    ms_g7Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    ms_g7Border: { type: "color", defaultValue: "#475569", displayName: "Border", hidden: () => true},
    ms_g7Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g7SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g7SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    enableGroup8: { type: "boolean", defaultValue: false, displayName: "Enabled", hidden: () => true},
    group8Name: { type: "string", defaultValue: "Group 8", displayName: "Name", hidden: () => true},
    group8Selector: { type: "string", defaultValue: ".ecmd-group-8", displayName: "CSS Selector", hidden: () => true},
    group8Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group8Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group8Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group8Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group8Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    cl_g8Bg: { type: "color", defaultValue: "#FFFFFF", displayName: "Background", hidden: () => true},
    cl_g8Text: { type: "color", defaultValue: "#0F172A", displayName: "Text", hidden: () => true},
    cl_g8Border: { type: "color", defaultValue: "#BAE6FD", displayName: "Border", hidden: () => true},
    cl_g8Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g8SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g8SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g8Bg: { type: "color", defaultValue: "#1E293B", displayName: "Background", hidden: () => true},
    ms_g8Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    ms_g8Border: { type: "color", defaultValue: "#475569", displayName: "Border", hidden: () => true},
    ms_g8Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g8SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g8SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    showSwatchPreview: { type: "boolean", defaultValue: false, displayName: "Show Group Color Swatch Cheat-Sheet on Canvas?", hidden: () => true },
    enableGroup1: { type: "boolean", defaultValue: true, displayName: "Enabled", hidden: () => true},
    group1Name: { type: "string", defaultValue: "Bars & Surfaces", displayName: "Name", hidden: () => true},
    group1Selector: { type: "string", defaultValue: ".ecmd-group-1", displayName: "CSS Selector", hidden: () => true},
    group1Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group1Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group1Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group1Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group1Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    group1Bg: { type: "color", defaultValue: "#0F172A", displayName: "[Default Custom] G1 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 1" && p.activeEditorGroup !== "Expand All") },
    group1Text: { type: "color", defaultValue: "#F8FAFC", displayName: "[Default Custom] G1 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 1" && p.activeEditorGroup !== "Expand All") },
    group1Border: { type: "color", defaultValue: "#1E293B", displayName: "[Default Custom] G1 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 1" && p.activeEditorGroup !== "Expand All") },
    ed_g1Bg: { type: "color", defaultValue: "#020617", displayName: "[Emerald Dark] G1 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 1" && p.activeEditorGroup !== "Expand All") },
    ed_g1Text: { type: "color", defaultValue: "#F8FAFC", displayName: "[Emerald Dark] G1 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 1" && p.activeEditorGroup !== "Expand All") },
    ed_g1Border: { type: "color", defaultValue: "#1E293B", displayName: "[Emerald Dark] G1 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 1" && p.activeEditorGroup !== "Expand All") },
    cl_g1Bg: { type: "color", defaultValue: "#F8FAFC", displayName: "Background", hidden: () => true},
    cl_g1Text: { type: "color", defaultValue: "#0F172A", displayName: "Text", hidden: () => true},
    cl_g1Border: { type: "color", defaultValue: "#E2E8F0", displayName: "Border", hidden: () => true},
    cl_g1Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g1SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g1SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g1Bg: { type: "color", defaultValue: "#1E293B", displayName: "Background", hidden: () => true},
    ms_g1Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    ms_g1Border: { type: "color", defaultValue: "#334155", displayName: "Border", hidden: () => true},
    ms_g1Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g1SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g1SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},

    enableGroup2: { type: "boolean", defaultValue: true, displayName: "Enabled", hidden: () => true},
    group2Name: { type: "string", defaultValue: "Primary Buttons", displayName: "Name", hidden: () => true},
    group2Selector: { type: "string", defaultValue: ".ecmd-group-2", displayName: "CSS Selector", hidden: () => true},
    group2Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group2Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group2Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group2Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group2Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    group2Bg: { type: "color", defaultValue: "#128FB1", displayName: "[Default Custom] G2 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 2" && p.activeEditorGroup !== "Expand All") },
    group2Text: { type: "color", defaultValue: "#FFFFFF", displayName: "[Default Custom] G2 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 2" && p.activeEditorGroup !== "Expand All") },
    group2Border: { type: "color", defaultValue: "#0E7490", displayName: "[Default Custom] G2 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 2" && p.activeEditorGroup !== "Expand All") },
    ed_g2Bg: { type: "color", defaultValue: "#10B981", displayName: "[Emerald Dark] G2 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 2" && p.activeEditorGroup !== "Expand All") },
    ed_g2Text: { type: "color", defaultValue: "#FFFFFF", displayName: "[Emerald Dark] G2 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 2" && p.activeEditorGroup !== "Expand All") },
    ed_g2Border: { type: "color", defaultValue: "#059669", displayName: "[Emerald Dark] G2 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 2" && p.activeEditorGroup !== "Expand All") },
    cl_g2Bg: { type: "color", defaultValue: "#0EA5E9", displayName: "Background", hidden: () => true},
    cl_g2Text: { type: "color", defaultValue: "#FFFFFF", displayName: "Text", hidden: () => true},
    cl_g2Border: { type: "color", defaultValue: "#0284C7", displayName: "Border", hidden: () => true},
    cl_g2Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g2SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g2SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g2Bg: { type: "color", defaultValue: "#14B8A6", displayName: "Background", hidden: () => true},
    ms_g2Text: { type: "color", defaultValue: "#FFFFFF", displayName: "Text", hidden: () => true},
    ms_g2Border: { type: "color", defaultValue: "#0D9488", displayName: "Border", hidden: () => true},
    ms_g2Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g2SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g2SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},

    enableGroup3: { type: "boolean", defaultValue: true, displayName: "Enabled", hidden: () => true},
    group3Name: { type: "string", defaultValue: "Modals", displayName: "Name", hidden: () => true},
    group3Selector: { type: "string", defaultValue: ".modals", displayName: "CSS Selector", hidden: () => true},
    group3Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group3Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group3Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group3Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group3Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    group3Bg: { type: "color", defaultValue: "#FFFFFF", displayName: "[Default Custom] G3 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    group3Text: { type: "color", defaultValue: "#0F172A", displayName: "[Default Custom] G3 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    group3Border: { type: "color", defaultValue: "#E2E8F0", displayName: "[Default Custom] G3 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ed_g3Bg: { type: "color", defaultValue: "#0F172A", displayName: "[Emerald Dark] G3 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ed_g3Text: { type: "color", defaultValue: "#F8FAFC", displayName: "[Emerald Dark] G3 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ed_g3Border: { type: "color", defaultValue: "#10B981", displayName: "[Emerald Dark] G3 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    cl_g3Bg: { type: "color", defaultValue: "#FFFFFF", displayName: "Background", hidden: () => true},
    cl_g3Text: { type: "color", defaultValue: "#0F172A", displayName: "Text", hidden: () => true},
    cl_g3Border: { type: "color", defaultValue: "#BAE6FD", displayName: "Border", hidden: () => true},
    cl_g3Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g3SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g3SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g3Bg: { type: "color", defaultValue: "#1E293B", displayName: "Background", hidden: () => true},
    ms_g3Text: { type: "color", defaultValue: "#F8FAFC", displayName: "Text", hidden: () => true},
    ms_g3Border: { type: "color", defaultValue: "#475569", displayName: "Border", hidden: () => true},
    ms_g3Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g3SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g3SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    highlightActiveRow: { type: "boolean", defaultValue: true, displayName: "Auto-Highlight Active Row in Modals?", hidden: (p: any) => p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All" },
    activeRowSelector: { type: "string", defaultValue: ".modals-active-row, .ecmd-active-row", displayName: "Active Row Highlight CSS Classes", hidden: (p: any) => p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All" },
    activeRowBg: { type: "color", defaultValue: "rgba(16, 185, 129, 0.16)", displayName: "[Default Custom] Active Row Bg", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    activeRowText: { type: "color", defaultValue: "#10B981", displayName: "[Default Custom] Active Row Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ed_activeRowBg: { type: "color", defaultValue: "rgba(16, 185, 129, 0.22)", displayName: "[Emerald Dark] Active Row Bg", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ed_activeRowText: { type: "color", defaultValue: "#34D399", displayName: "[Emerald Dark] Active Row Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    cl_activeRowBg: { type: "color", defaultValue: "rgba(14, 165, 233, 0.16)", displayName: "[Coastal Light] Active Row Bg", hidden: (p: any) => p.presetTheme !== "coastal-light" || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    cl_activeRowText: { type: "color", defaultValue: "#0284C7", displayName: "[Coastal Light] Active Row Text", hidden: (p: any) => p.presetTheme !== "coastal-light" || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ms_activeRowBg: { type: "color", defaultValue: "rgba(20, 184, 166, 0.22)", displayName: "[Midnight Slate] Active Row Bg", hidden: (p: any) => p.presetTheme !== "midnight-slate" || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },
    ms_activeRowText: { type: "color", defaultValue: "#2DD4BF", displayName: "[Midnight Slate] Active Row Text", hidden: (p: any) => p.presetTheme !== "midnight-slate" || (p.activeEditorGroup !== "Group 3" && p.activeEditorGroup !== "Expand All") },

    enableGroup4: { type: "boolean", defaultValue: true, displayName: "Enabled", hidden: () => true},
    group4Name: { type: "string", defaultValue: "Custom Accents", displayName: "Name", hidden: () => true},
    group4Selector: { type: "string", defaultValue: ".ecmd-group-4", displayName: "CSS Selector", hidden: () => true},
    group4Radius: { type: "custom", control: EcmdRadiusBoxControl as any, defaultValue: "", displayName: "Corner Radius", hidden: () => true},
    group4Spacing: { type: "boolean", defaultValue: false, displayName: "Spacing", hidden: () => true},
    group4Padding: { type: "custom", control: EcmdPaddingBoxControl as any, defaultValue: "", displayName: "Padding", hidden: () => true},
    group4Margin: { type: "custom", control: EcmdMarginBoxControl as any, defaultValue: "", displayName: "Margin", hidden: () => true},
    group4Gap: { type: "custom", control: EcmdGapControl as any, defaultValue: "", displayName: "Gap", hidden: () => true},
    group4Bg: { type: "color", defaultValue: "#1E293B", displayName: "[Default Custom] G4 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 4" && p.activeEditorGroup !== "Expand All") },
    group4Text: { type: "color", defaultValue: "#38BDF8", displayName: "[Default Custom] G4 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 4" && p.activeEditorGroup !== "Expand All") },
    group4Border: { type: "color", defaultValue: "#334155", displayName: "[Default Custom] G4 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 4" && p.activeEditorGroup !== "Expand All") },
    ed_g4Bg: { type: "color", defaultValue: "#064E3B", displayName: "[Emerald Dark] G4 Background", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 4" && p.activeEditorGroup !== "Expand All") },
    ed_g4Text: { type: "color", defaultValue: "#6EE7B7", displayName: "[Emerald Dark] G4 Text", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 4" && p.activeEditorGroup !== "Expand All") },
    ed_g4Border: { type: "color", defaultValue: "#059669", displayName: "[Emerald Dark] G4 Border", hidden: (p: any) => true || (p.activeEditorGroup !== "Group 4" && p.activeEditorGroup !== "Expand All") },
    cl_g4Bg: { type: "color", defaultValue: "#E0F2FE", displayName: "Background", hidden: () => true},
    cl_g4Text: { type: "color", defaultValue: "#0369A1", displayName: "Text", hidden: () => true},
    cl_g4Border: { type: "color", defaultValue: "#7DD3FC", displayName: "Border", hidden: () => true},
    cl_g4Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    cl_g4SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    cl_g4SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    ms_g4Bg: { type: "color", defaultValue: "#312E81", displayName: "Background", hidden: () => true},
    ms_g4Text: { type: "color", defaultValue: "#C7D2FE", displayName: "Text", hidden: () => true},
    ms_g4Border: { type: "color", defaultValue: "#475569", displayName: "Border", hidden: () => true},
    ms_g4Icon: { type: "color", defaultValue: "", displayName: "Icon Color", hidden: () => true},
    ms_g4SelBg: { type: "color", defaultValue: "", displayName: "Selected Background", hidden: () => true},
    ms_g4SelText: { type: "color", defaultValue: "", displayName: "Selected Text", hidden: () => true},
    buttonLabel: { type: "string", defaultValue: "Site Themes", displayName: "Button Label" },
    showActiveThemeInLabel: { type: "boolean", defaultValue: false, displayName: "Show Active Theme Name on Button?", hidden: () => true },
    syncTriggerDotWithTheme: { type: "boolean", defaultValue: false, displayName: "Sync Button Dot Color With Active Theme?", hidden: () => true },
    enableLiveDropdown: { type: "boolean", defaultValue: true, displayName: "Open Live Theme Dropdown Modal on Click?", hidden: () => true },
    open: { type: "boolean", defaultValue: true, displayName: "Preview Theme Dropdown Open?", hidden: () => true },
    cardWidth: { type: "string", defaultValue: "205px", displayName: "Dropdown Card Width (e.g. 220px)" },
    offsetY: { type: "number", defaultValue: 8, displayName: "Gap Below Trigger Button (px)" },
    align: { type: "choice", options: ["left", "center", "right"], defaultValue: "left", displayName: "Dropdown Alignment" },
    fixedBreakout: { type: "boolean", defaultValue: false, displayName: "Break Out of Clipped Parent (Fixed Position)?", hidden: () => true },
    maskClosable: { type: "boolean", defaultValue: true, displayName: "Click Outside to Close Dropdown?", hidden: () => true },
    closeOnSelect: { type: "boolean", defaultValue: true, displayName: "Close Dropdown After Selecting a Theme?", hidden: () => true },
    persistUserChoice: { type: "boolean", defaultValue: true, displayName: "Remember User Theme in Browser (Live Site)?", hidden: () => true },
    smoothTransition: { type: "boolean", defaultValue: true, displayName: "Smooth Color Fade Transition?", hidden: () => true },
    showHelperBadgeInStudio: { type: "boolean", defaultValue: false, displayName: "Show Site Themes Button?", hidden: () => true },
    triggerClassName: { type: "class", displayName: "Theme Button Wrapper Style" },
    dropdownCardClassName: { type: "class", displayName: "Theme Dropdown Card Style" },
    onThemeChange: { type: "eventHandler", argTypes: [{ name: "theme", type: "string" }] },
    onOpenChange: { type: "eventHandler", argTypes: [{ name: "open", type: "boolean" }] },
    trigger: {
      type: "slot",
      defaultValue: [
        {
          type: "hbox",
          attrs: { id: "ecmd-theme-trigger-btn" },
          styles: { width: "auto", alignItems: "center", columnGap: "8px", paddingTop: "6px", paddingBottom: "6px", paddingLeft: "14px", paddingRight: "14px", borderRadius: "999px", backgroundColor: "#0F172A" },
          children: [
            { type: "box", attrs: { id: "ecmd-theme-trigger-dot" }, styles: { width: "8px", height: "8px", minWidth: "8px", minHeight: "8px", borderRadius: "50%", backgroundColor: "#10B981" } },
            { type: "text", value: "Site Themes", attrs: { id: "ecmd-theme-trigger-label" }, styles: { color: "#F8FAFC", fontSize: "12px", fontWeight: "600" } },
            { type: "text", value: "", attrs: { id: "ecmd-theme-trigger-arrow" }, styles: { color: "#94A3B8", fontSize: "10px" } }
          ]
        }
      ]
    },
    children: {
      type: "slot",
      defaultValue: [
        {
          type: "vbox",
          attrs: { id: "ecmd-theme-dropdown-list" },
          styles: { width: "100%", rowGap: "3px" },
          children: [
            {
              type: "hbox",
              attrs: { id: "ecmd-theme-opt-custom" },
              styles: { width: "100%", alignItems: "center", justifyContent: "space-between", paddingTop: "7px", paddingBottom: "7px", paddingLeft: "10px", paddingRight: "10px", borderRadius: "7px" },
              children: [
                {
                  type: "hbox",
                  styles: { width: "auto", alignItems: "center", columnGap: "8px" },
                  children: [
                    { type: "box", styles: { width: "10px", height: "10px", minWidth: "10px", minHeight: "10px", borderRadius: "50%", backgroundColor: "#10B981" } },
                    { type: "text", value: "Default Custom", styles: { color: "#F8FAFC", fontSize: "12px", fontWeight: "600" } }
                  ]
                },
                { type: "text", value: "", attrs: { id: "ecmd-theme-check-custom" }, styles: { color: "#10B981", fontSize: "12px", fontWeight: "700" } }
              ]
            },
            {
              type: "hbox",
              attrs: { id: "ecmd-theme-opt-emerald-dark" },
              styles: { width: "100%", alignItems: "center", justifyContent: "space-between", paddingTop: "7px", paddingBottom: "7px", paddingLeft: "10px", paddingRight: "10px", borderRadius: "7px" },
              children: [
                {
                  type: "hbox",
                  styles: { width: "auto", alignItems: "center", columnGap: "8px" },
                  children: [
                    { type: "box", styles: { width: "10px", height: "10px", minWidth: "10px", minHeight: "10px", borderRadius: "50%", backgroundColor: "#059669" } },
                    { type: "text", value: "Emerald Dark", styles: { color: "#F8FAFC", fontSize: "12px", fontWeight: "500" } }
                  ]
                },
                { type: "text", value: "", attrs: { id: "ecmd-theme-check-emerald-dark" }, styles: { color: "#10B981", fontSize: "12px", fontWeight: "700" } }
              ]
            },
            {
              type: "hbox",
              attrs: { id: "ecmd-theme-opt-coastal-light" },
              styles: { width: "100%", alignItems: "center", justifyContent: "space-between", paddingTop: "7px", paddingBottom: "7px", paddingLeft: "10px", paddingRight: "10px", borderRadius: "7px" },
              children: [
                {
                  type: "hbox",
                  styles: { width: "auto", alignItems: "center", columnGap: "8px" },
                  children: [
                    { type: "box", styles: { width: "10px", height: "10px", minWidth: "10px", minHeight: "10px", borderRadius: "50%", backgroundColor: "#0EA5E9" } },
                    { type: "text", value: "Coastal Light", styles: { color: "#F8FAFC", fontSize: "12px", fontWeight: "500" } }
                  ]
                },
                { type: "text", value: "", attrs: { id: "ecmd-theme-check-coastal-light" }, styles: { color: "#10B981", fontSize: "12px", fontWeight: "700" } }
              ]
            },
            {
              type: "hbox",
              attrs: { id: "ecmd-theme-opt-midnight-slate" },
              styles: { width: "100%", alignItems: "center", justifyContent: "space-between", paddingTop: "7px", paddingBottom: "7px", paddingLeft: "10px", paddingRight: "10px", borderRadius: "7px" },
              children: [
                {
                  type: "hbox",
                  styles: { width: "auto", alignItems: "center", columnGap: "8px" },
                  children: [
                    { type: "box", styles: { width: "10px", height: "10px", minWidth: "10px", minHeight: "10px", borderRadius: "50%", backgroundColor: "#14B8A6" } },
                    { type: "text", value: "Midnight Slate", styles: { color: "#F8FAFC", fontSize: "12px", fontWeight: "500" } }
                  ]
                },
                { type: "text", value: "", attrs: { id: "ecmd-theme-check-midnight-slate" }, styles: { color: "#10B981", fontSize: "12px", fontWeight: "700" } }
              ]
            }
          ]
        }
      ]
    }
  }
});

registerEcmdComponent(EcmdSideMenuController, {
  name: "EcmdSideMenuController",
  displayName: "Modal: Side Menu",
  importPath: "./components/EcmdSideMenuController",
  props: {
    open: {
      type: "boolean",
      displayName: "Open (Preview in Studio)",
      defaultValue: false,
    },
    defaultOpen: {
      type: "boolean",
      displayName: "Default Open",
      defaultValue: false,
    },
    enableLiveDropdown: {
      type: "boolean",
      displayName: "Enable Click to Toggle",
      defaultValue: true,
    },
    fixedBreakout: {
      type: "boolean",
      displayName: "Fixed Breakout (Viewport)",
      defaultValue: true,
    },
    align: {
      type: "choice",
      options: [
        { value: "right", label: "Right (Top-Right Trigger)" },
        { value: "left", label: "Left" },
        { value: "center", label: "Center" },
      ],
      defaultValue: "right",
      displayName: "Alignment",
    },
    offsetY: {
      type: "number",
      displayName: "Offset Y (px)",
      defaultValue: 10,
    },
    cardWidth: {
      type: "string",
      displayName: "Menu Card Width",
      defaultValue: "240px",
    },
    maskClosable: {
      type: "boolean",
      displayName: "Close on Outside Click",
      defaultValue: true,
    },
    closeOnSelect: {
      type: "boolean",
      displayName: "Close on Item Click",
      defaultValue: true,
    },
    hideTrigger: {
      type: "boolean",
      displayName: "Hide Trigger Button",
      defaultValue: false,
    },
    cardThemeGroup: {
      type: "custom",
      displayName: "Card Theme Group",
      defaultValue: "ecmd-group-3",
      control: EcmdGroupSelectControl as any,
    },
    itemThemeGroup: {
      type: "custom",
      displayName: "Buttons Theme Group",
      defaultValue: "ecmd-group-4",
      control: EcmdGroupSelectControl as any,
    },
    triggerThemeGroup: {
      type: "custom",
      displayName: "Trigger Theme Group",
      defaultValue: "none",
      control: EcmdGroupSelectControl as any,
    },
    syncFromSupabase: {
      type: "boolean",
      displayName: "Live Sync from Supabase",
      defaultValue: true,
    },
    activeButtonId: {
      type: "string",
      displayName: "Active Button ID (Preview Highlight)",
      defaultValue: "",
    },
    showHeaderSlot: {
      type: "boolean",
      displayName: "Show Header Slot",
      defaultValue: false,
    },
    showFooterSlot: {
      type: "boolean",
      displayName: "Show Footer Slot",
      defaultValue: false,
    },
    trigger: {
      type: "slot",
      displayName: "Custom Trigger Slot",
    },
    headerSlot: {
      type: "slot",
      displayName: "Menu Header Slot",
      hidden: (ps: any) => !ps.showHeaderSlot,
    },
    footerSlot: {
      type: "slot",
      displayName: "Menu Footer Slot",
      hidden: (ps: any) => !ps.showFooterSlot,
    },
  },
});

safePlasmicRegister("registerGlobalContext:EcmdDeviceGlobalContext", () => {
  PLASMIC.registerGlobalContext(EcmdDeviceGlobalContext, {
    name: "EcmdDeviceGlobalContext",
    displayName: "Device & Wallet Detector (Apple / Google)",
    providesData: true,
    props: {
      previewEcosystem: {
        type: "choice",
        options: [
          { value: "auto", label: "Auto-Detect Real User Device" },
          { value: "apple", label: "Simulate Apple Device + Apple Pay" },
          { value: "google", label: "Simulate Android/Chrome + Google Pay" }
        ],
        defaultValue: "auto",
        displayName: "Device Simulation"
      }
    }
  });
});

// === ECMD_BRUSHED_STEEL_BUTTON_START ===
import { EcmdBrushedSteelButton } from "./components/EcmdBrushedSteelButton";
registerEcmdComponent(EcmdBrushedSteelButton, {
  name: "EcmdBrushedSteelButton",
  displayName: "Button: Brushed Steel",
  importPath: "./src/components/EcmdBrushedSteelButton",
  props: {
      contentMode: {
        type: "choice",
        displayName: "Content Mode",
        options: ["Text only", "Icon only", "Icon + Text"],
        defaultValueHint: "Text only",
      },
      transparentSurface: {
        type: "boolean",
        defaultValue: false,
        displayName: "Transparent Surface",
      },
      mounting: {
        type: "choice",
        displayName: "Mounting Profile",
        options: ["Raised / Extruded", "Flush with seam", "Flush seamless"],
        defaultValueHint: "Raised / Extruded",
      },
      engraveDepth: {
        type: "number",
        displayName: "CNC Engrave Depth (px)",
        min: 0,
        max: 3,
        step: 0.1,
        defaultValueHint: 0,
      },
      iconSlot: {
        type: "slot",
        displayName: "Custom Icon Slot",
        hidePlaceholder: true,
      },
      lockPositionWhenSelected: {
        type: "boolean",
        displayName: "Lock Position When Selected",
        defaultValue: false,
      },
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    font: {
      type: "custom",
      control: EcmdFontFamilyPickerControl as any,
      displayName: "Font Family",
    },
    width: {
      type: "string",
      defaultValue: "220px",
      displayName: "Width (px, %, or stretch)",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height (px or %)",
    },
    grainStyle: {
      type: "choice",
      options: ["radial", "linear"],
      defaultValue: "radial",
      displayName: "Grain Style",
    },
    labelSettings: {
      type: "custom",
      control: EcmdMetalButtonLabelPopupControl as any,
      displayName: "Label, Font & Text Shadows",
    },
    finishSettings: {
      type: "custom",
      control: EcmdMetalButtonFinishPopupControl as any,
      displayName: "Metal Finish, Sheen & Grain",
    },
    behaviorGlowSettings: {
      type: "custom",
      control: EcmdMetalButtonBehaviorGlowPopupControl as any,
      displayName: "Click Mode & Glow Lighting",
    },
    depthShadowSettings: {
      type: "custom",
      control: EcmdMetalButtonDepthShadowPopupControl as any,
      displayName: "Corner, 3D Depth & Shadow",
    },
    buttonMode: {
      type: "choice",
      options: ["auto", "toggle", "enable-on-click", "momentary"],
      defaultValue: "auto",
      displayName: "Quick Click Mode",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class (for Metal Surfaces Group)",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
    },
    useCustomSlot: {
      type: "boolean",
      defaultValue: false,
      displayName: "Use Custom Content Slot",
    },
    children: {
      type: "slot",
      displayName: "Custom Content Slot",
      hidden: (ps: any) => !ps?.useCustomSlot,
    },
  } as any,
});
// === ECMD_BRUSHED_STEEL_BUTTON_END ===

// === ECMD_VEHICLE_DROPDOWN_START ===
import { EcmdVehicleDropdown } from "./components/EcmdVehicleDropdown";

registerEcmdComponent(EcmdVehicleDropdown, {
  name: "EcmdVehicleDropdown",
  displayName: "Dropdown: Vehicle Selector",
  importPath: "./src/components/EcmdVehicleDropdown",
  props: {
    previewOpen: { type: "boolean", defaultValue: false, displayName: "Preview Open on Canvas" },
    closeOnOutsideClick: { type: "boolean", defaultValue: true, displayName: "Auto-Close on Outside Click" },
    cardAlign: { type: "choice", options: ["right", "left"], defaultValue: "right", displayName: "Card Alignment" },
    cardGap: { type: "string", defaultValue: "8px", displayName: "Card to Trigger Gap (px, rem)" },
    placeholderLabel: { type: "string", defaultValue: "Select Your Vehicle...", displayName: "Placeholder Label" },
    selectedLabel: { type: "string", defaultValue: "", displayName: "Selected Vehicle Label" },
    cardWidth: { type: "string", defaultValue: "max-content", displayName: "Card Width (%, px, max-content)" },
    cardHeight: { type: "string", defaultValue: "auto", displayName: "Card Height (%, px, auto)" },
    maxCardHeight: { type: "string", defaultValue: "80vh", displayName: "Max Card Height (px, vh)" },
    triggerSlot: { type: "slot", displayName: "Trigger Content Slot", defaultValue: [] },
    cardSlot: { type: "slot", displayName: "Dropdown Card Content Slot", defaultValue: [] },
    triggerId: { type: "string", defaultValue: "vehicleSelectDropButton", displayName: "Trigger ID" },
    boxId: { type: "string", defaultValue: "vehicleSelectBox", displayName: "Dropdown Box ID" },
    onSelectVehicle: { type: "eventHandler", argTypes: [{ name: "item", type: "object" }, { name: "index", type: "number" }] },
    onAddNewVehicle: { type: "eventHandler", argTypes: [] },
  },
});
// === ECMD_VEHICLE_DROPDOWN_END ===













// === ECMD_PACKAGES_REPEATER_START ===
import { EcmdPackagesRepeater } from "./components/EcmdPackagesRepeater";
registerEcmdComponent(EcmdPackagesRepeater, {
  name: "EcmdPackagesRepeater",
  displayName: "Repeater: Service Packages (3x3x4 Matrix)",
  importPath: "./src/components/EcmdPackagesRepeater",
  providesData: true,
  props: {
    id: { type: "string", defaultValue: "packageRep", displayName: "Repeater ID" },
    levelOrder: { type: "string", defaultValue: "Classic,Premium,Luxury", displayName: "Package Level Order" },
    orientation: { type: "choice", options: ["vertical", "grid", "horizontal-wrap", "horizontal-scroll"], defaultValue: "vertical", displayName: "Desktop Orientation" },
    gap: { type: "number", defaultValue: 20, displayName: "Card Gap (px)" },
    itemTemplate: { type: "slot", displayName: "Package Card Template" },
  },
});
// === ECMD_PACKAGES_REPEATER_END ===

// === ECMD_STICK_TO_START ===
import { EcmdStickTo } from "./components/EcmdStickTo";
registerEcmdComponent(EcmdStickTo, {
  name: "EcmdStickTo",
  displayName: "Layout: Stick To Target",
  importPath: "./src/components/EcmdStickTo",
  props: {
    enabled: { type: "boolean", defaultValue: true, displayName: "Enable Stick To" },
    side: {
      type: "choice",
      options: [
        { value: "above", label: "Just Above" },
        { value: "below", label: "Just Below" },
      ],
      defaultValue: "above",
      displayName: "Position Relative to Target",
    },
    targetId: {
          type: "choice",
          options: [
            { value: "siteFooter", label: "Site Footer (siteFooter)" },
            { value: "header", label: "Site Header (header)" },
          ],
          defaultValue: "siteFooter",
          displayName: "Target Element (Dropdown)",
        },
    gapPx: { type: "number", defaultValue: 0, displayName: "Gap (px)" },
    mode: {
      type: "choice",
      options: [
        { value: "fixed-relative", label: "Track Fixed Target" },
        { value: "flow-flush", label: "Flush in Flow" },
      ],
      defaultValue: "fixed-relative",
      displayName: "Attachment Mode",
    },
    children: { type: "slot", displayName: "Content Slot" },
  },
});
// === ECMD_STICK_TO_END ===


registerEcmdComponent(EcmdBrushedMetalSurface, {
  name: "BrushedMetalSurface",
  displayName: "Brushed Metal Surface",
  importPath: "./src/components/EcmdBrushedMetalSurface",
  props: {
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class (for Metal Surfaces Group)",
      description: "Add one or more class names (e.g. vehicle-tray or metal-card) to target in Site Themes -> Metal Surfaces.",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
      description: "Declarative Stick-To rule (e.g. above:#siteFooter:0 or below:#header:0).",
    },
    "data-ecmd-stick-to": {
      type: "string",
      displayName: "data-ecmd-stick-to (Raw Attribute)",
      hidden: (ps: any) => Boolean(ps?.stickTo),
    },
    transparentSurface: {
      type: "boolean",
      defaultValue: false,
      displayName: "Transparent Surface",
      description: "Makes the metal surface fill, grain, rim, and shadow completely transparent.",
    },
    grainStyle: {
      type: "choice",
      options: ["linear", "radial"],
      defaultValue: "linear",
      displayName: "Grain Style",
    },
    mounting: {
      type: "choice",
      options: ["Raised / Extruded", "Flush with seam", "Flush seamless"],
      defaultValue: "Raised / Extruded",
      displayName: "Mounting Profile",
    },
    matchSides: {
      type: "boolean",
      defaultValue: false,
      displayName: "Match 3D Rim & Sides to Metal Finish",
    },
    finishPreset: {
      type: "choice",
      options: ["steel", "aluminum", "graphite"],
      defaultValue: "steel",
      displayName: "Finish Preset",
    },
    finishSettings: {
      type: "custom",
      control: EcmdMetalButtonFinishPopupControl as any,
      displayName: "Metal Finish, Mounting & Grain (Popup)",
    },
    depthShadowSettings: {
      type: "custom",
      control: EcmdMetalButtonDepthShadowPopupControl as any,
      displayName: "Corner, 3D Depth & Shadow (Popup)",
    },
    behaviorGlowSettings: {
      type: "custom",
      control: EcmdMetalButtonBehaviorGlowPopupControl as any,
      displayName: "Motion, Lock & Glow Lighting (Popup)",
    },
    labelSettings: {
      type: "custom",
      control: EcmdMetalButtonLabelPopupControl as any,
      displayName: "Typography & CNC Engraving (Popup)",
    },
    baseMetalTint: {
      type: "string",
      displayName: "Base Metal Tint",
    },
    highlightIntensity: {
      type: "number",
      defaultValue: 65,
      displayName: "Highlight Intensity (%)",
    },
    sheenAngle: {
      type: "number",
      defaultValue: 110,
      displayName: "Sheen Angle (deg)",
    },
    grainOpacity: {
      type: "number",
      defaultValue: 18,
      displayName: "Grain Opacity (%)",
    },
    bevelHighlight: {
      type: "number",
      defaultValue: 60,
      displayName: "Bevel Highlight (%)",
    },
    borderRadius: {
      type: "string",
      defaultValue: "12px",
      displayName: "Corner Radius (0px - 999px)",
    },
    padding: {
      type: "string",
      defaultValue: "24px",
      displayName: "Padding",
    },
    minHeight: {
      type: "string",
      displayName: "Min Height",
    },
    textColor: {
      type: "string",
      displayName: "Text Color Override",
    },
    autoContrastText: {
      type: "boolean",
      defaultValue: true,
      displayName: "Auto Contrast Text",
    },
    cascadeTextToChildren: {
      type: "boolean",
      defaultValue: true,
      displayName: "Cascade Text Attributes to Children",
    },
    fontFamily: {
      type: "string",
      displayName: "Cascade Font Family",
      placeholder: 'e.g. "DM Sans", sans-serif',
    },
    fontSize: {
      type: "string",
      displayName: "Cascade Font Size (px/rem)",
    },
    fontWeight: {
      type: "string",
      displayName: "Cascade Font Weight (400-800)",
    },
    lineHeight: {
      type: "string",
      displayName: "Cascade Line Height",
    },
    lockPositionWhenSelected: {
      type: "boolean",
      defaultValue: false,
      displayName: "Lock Position (Disable Hover Motion)",
    },
    allowOverflow: {
      type: "boolean",
      defaultValue: false,
      displayName: "Allow Child Dropdown Overflow",
    },
    children: {
      type: "slot",
      displayName: "Content",
    },
  } as any,
});


registerEcmdComponent(EcmdBrushedMetalButton, {
  name: "BrushedMetalButton",
  displayName: "Brushed Metal Button (Legacy Alias)",
  importPath: "./src/components/EcmdBrushedMetalButton",
  hideFromInsertMenu: true,
  props: {
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    width: {
      type: "string",
      defaultValue: "100%",
      displayName: "Width (px, %, or stretch)",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height (px or %)",
    },
    grainStyle: {
      type: "choice",
      options: ["radial", "linear"],
      defaultValue: "linear",
      displayName: "Grain Style",
    },
    labelSettings: {
      type: "custom",
      control: EcmdMetalButtonLabelPopupControl as any,
      displayName: "Label, Font & Text Shadows",
    },
    finishSettings: {
      type: "custom",
      control: EcmdMetalButtonFinishPopupControl as any,
      displayName: "Metal Finish, Sheen & Grain",
    },
    behaviorGlowSettings: {
      type: "custom",
      control: EcmdMetalButtonBehaviorGlowPopupControl as any,
      displayName: "Click Mode & Glow Lighting",
    },
    depthShadowSettings: {
      type: "custom",
      control: EcmdMetalButtonDepthShadowPopupControl as any,
      displayName: "Corner, 3D Depth & Shadow",
    },
  } as any,
});


// === ECMD_AUTOMOTIVE_PAINT_SURFACE_START ===
registerEcmdComponent(EcmdAutomotivePaintSurface, {
  name: "AutomotivePaintSurface",
  displayName: "Automotive Paint Surface (Clear-Coat & Chrome)",
  importPath: "./src/components/EcmdAutomotivePaintSurface",
  props: {
    preset: {
      type: "choice",
      options: [
        { value: "obsidian-black", label: "Obsidian Piano Black" },
        { value: "emerald-metallic", label: "Emerald Coast Metallic" },
        { value: "guards-red", label: "Concours Rosso Red" },
        { value: "miami-blue", label: "Riviera Miami Blue" },
        { value: "pearl-white", label: "Bianco Isis Pearl" },
        { value: "liquid-gunmetal", label: "Grigio Liquid Gunmetal" },
        { value: "midnight-sapphire", label: "Midnight Sapphire Metallic" },
        { value: "viola-parsifae", label: "Viola Pearl Candy" },
      ],
      defaultValue: "obsidian-black",
      displayName: "Showroom Paint Preset",
    },
    paintColor: {
      type: "color",
      displayName: "Custom Paint Basecoat Color",
    },
    bezelMode: {
      type: "choice",
      options: [
        { value: "chrome-bezel", label: "Tubular Mirror Chrome Border" },
        { value: "sculpted-cushion", label: "Sculpted Painted Cushion + Seam" },
        { value: "flush-panel", label: "Borderless Curved Car Panel" },
      ],
      defaultValue: "chrome-bezel",
      displayName: "Chrome / Bezel Architecture",
    },
    finishSettings: {
      type: "custom",
      control: EcmdAutoPaintFinishPopupControl as any,
      displayName: "Paint Color, Flake & Clear-Coat (Popup)",
    },
    bezelSettings: {
      type: "custom",
      control: EcmdAutoPaintBezelPopupControl as any,
      displayName: "Chrome Border & Sculpted Bezel (Popup)",
    },
    lightingSettings: {
      type: "custom",
      control: EcmdAutoPaintLightingPopupControl as any,
      displayName: "Studio Light Glare & Edge Bending (Popup)",
    },
    interactiveTiltGlare: {
      type: "boolean",
      defaultValue: true,
      displayName: "Interactive Cursor Glare Motion",
    },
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
    },
    transparentSurface: {
      type: "boolean",
      defaultValue: false,
      displayName: "Transparent Surface",
    },
    borderRadius: {
      type: "string",
      defaultValue: "28px",
      displayName: "Corner Radius (0px - 999px)",
    },
    padding: {
      type: "string",
      defaultValue: "28px",
      displayName: "Padding",
    },
    minHeight: {
      type: "string",
      defaultValue: "140px",
      displayName: "Min Height",
    },
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
    },
    textColor: {
      type: "color",
      displayName: "Text Color Override",
    },
    autoContrastText: {
      type: "boolean",
      defaultValue: true,
      displayName: "Auto Contrast Text",
    },
    allowOverflow: {
      type: "boolean",
      defaultValue: false,
      displayName: "Allow Child Dropdown Overflow",
    },
    children: {
      type: "slot",
      displayName: "Content",
    },
  } as any,
});
// === ECMD_AUTOMOTIVE_PAINT_SURFACE_END ===

registerEcmdComponent(EcmdMsbContainer, {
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
    state2: { type: "slot", displayName: "State 2", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state2") },
    state3: { type: "slot", displayName: "State 3", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state3") },
    state4: { type: "slot", displayName: "State 4", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state4") },
    state5: { type: "slot", displayName: "State 5", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state5") },
    state6: { type: "slot", displayName: "State 6", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state6") },
    state7: { type: "slot", displayName: "State 7", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state7") },
    state8: { type: "slot", displayName: "State 8", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state8") },
  },
});
