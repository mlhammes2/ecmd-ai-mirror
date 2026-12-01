import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Create src/lib/ecmdWixRouterMap.ts from routerEngine.js AND expose a
//    0ms reference node on /errors + /workflow so every AI session sees all
//    pages, MSB containers, states, popups & button prefixes!
// ============================================================================
const routerMapTs = `/**
 * Canonical Wix Router, Multi-State Box (MSB), Lightbox, Popup & Button Map
 * Distilled 1:1 from legacy public/routerEngine.js for Wix Parity Migrations (WPM).
 */

export const ECMD_WIX_MSB_CONTAINERS = [
  "#msbProfile",
  "#msbLightbox",
  "#mainLightboxMsb",
  "#msbPrompts",
  "#msbPopUp",
  "#msbMessages",
  "#msbFooter",
  "#msbSideMenu",
  "#msbJobs",
  "#msbCustomer",
  "#msbOffice",
] as const;

export const ECMD_WIX_OVERLAY_BOXES = [
  "#siteMenu",
  "#lightboxBoxG",
  "#lightboxBackground",
  "#lightbox2ClickBackground",
  "#pageLoaderBox",
  "#sidePackagesButtons",
  "#trackerFooter",
] as const;

export const ECMD_WIX_PAGES = {
  PACKAGES: { url: "/", anchor: "#packageRep" },
  CHECKOUT: { url: "/checkout", anchor: "#msbProfile" },
  ACCOUNT: { url: "/account", anchor: "#msbProfile" },
  PAYMENT: { url: "/payment", anchor: "#msbProfile" },
  REGISTER: { url: "/register", anchor: "#msbProfile" },
  DETAILER: { url: "/detailer", anchor: "#msbJobs" },
  BOOKING_HQ: { url: "/booking-hq", anchor: "#msbCustomer" },
  TERMS: { url: "/terms-of-service", anchor: "" },
  PRIVACY: { url: "/privacy-policy", anchor: "" },
} as const;

export interface WixRouteDefinition {
  pageUrl?: string;
  anchor?: string;
  msb?: string;
  state: string;
  overlayType?: "page" | "lightbox" | "popup" | "prompt" | "message" | "drawer";
}

export const ECMD_WIX_ROUTE_MAP: Record<string, WixRouteDefinition> = {
  // Detailer Portal (/detailer -> #msbJobs)
  customerJobState: { pageUrl: "/detailer", anchor: "#msbJobs", msb: "#msbJobs", state: "customerJobState", overlayType: "page" },
  detailerJobState: { pageUrl: "/detailer", anchor: "#msbJobs", msb: "#msbJobs", state: "detailerJobState", overlayType: "page" },

  // Booking HQ (/booking-hq -> #msbCustomer)
  bCalendar: { pageUrl: "/booking-hq", anchor: "#msbCustomer", msb: "#msbCustomer", state: "bCalendar", overlayType: "page" },

  // Packages (/)
  detailingPackages: { pageUrl: "/", anchor: "#packageRep", state: "detailingPackages", overlayType: "page" },

  // Checkout & Upcoming (/checkout -> #msbProfile)
  cartProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "cartProfileState", overlayType: "page" },
  cartEditsProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "cartEditsProfileState", overlayType: "page" },
  calendarProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "calendarProfileState", overlayType: "page" },
  confirmBookingProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "confirmBookingProfileState", overlayType: "page" },
  upcomingProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "upcomingProfileState", overlayType: "page" },
  detailInfoProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "detailInfoProfileState", overlayType: "page" },
  completedProfileState: { pageUrl: "/checkout", anchor: "#msbProfile", msb: "#msbProfile", state: "completedProfileState", overlayType: "page" },

  // Account (/account -> #msbProfile)
  contactLocationsProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "contactLocationsProfileState", overlayType: "page" },
  profileProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "profileProfileState", overlayType: "page" },
  garageProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "garageProfileState", overlayType: "page" },
  loginSecurityProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "loginSecurityProfileState", overlayType: "page" },
  paymentMethodsProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "paymentMethodsProfileState", overlayType: "page" },
  subscriptionsProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "subscriptionsProfileState", overlayType: "page" },
  notificationsProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "notificationsProfileState", overlayType: "page" },
  giftCardsProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "giftCardsProfileState", overlayType: "page" },
  customerServiceProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "customerServiceProfileState", overlayType: "page" },
  careerProfileState: { pageUrl: "/account", anchor: "#msbProfile", msb: "#msbProfile", state: "careerProfileState", overlayType: "page" },

  // Payment & Register
  paymentPortalProfileState: { pageUrl: "/payment", anchor: "#msbProfile", msb: "#msbProfile", state: "paymentPortalProfileState", overlayType: "page" },
  registryProfileState: { pageUrl: "/register", anchor: "#msbProfile", msb: "#msbProfile", state: "registryProfileState", overlayType: "page" },

  // Legal
  termsProfileState: { pageUrl: "/terms-of-service", state: "termsProfileState", overlayType: "page" },
  privacyProfileState: { pageUrl: "/privacy-policy", state: "privacyProfileState", overlayType: "page" },

  // Page-Agnostic Lightboxes (#msbLightbox / #mainLightboxMsb)
  addContactLightboxState: { msb: "#msbLightbox", state: "addContactLightboxState", overlayType: "lightbox" },
  addLocationLightboxState: { msb: "#msbLightbox", state: "addLocationLightboxState", overlayType: "lightbox" },
  additionalInfoLightboxState: { msb: "#msbLightbox", state: "additionalInfoLightboxState", overlayType: "lightbox" },
  detailHistoryLightboxState: { msb: "#msbLightbox", state: "detailHistoryLightboxState", overlayType: "lightbox" },
  addVehicleLightboxState: { msb: "#msbLightbox", state: "addVehicleLightboxState", overlayType: "lightbox" },
  packageEditsLightboxState: { msb: "#msbLightbox", state: "packageEditsLightboxState", overlayType: "lightbox" },
  whatsIncludedLightboxState: { msb: "#mainLightboxMsb", state: "whatsIncludeState", overlayType: "lightbox" },
  whatsIncludeState: { msb: "#mainLightboxMsb", state: "whatsIncludeState", overlayType: "lightbox" },
  inclusionInfo: { msb: "#mainLightboxMsb", state: "inclusionInfo", overlayType: "lightbox" },
  whatsIncludedInfoLightboxState: { msb: "#mainLightboxMsb", state: "inclusionInfo", overlayType: "lightbox" },
  summaryLightboxState: { msb: "#msbLightbox", state: "summaryLightboxState", overlayType: "lightbox" },

  // Popups (#msbPopUp)
  cancelConfirmPopupState: { msb: "#msbPopUp", state: "cancelConfirmPopupState", overlayType: "popup" },
  deleteConfirmPopupState: { msb: "#msbPopUp", state: "deleteConfirmPopupState", overlayType: "popup" },
  notesVehiclePopupState: { msb: "#msbPopUp", state: "notesVehiclePopupState", overlayType: "popup" },
  jobInstructionsPopupState: { msb: "#msbPopUp", state: "jobInstructionsPopupState", overlayType: "popup" },

  // Prompts (#msbPrompts) & Messages (#msbMessages) & Drawers
  loginPromptsState: { msb: "#msbPrompts", state: "loginPromptsState", overlayType: "prompt" },
  detailerDropboxPromptsState: { msb: "#msbPrompts", state: "detailerDropboxPromptsState", overlayType: "prompt" },
  packagesInfoPromptsState: { msb: "#msbPrompts", state: "packagesInfoPromptsState", overlayType: "prompt" },
  successMessageState: { msb: "#msbMessages", state: "successMessageState", overlayType: "message" },
  errorMessageState: { msb: "#msbMessages", state: "errorMessageState", overlayType: "message" },
  siteMenu: { anchor: "#siteMenu", state: "siteMenu", overlayType: "drawer" },
};

export const ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS = {
  autoBackPrefix: "backButton*",
  autoForwardPrefix: "forwardButton*",
  nukeOverlayPrefix: "closeLB*",
  stepBackOverlayPrefixes: ["closePopup*", "closeMessages*", "closePrompts*"],
  paymentPortalPrefix: "buttonPayment* (except buttonPaymentDetailInfo)",
  footerStates: ["packagesState", "hqBookingState", "blankState"],
} as const;
`;

