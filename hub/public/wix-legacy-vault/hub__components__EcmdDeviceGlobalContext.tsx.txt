import { EcmdStickToHelperModal } from "./EcmdStickToHelperModal";
import { syncDeclarativeStickToAttributes } from "../lib/ecmdStickTo";
import React, { useEffect, useState } from "react";
import { DataProvider } from "@plasmicapp/host";
import {
  detectEcmdDeviceProfile,
  applyDeviceAttributesToDom,
  type EcmdDeviceProfile,
} from "../utils/ecmdDeviceEnv";
import { DEFAULT_THEME_IMAGE_CLASS_TOKENS } from "../lib/ecmdThemeEngine";
import { useEcmdPackagesEngineDom } from "../lib/ecmdPackagesEngineDom";
import { captureCanvasBlueprints } from "../lib/ecmdCanvasBlueprintCapture";

const DEFAULT_SSR_DEVICE_PROFILE: EcmdDeviceProfile = {
  ecosystem: "other",
  os: "unknown",
  browser: "other",
  isAppleDevice: false,
  isAndroidDevice: false,
  isChromeBrowser: false,
  applePaySupported: false,
  googlePaySupported: false,
  preferredPayment: "card",
  systemPrefersDark: false,
};

function useGlobalDeclarativeStickTo() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const doc = document;
    syncDeclarativeStickToAttributes(doc);
    const onMomentaryClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const momEl = target?.closest<HTMLElement>('[data-ecmd-btn-mode="momentary"]');
      if (!momEl) return;
      window.requestAnimationFrame(() => {
        momEl.setAttribute("data-ecmd-selected", "false");
        momEl.setAttribute("aria-pressed", "false");
        const innerBtn = momEl.tagName === "BUTTON" ? momEl : momEl.querySelector<HTMLElement>("button");
        if (innerBtn) {
          innerBtn.setAttribute("data-ecmd-selected", "false");
          innerBtn.setAttribute("aria-pressed", "false");
          innerBtn.blur();
        }
        momEl.blur();
      });
    };
    doc.addEventListener("click", onMomentaryClick);
    let internal = false;
    const obs = new MutationObserver(() => {
      if (internal) return;
      internal = true;
      try {
        syncDeclarativeStickToAttributes(doc);
      } finally {
        internal = false;
      }
    });
    obs.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "data-ecmd-stick-to",
        "data-ecmd-stick-target",
        "data-ecmd-stick-side",
        "data-ecmd-stick-gap",
        "data-ecmd-stick-mode",
        "data-ecmd-stick-match-width",
      ],
    });
    return () => {
      obs.disconnect();
      doc.removeEventListener("click", onMomentaryClick);
    };
  }, []);
}

