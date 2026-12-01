/**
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