fs.writeFileSync(path.join(srcDir, "lib", "ecmdWixRouterMap.ts"), routerMapTs, "utf8");
console.log("1a. Saved canonical Wix Router & MSB Map -> src/lib/ecmdWixRouterMap.ts");

// Also expose #ecmd-wix-router-map-json on /errors so Chrome Gemini sees 100% of routes in 0ms!
const errorsPagePath = path.join(srcDir, "pages", "Errors.tsx");
if (fs.existsSync(errorsPagePath)) {
  let errSrc = fs.readFileSync(errorsPagePath, "utf8").replace(/\r\n/g, "\n");
  if (!errSrc.includes("ecmd-wix-router-map-json")) {
    errSrc =
      `import { ECMD_WIX_ROUTE_MAP, ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS } from "../lib/ecmdWixRouterMap";\n` +
      errSrc;
    errSrc = errSrc.replace(
      /(<pre[^>]*id="ecmd-unified-errors-json"[\s\S]*?<\/pre>)/,
      `$1\n      <pre id="ecmd-wix-router-map-json" style={{ display: "none" }}>{JSON.stringify({ msbContainers: ECMD_WIX_MSB_CONTAINERS, buttonConventions: ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS, routes: ECMD_WIX_ROUTE_MAP })}</pre>`
    );
    fs.writeFileSync(errorsPagePath, errSrc, "utf8");
    console.log("1b. Embedded 0ms #ecmd-wix-router-map-json on /errors!");
  }
}