export function EcmdDeviceGlobalContext({
  children,
  previewEcosystem = "auto",
}: {
  children?: React.ReactNode;
  previewEcosystem?: "auto" | "apple" | "google";
}) {
  const [profile, setProfile] = useState<EcmdDeviceProfile>(DEFAULT_SSR_DEVICE_PROFILE);
  const pkgEngine = useEcmdPackagesEngineDom();
  useGlobalDeclarativeStickTo();

  useEffect(() => {
    const detected = detectEcmdDeviceProfile();
    const finalProfile =
      previewEcosystem === "apple"
        ? {
            ...detected,
            ecosystem: "apple" as const,
            isAppleDevice: true,
            applePaySupported: true,
            googlePaySupported: false,
            preferredPayment: "apple-pay" as const,
          }
        : previewEcosystem === "google"
          ? {
              ...detected,
              ecosystem: "google" as const,
              isAppleDevice: false,
              applePaySupported: false,
              googlePaySupported: true,
              preferredPayment: "google-pay" as const,
            }
          : detected;
    setProfile(finalProfile);
    if (typeof document !== "undefined") applyDeviceAttributesToDom(document, finalProfile);
  }, [previewEcosystem]);


  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as any).__ecmdCaptureBlueprint = captureCanvasBlueprints;
    // Auto-snapshot desktop frame (width >= 1100) after mount & whenever Auth modal opens
    const runSnap = () => {
      if (window.innerWidth >= 1100) {
        captureCanvasBlueprints(null).catch(() => {});
      }
    };
    const t = window.setTimeout(runSnap, 1800);
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "b") {
        captureCanvasBlueprints(document.activeElement).catch(() => {});
      }
    };
    const onClick = () => {
      if (window.innerWidth >= 1100) {
        window.setTimeout(runSnap, 350);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);

  const modal = pkgEngine.whatsIncludedModal;
  const activeMemKey = modal ? modal.level + "_" + modal.detailType : "";
  const activeAddOns = activeMemKey ? pkgEngine.addOnsMap[activeMemKey] || [] : [];

  return (
    <DataProvider name="ecmdDevice" data={profile}>
      <DataProvider name="ecmdImgClass" data={DEFAULT_THEME_IMAGE_CLASS_TOKENS}>
        <DataProvider
          name="ecmdPackagesState"
          data={{
            levels: pkgEngine.levels,
            packagesCount: pkgEngine.packagesCount,
            selectedVehicleSize: pkgEngine.selectedVehicleSize,
            subCategory: pkgEngine.subCategory,
            repPackageState: pkgEngine.repPackageState,
          }}
        >
          <DataProvider name="ecmdPackageLevels" data={pkgEngine.levels}>
            {children}
            <EcmdStickToHelperModal />
          </DataProvider>
          {modal && (
            <div
              role="dialog"
              aria-modal="true"
              onClick={pkgEngine.closeWhatsIncludedModal}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                backgroundColor: "rgba(2, 6, 23, 0.78)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: "min(620px, 100%)",
                  maxHeight: "84vh",
                  overflowY: "auto",
                  backgroundColor: "#0B161A",
                  color: "#F8FAFC",
                  border: "1px solid #14B8A6",
                  borderRadius: 14,
                  padding: 20,
                  boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 11, color: "#54E9EA", fontWeight: 700, letterSpacing: "0.08em" }}>
                      {"WHAT'S INCLUDED & ADD-ONS · " + modal.subCategory.toUpperCase()}
                    </div>
                    <h3 style={{ margin: "4px 0 0", fontSize: 19, fontWeight: 700 }}>
                      {modal.level + " (" + modal.detailType + ")"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={pkgEngine.closeWhatsIncludedModal}
                    style={{
                      background: "transparent",
                      border: "1px solid #334155",
                      borderRadius: 8,
                      color: "#CBD5E1",
                      padding: "4px 10px",
                      cursor: "pointer",
                      fontWeight: 700,
                    }}
                  >
                    X
                  </button>
                </div>
                <p style={{ marginTop: 10, fontSize: 13, lineHeight: 1.55, color: "#CBD5E1" }}>
                  {modal.pkg.description}
                </p>
                {pkgEngine.whatsIncluded.filter((w) => Number(w.price || 0) > 0).length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#54E9EA", marginBottom: 8 }}>
                      Optional Add-Ons (Updates Card Price Live)
                    </div>
                    <div style={{ display: "grid", gap: 6 }}>
                      {pkgEngine.whatsIncluded
                        .filter((w) => Number(w.price || 0) > 0)
                        .slice(0, 12)
                        .map((w, i) => {
                          const itemId = String(w.wix_id ?? w.id ?? i);
                          const itemPrice = Number(w.price || 0);
                          const itemTitle = String(w.title || "Add-On");
                          const checked = activeAddOns.some((x) => x.id === itemId);
                          return (
                            <label
                              key={itemId}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "8px 10px",
                                borderRadius: 8,
                                backgroundColor: checked ? "rgba(84,233,234,0.12)" : "#060D10",
                                border: checked ? "1px solid #54E9EA" : "1px solid #19343C",
                                cursor: "pointer",
                                fontSize: 13,
                              }}
                            >
                              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    pkgEngine.toggleAddOn(modal.level, modal.detailType, {
                                      id: itemId,
                                      title: itemTitle,
                                      price: itemPrice,
                                    })
                                  }
                                />
                                <span>{itemTitle}</span>
                              </span>
                              <strong style={{ color: "#54E9EA" }}>{"+$" + itemPrice.toFixed(2)}</strong>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DataProvider>
      </DataProvider>
    </DataProvider>
  );
}