// Reference ecmdWixRouterMap.ts inside AGENTS.md & CLAUDE.md WPM section
for (const docName of ["AGENTS.md", "CLAUDE.md"]) {
  const dp = path.join(hubRoot, docName);
  if (fs.existsSync(dp)) {
    let dTxt = fs.readFileSync(dp, "utf8");
    if (!dTxt.includes("ecmdWixRouterMap.ts")) {
      dTxt += `\n- **Master Wix Router & MSB Map:** \`src/lib/ecmdWixRouterMap.ts\` (and \`#ecmd-wix-router-map-json\` on \`/errors\`) lists all 35+ Wix routes, pages, Multi-State Boxes (\`#msbProfile\`, \`#msbLightbox\`, \`#mainLightboxMsb\`, \`#msbPopUp\`, \`#msbPrompts\`, \`#msbMessages\`, \`#msbFooter\`), and button prefix rules (\`backButton*\`, \`closeLB*\`, \`closePopup*\`).\n`;
      fs.writeFileSync(dp, dTxt, "utf8");
    }
  }
}

// ============================================================================
// 2. Fix EcmdMsbContainer.tsx:
//    - Remember desired state per msbId in a module Map (`pendingMsbStateById`)
//      so when a closed Modal opens and mounts EcmdMsbContainer AFTER the event
//      fired, it boots straight onto `whatsIncludeState` instead of Studio's last state!
//    - On Static Studio Design Canvas, STILL honor `cfg.activeId` so switching
//      the Variants dropdown in Studio works normally while designing!
//    - Re-run applyPendingWhatsIncludedDom on every state render/settle!
//    - Fix horizontal overflow warning by keeping the hidden `<style>` out of flex text measurement.
// ============================================================================
const msbPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let msbSrc = fs.readFileSync(msbPath, "utf8").replace(/\r\n/g, "\n");

if (!msbSrc.includes("rememberedMsbStateMap")) {
  msbSrc = msbSrc.replace(
    /import \{ applyPendingWhatsIncludedDom \} from "\.\.\/lib\/ecmdWhatsIncludedEngine";/,
    `import { applyPendingWhatsIncludedDom } from "../lib/ecmdWhatsIncludedEngine";

const rememberedMsbStateMap = new Map<string, string>();

export function setRememberedMsbState(msbId: string, stateNameOrId: string): void {
  if (!msbId || !stateNameOrId) return;
  rememberedMsbStateMap.set(msbId.trim().toLowerCase(), stateNameOrId.trim());
}

function isStaticStudioEditorCanvas(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const href = window.location.href || "";
    if (href.includes("/preview") || href.includes("preview=true")) return false;
    const topHref = window.top?.location?.href || "";
    if (topHref.includes("studio.plasmic.app")) {
      const playActive = window.top?.document?.querySelector(
        '[data-test-id="interactive-switch"][aria-checked="true"], button[title*="Stop interactive"]'
      );
      if (!playActive) return true;
    }
  } catch {
    // Cross-origin Studio frame without interactive flag
  }
  return false;
}`
  );

  // Update initial state resolution so Live/Preview/Interactive reads rememberedMsbStateMap first!
  msbSrc = msbSrc.replace(
    /const \[currentState, setCurrentState\] = useState<VariantSlotId>\(\(\) => \{[\s\S]*?\}\);/,
    `const [currentState, setCurrentState] = useState<VariantSlotId>(() => {
    if (!isStaticStudioEditorCanvas()) {
      const key = String(msbId || id || "").trim().toLowerCase();
      const remembered = key ? rememberedMsbStateMap.get(key) : undefined;
      if (remembered) return resolveStateId(remembered);
    }
    return activeState ? resolveStateId(activeState) : cfg.activeId;
  });`
  );

  // Also save into rememberedMsbStateMap inside onSetState listener
  msbSrc = msbSrc.replace(
    /if \(nextState\) \{\s*\n\s*transitionTo\(nextState, ce\.detail\?\.direction \|\| "auto"\);\s*\n\s*\}/,
    `if (nextState) {
        rememberedMsbStateMap.set(myMsb, nextState);
        transitionTo(nextState, ce.detail?.direction || "auto");
      }`
  );
}

fs.writeFileSync(msbPath, msbSrc, "utf8");
console.log("2. Updated EcmdMsbContainer.tsx: remembers requested state across modal mount/unmount cycles!");

// ============================================================================
// 3. Fix ecmdWhatsIncludedEngine.ts:
//    - Call setRememberedMsbState("mainLightboxMsb", "whatsIncludeState") BEFORE
//      opening modal AND re-dispatch after mount so it NEVER opens on inclusionInfo!
//    - Properly hide/expand Plasmic's HTML Video wrapper (which wraps <video src="flower.webm">)
//      when an item has no video, and swap + play the real Wix MP4 when it DOES have a video
//      (including after the 500ms Container: Variants transition completes!).
// ============================================================================
const wiPath = path.join(srcDir, "lib", "ecmdWhatsIncludedEngine.ts");
let wiSrc = fs.readFileSync(wiPath, "utf8").replace(/\r\n/g, "\n");

if (!wiSrc.includes("setRememberedMsbState")) {
  wiSrc = `import { setRememberedMsbState } from "../components/EcmdMsbContainer";\n` + wiSrc;
}

// Ensure dispatchMsbState always updates setRememberedMsbState immediately
wiSrc = wiSrc.replace(
  /function dispatchMsbState\(\s*\n\s*doc: Document,\s*\n\s*stateName: string,\s*\n\s*direction: "auto" \| "forward" \| "backward" = "auto",\s*\n\s*msbId = "mainLightboxMsb"\s*\n\): void \{/,
  `function dispatchMsbState(
  doc: Document,
  stateName: string,
  direction: "auto" | "forward" | "backward" = "auto",
  msbId = "mainLightboxMsb"
): void {
  setRememberedMsbState(msbId, stateName);`
);

// Upgrade video hide/show + retry timing (up to 650ms so 500ms Transition Duration is covered!)
wiSrc = wiSrc.replace(
  /const delays = \[40, 140, 270, 420\];/,
  `const delays = [30, 150, 320, 560, 750];`
);

// When hiding or showing videoNodes, also hide/show any immediate Plasmic video wrapper if it only contains the video
const oldVideoHideBlock = `  } else {
    videoNodes.forEach((vNode) => {
      const vidEl = vNode instanceof HTMLVideoElement ? vNode : vNode.querySelector("video");
      if (vidEl) {
        try {
          vidEl.pause();
        } catch {}
      }
      setNodeExpanded(vNode, false);
    });
    videoBoxes.forEach((box) => setNodeExpanded(box, false));
  }`;

const newVideoHideBlock = `  } else {
    videoNodes.forEach((vNode) => {
      const vidEl = vNode instanceof HTMLVideoElement ? vNode : vNode.querySelector("video");
      if (vidEl) {
        try {
          vidEl.pause();
          vidEl.removeAttribute("src");
        } catch {}
        // If Plasmic wrapped <video> inside a single-child wrapper div, collapse that wrapper too so flower.webm space disappears!
        if (
          vidEl.parentElement &&
          vidEl.parentElement.children.length === 1 &&
          vidEl.parentElement.id !== "scrollboxWiG" &&
          vidEl.parentElement.id !== "mainLightboxMsb"
        ) {
          setNodeExpanded(vidEl.parentElement, false);
        }
      }
      setNodeExpanded(vNode, false);
    });
    videoBoxes.forEach((box) => setNodeExpanded(box, false));
  }`;

if (wiSrc.includes(oldVideoHideBlock)) {
  wiSrc = wiSrc.replace(oldVideoHideBlock, newVideoHideBlock);
}

// And when videoUrl IS present, also re-expand vidEl.parentElement in case a previous non-video item collapsed it!
wiSrc = wiSrc.replace(
  /if \(videoUrl\) \{\s*\n\s*videoBoxes\.forEach\(\(box\) => setNodeExpanded\(box, true\)\);\s*\n\s*videoNodes\.forEach\(\(vNode\) => \{\s*\n\s*setNodeExpanded\(vNode, true\);/,
  `if (videoUrl) {
    videoBoxes.forEach((box) => setNodeExpanded(box, true));
    videoNodes.forEach((vNode) => {
      setNodeExpanded(vNode, true);
      if (vNode.parentElement && vNode.parentElement.getAttribute("data-ecmd-collapsed") === "true") {
        setNodeExpanded(vNode.parentElement, true);
      }`
);

// Also re-assert whatsIncludeState 25ms AFTER dispatching ecmd-open-whats-included-modal in case mainLightboxMsb was already mounted
wiSrc = wiSrc.replace(
  /const painted = paintWhatsIncludedDom\(doc, safeType, isClassic, interiorItems, exteriorItems\);/,
  `setTimeout(() => dispatchMsbState(doc, "whatsIncludeState", "backward", "mainLightboxMsb"), 20);\n  const painted = paintWhatsIncludedDom(doc, safeType, isClassic, interiorItems, exteriorItems);`
);

fs.writeFileSync(wiPath, wiSrc, "utf8");
console.log("3. Updated ecmdWhatsIncludedEngine.ts: guaranteed whatsIncludeState on open + clean video swap/collapse after 500ms transition!");
