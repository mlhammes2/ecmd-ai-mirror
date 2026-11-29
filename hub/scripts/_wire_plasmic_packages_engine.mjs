import fs from "node:fs";
import path from "node:path";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Inspect & patch EcmdBrushedSteelButton.tsx so elementId stamps id onto the root/button
const steelPath = path.join(hub, "src", "components", "EcmdBrushedSteelButton.tsx");
let steelCode = fs.readFileSync(steelPath, "utf8");
if (!steelCode.includes("elementId?: string")) {
  steelCode = steelCode.replace(
    "export interface EcmdBrushedSteelButtonProps {",
    "export interface EcmdBrushedSteelButtonProps {\n  id?: string;\n  elementId?: string;"
  );
  steelCode = steelCode.replace(
    "export function EcmdBrushedSteelButton({",
    "export function EcmdBrushedSteelButton({\n  id,\n  elementId,"
  );
  steelCode = steelCode.replace(
    'className={`ecmd-steel-button-root button-mount ${className}`.trim()}',
    'id={elementId || id || undefined}\n      className={`ecmd-steel-button-root button-mount ${className}`.trim()}'
  );
  fs.writeFileSync(steelPath, steelCode, "utf8");
  console.log("Patched EcmdBrushedSteelButton.tsx with elementId/id forwarding.");
}

// 2. Fix EcmdVehicleDropdown mobile horizontal overflow (+300px on mobile-430)
const vehDropPath = path.join(hub, "src", "components", "EcmdVehicleDropdown.tsx");
if (fs.existsSync(vehDropPath)) {
  let vd = fs.readFileSync(vehDropPath, "utf8");
  if (!vd.includes('maxWidth: "100%"')) {
    vd = vd.replace(
      /position:\s*"relative",/,
      'position: "relative",\n        maxWidth: "100%",\n        boxSizing: "border-box",'
    );
    fs.writeFileSync(vehDropPath, vd, "utf8");
    console.log("Patched EcmdVehicleDropdown.tsx with maxWidth: 100% for mobile-430.");
  }
}

// 3. Create src/lib/ecmdPackagesEngineDom.ts (1:1 Wix public/packagesEngine.js parity for Plasmic DOM)
const engineCode = `import { useEffect, useState } from "react";
import { carbonQuery } from "../integrations/supabase/client";
import {
  ADDON_MEMORY_STORAGE_KEY,
  ADDON_MEMORY_TTL_MS,
  normalizeToPackageSubCategory,
  type EcmdServicePackageRow,
} from "./ecmdPackageMatcher";

export type WixVehicleSizeId = "Car" | "Truck" | "SmSuv" | "LgSuv";
export type WixDetailType = "Interior" | "Full" | "Exterior";

interface VehicleTypeDef {
  id: WixVehicleSizeId;
  subCategory: "Sedan" | "Truck" | "Sm. SUV" | "Lg. SUV";
  vehicleKey: string;
  boxId: string;
  triggerId: string;
  overlayId: string;
}

export interface WhatsIncludedRow {
  id?: number | string;
  wix_id?: string;
  title?: string;
  category?: string;
  detail_type?: string;
  detailType?: string;
  package_level?: string;
  packageLevel?: string;
  price?: number | string;
  is_add_on?: boolean;
  isAddOn?: boolean;
  classic_included?: boolean;
  premium_included?: boolean;
  luxury_included?: boolean;
  description?: string;
  sort_order?: number;
}

const VEHICLE_TYPES: VehicleTypeDef[] = [
  { id: "Car", subCategory: "Sedan", vehicleKey: "coupe", boxId: "vehicleButtonCar", triggerId: "vehicleButtonImageCar", overlayId: "sedanButton" },
  { id: "Truck", subCategory: "Truck", vehicleKey: "truck", boxId: "vehicleButtonTruck", triggerId: "vehicleButtonImageTruck", overlayId: "truckButton" },
  { id: "SmSuv", subCategory: "Sm. SUV", vehicleKey: "sm-suv", boxId: "vehicleButtonSmSuv", triggerId: "vehicleButtonImageSmSuv", overlayId: "smSUVButton" },
  { id: "LgSuv", subCategory: "Lg. SUV", vehicleKey: "lg-suv", boxId: "vehicleButtonLgSuv", triggerId: "vehicleButtonImageLgSuv", overlayId: "lgSUVButton" },
];

const DEFAULT_VEH_COLOR = "#000000";
const HOVER_VEH_COLOR = "#C2C2C2";
const SELECTED_VEH_COLOR = "#54E9EA";
const LOCKED_TYPE_ERROR_TEXT = "Clear your selected vehicle to browse other vehicle types.";
const ERROR_DURATION_MS = 3200;
const LEVEL_ORDER = ["Classic", "Premium", "Luxury"];

export function resolveWixMediaUrl(raw?: string | null): string {
  if (!raw) return "";
  const s = String(raw).trim().replace(/\\\\/g, "");
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("/") || s.startsWith("data:")) {
    return s;
  }
  if (s.toLowerCase().startsWith("wix:image://v1/")) {
    const rest = s.slice("wix:image://v1/".length).split("#")[0] || "";
    const mediaId = rest.split("/")[0] || "";
    if (mediaId) return \`https://static.wixstatic.com/media/\${mediaId}\`;
  }
  return "";
}

function getRowLevel(r: EcmdServicePackageRow): string {
  return String(r.package_level ?? r.packageLevel ?? "").trim();
}
function getRowDetailType(r: EcmdServicePackageRow): string {
  return String(r.detail_type ?? r.detailType ?? "").trim();
}
function getRowSubCategory(r: EcmdServicePackageRow): string {
  return String(r.sub_category ?? r.subCategory ?? "").trim();
}
function getRowServiceCategory(r: EcmdServicePackageRow): string {
  return String(r.service_category ?? r.serviceCategory ?? "Auto").trim() || "Auto";
}
function getRowSubTitle(r: EcmdServicePackageRow): string {
  return String(r.sub_title ?? r.subTitle ?? "").trim();
}
function getRowSalePrice(r: EcmdServicePackageRow): number {
  return Number(r.sale_price ?? r.salePrice ?? 0) || 0;
}
function getRowSaleTitle(r: EcmdServicePackageRow): string {
  return String(r.sale_title ?? r.saleTitle ?? "").trim();
}
function getRowMobileFee(r: EcmdServicePackageRow): number {
  return Number(r.mobile_fee ?? r.mobileFee ?? 0) || 0;
}
function getRowImage(r: EcmdServicePackageRow): string {
  return resolveWixMediaUrl(r.main_display_image ?? r.image ?? r.hero_image_url ?? "");
}
function getRowSort(r: EcmdServicePackageRow): number {
  const n = Number(r.sort_order ?? r.sort ?? 99);
  return Number.isFinite(n) ? n : 99;
}

function isStudioCanvas(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.location.hostname.includes("plasmic") ||
      window.location.pathname.includes("plasmic-host") ||
      window.parent !== window
    );
  } catch {
    return true;
  }
}

function loadAddOnsMemory(): Record<string, Array<{ id: string; title: string; price: number }>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ADDON_MEMORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      if (parsed.timestamp && Date.now() - Number(parsed.timestamp) > ADDON_MEMORY_TTL_MS) {
        window.localStorage.removeItem(ADDON_MEMORY_STORAGE_KEY);
        return {};
      }
      return parsed.map && typeof parsed.map === "object" ? parsed.map : {};
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function saveAddOnsMemory(map: Record<string, Array<{ id: string; title: string; price: number }>>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ADDON_MEMORY_STORAGE_KEY,
      JSON.stringify({ timestamp: Date.now(), map })
    );
  } catch {
    // ignore storage errors
  }
}

function queryCardNodes(cardEl: HTMLElement, idsAndSelectors: string[]): HTMLElement[] {
  const sel = idsAndSelectors
    .flatMap((token) =>
      token.startsWith("[") || token.startsWith(".")
        ? [token]
        : [\`[id="\${token}"]\`, \`.\${token}\`]
    )
    .join(", ");
  return Array.from(cardEl.querySelectorAll<HTMLElement>(sel));
}

function setLeafText(el: HTMLElement, text: string): void {
  if (el.children.length === 0) {
    if (el.textContent !== text) el.textContent = text;
    return;
  }
  // If Plasmic wrapped text in a single span/div leaf, update the deepest single leaf
  let cur: HTMLElement = el;
  while (cur.children.length === 1 && cur.firstElementChild instanceof HTMLElement) {
    cur = cur.firstElementChild;
  }
  if (cur.children.length === 0 && cur.textContent !== text) {
    cur.textContent = text;
  }
}

function syncSteelButtonVisual(
  el: HTMLElement,
  opts: { active?: boolean; fallbackLabel?: string }
): void {
  const steelRoot = el.classList.contains("ecmd-steel-button-root")
    ? el
    : el.closest<HTMLElement>(".ecmd-steel-button-root") || el;
  const innerBtn =
    steelRoot.querySelector<HTMLButtonElement>("button") ||
    (el instanceof HTMLButtonElement ? el : null);

  if (typeof opts.active === "boolean") {
    const val = opts.active ? "true" : "false";
    steelRoot.setAttribute("data-ecmd-selected", val);
    if (innerBtn) {
      innerBtn.setAttribute("data-ecmd-selected", val);
      innerBtn.setAttribute("aria-pressed", val);
      innerBtn.classList.toggle("active", opts.active);
      innerBtn.classList.toggle("is-pressed", opts.active);
    }
  }

  if (opts.fallbackLabel) {
    const labelTarget =
      steelRoot.querySelector<HTMLElement>(".button-text, .steel-button-label, span") || innerBtn;
    if (labelTarget && labelTarget.children.length === 0) {
      const cur = (labelTarget.textContent || "").trim();
      // Only overwrite if it's still the untouched default "Exterior" on a non-Exterior button
      if (cur === "Exterior" && opts.fallbackLabel !== "Exterior") {
        labelTarget.textContent = opts.fallbackLabel;
      }
    }
  }
}

function findRepeatedCardElements(doc: Document): HTMLElement[] {
  const explicitRepeater = doc.querySelector<HTMLElement>(
    '[id="packageRep"], [id="packagesRep"], [id="EcmdPackagesRepeater"], .packageRep, .ecmd-packages-repeater-root'
  );
  if (explicitRepeater) {
    const taggedCards = Array.from(
      explicitRepeater.querySelectorAll<HTMLElement>(".ecmd-package-card, [id='packageRepCard']")
    );
    if (taggedCards.length > 0) return taggedCards;

    // Auto-detect direct repeated children (e.g. 3 repeated card stacks inside #packageRep)
    const directChildren = Array.from(explicitRepeater.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== "STYLE" && c.tagName !== "SCRIPT"
    );
    if (directChildren.length >= 2) return directChildren;
    if (directChildren.length === 1) {
      const nested = Array.from(directChildren[0].children).filter(
        (c): c is HTMLElement => c instanceof HTMLElement
      );
      if (nested.length >= 2) return nested;
      return directChildren;
    }
  }

  return Array.from(doc.querySelectorAll<HTMLElement>(".ecmd-package-card"));
}

// Shared module cache so multiple artboards in Plasmic Studio don't re-query Supabase 3x
let cachedCatalogPromise: Promise<{
  packages: EcmdServicePackageRow[];
  whatsIncluded: WhatsIncludedRow[];
}> | null = null;

function fetchCatalogOnce() {
  if (!cachedCatalogPromise) {
    cachedCatalogPromise = Promise.all([
      carbonQuery<EcmdServicePackageRow>(
        "SELECT * FROM public.ecmd_service_packages WHERE enabled = true ORDER BY sort_order ASC, id ASC"
      ).catch(() => []),
      carbonQuery<WhatsIncludedRow>(
        "SELECT * FROM public.ecmd_whats_included ORDER BY id ASC"
      ).catch(() => []),
    ]).then(([packages, whatsIncluded]) => ({
      packages: Array.isArray(packages) ? packages : [],
      whatsIncluded: Array.isArray(whatsIncluded) ? whatsIncluded : [],
    }));
  }
  return cachedCatalogPromise;
}

export function useEcmdPackagesEngineDom() {
  const [packages, setPackages] = useState<EcmdServicePackageRow[]>([]);
  const [whatsIncluded, setWhatsIncluded] = useState<WhatsIncludedRow[]>([]);
  const [selectedVehicleSize, setSelectedVehicleSize] = useState<WixVehicleSizeId>("Car");
  const [lockedVehicleObj, setLockedVehicleObj] = useState<any | null>(null);
  const [repPackageState, setRepPackageState] = useState<Record<string, WixDetailType>>({
    Classic: "Full",
    Premium: "Full",
    Luxury: "Full",
  });
  const [addOnsMap, setAddOnsMap] = useState<
    Record<string, Array<{ id: string; title: string; price: number }>>
  >(() => loadAddOnsMemory());
  const [whatsIncludedModal, setWhatsIncludedModal] = useState<{
    pkg: EcmdServicePackageRow;
    level: string;
    detailType: WixDetailType;
    subCategory: string;
  } | null>(null);

  useEffect(() => {
    let alive = true;
    fetchCatalogOnce().then(({ packages: pkgs, whatsIncluded: wi }) => {
      if (!alive) return;
      if (pkgs.length > 0) setPackages(pkgs);
      if (wi.length > 0) setWhatsIncluded(wi);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Listen to EcmdVehicleDropdown custom events
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onVehicleChange = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail || {};
      if (detail.actionType === "NONE" || detail.cleared) {
        setLockedVehicleObj(null);
        return;
      }
      const rawType = detail.subCategory || detail.label || detail.vehicleKey || "";
      const normSub = normalizeToPackageSubCategory(rawType);
      const matched = VEHICLE_TYPES.find(
        (v) => v.subCategory.toLowerCase() === normSub.toLowerCase()
      );
      if (matched) setSelectedVehicleSize(matched.id);
      if (detail.vehicleObj) setLockedVehicleObj(detail.vehicleObj);
    };
    window.addEventListener("ecmd-vehicle-change", onVehicleChange);
    return () => window.removeEventListener("ecmd-vehicle-change", onVehicleChange);
  }, []);

  // Main DOM hydration + event delegation for #packageRep & #vehicleButton* (runs in Studio + Live)
  useEffect(() => {
    if (typeof document === "undefined" || packages.length === 0) return;
    const doc = document;
    let errorTimer: number | null = null;

    const activeVeh =
      VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) || VEHICLE_TYPES[0];
    const autoPkgs = packages.filter(
      (p) => getRowServiceCategory(p).toLowerCase() === "auto"
    );
    const availableLevels = LEVEL_ORDER.filter((lvl) =>
      autoPkgs.some((p) => getRowLevel(p).toLowerCase() === lvl.toLowerCase())
    );
    const levels =
      availableLevels.length > 0
        ? availableLevels
        : Array.from(new Set(autoPkgs.map(getRowLevel).filter(Boolean)));

    const paintVehicleButtons = (hoveredId: WixVehicleSizeId | null = null) => {
      VEHICLE_TYPES.forEach((v) => {
        const bars = doc.querySelectorAll<HTMLElement>(\`[id="\${v.boxId}"], .\${v.boxId}\`);
        const isSelected = selectedVehicleSize === v.id;
        const isHovered = hoveredId === v.id && !isSelected && !lockedVehicleObj;
        const bg = isSelected
          ? SELECTED_VEH_COLOR
          : isHovered
            ? HOVER_VEH_COLOR
            : DEFAULT_VEH_COLOR;
        bars.forEach((bar) => {
          bar.style.backgroundColor = bg;
          bar.style.transition = "background-color 150ms ease";
          bar.setAttribute("data-ecmd-selected", isSelected ? "true" : "false");
        });
        const triggers = doc.querySelectorAll<HTMLElement>(
          \`[id="\${v.triggerId}"], .\${v.triggerId}, [id="\${v.overlayId}"], .\${v.overlayId}\`
        );
        triggers.forEach((t) => {
          t.style.cursor = "pointer";
          t.setAttribute("data-ecmd-selected", isSelected ? "true" : "false");
        });
      });
    };

    const triggerLockedFeedback = () => {
      const errNodes = doc.querySelectorAll<HTMLElement>(
        '[id="vehicleTypeError"], .vehicleTypeError'
      );
      errNodes.forEach((n) => {
        setLeafText(n, LOCKED_TYPE_ERROR_TEXT);
        n.style.display = "";
        n.style.opacity = "1";
      });
      const dropBtns = doc.querySelectorAll<HTMLElement>(
        '[id="vehicleSelectDropButton"], .vehicleSelectDropButton'
      );
      dropBtns.forEach((btn) => {
        btn.animate?.(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.06)" },
            { transform: "scale(1)" },
          ],
          { duration: 520, iterations: 4, easing: "ease-in-out" }
        );
      });
      if (errorTimer) window.clearTimeout(errorTimer);
      errorTimer = window.setTimeout(() => {
        errNodes.forEach((n) => {
          n.style.display = "none";
        });
      }, ERROR_DURATION_MS);
    };

    const paintAllCards = () => {
      const cardEls = findRepeatedCardElements(doc);
      cardEls.forEach((cardEl, idx) => {
        const level = levels[idx];
        if (!level) return;
        const activeType: WixDetailType = repPackageState[level] || "Full";
        const matchedPkg =
          autoPkgs.find(
            (p) =>
              getRowLevel(p).toLowerCase() === level.toLowerCase() &&
              getRowDetailType(p).toLowerCase() === activeType.toLowerCase() &&
              getRowSubCategory(p).toLowerCase() === activeVeh.subCategory.toLowerCase()
          ) ||
          autoPkgs.find(
            (p) =>
              getRowLevel(p).toLowerCase() === level.toLowerCase() &&
              getRowDetailType(p).toLowerCase() === activeType.toLowerCase()
          );
        if (!matchedPkg) return;

        cardEl.setAttribute("data-ecmd-package-level", level);
        cardEl.setAttribute("data-ecmd-detail-type", activeType);
        cardEl.setAttribute("data-ecmd-sub-category", activeVeh.subCategory);

        const memKey = \`\${level}_\${activeType}\`;
        const savedAddOns = addOnsMap[memKey] || [];
        const addOnsTotal = savedAddOns.reduce((s, a) => s + (Number(a.price) || 0), 0);

        const subTitle = getRowSubTitle(matchedPkg);
        const displayTitle = \`\${level}\${subTitle ? \` - \${subTitle}\` : ""}\`;
        queryCardNodes(cardEl, ["packageRepTitle", "packageTitle", '[data-ecmd-pkg="title"]']).forEach(
          (el) => setLeafText(el, displayTitle)
        );

        const desc = String(matchedPkg.description ?? matchedPkg.desc ?? "").trim();
        queryCardNodes(cardEl, [
          "packageRepDescrition",
          "packageRepDescription",
          "packageDescription",
          '[data-ecmd-pkg="description"]',
        ]).forEach((el) => setLeafText(el, desc));

        queryCardNodes(cardEl, [
          "packageRepVehicle",
          "packageVehicle",
          '[data-ecmd-pkg="vehicle-label"]',
        ]).forEach((el) => setLeafText(el, getRowSubCategory(matchedPkg) || activeVeh.subCategory));

        const dur = matchedPkg.duration ?? "--";
        queryCardNodes(cardEl, [
          "packageRepDuration",
          "packageDuration",
          '[data-ecmd-pkg="duration"]',
        ]).forEach((el) => setLeafText(el, \`\${dur} Hrs\`));

        const basePrice = Number(matchedPkg.price ?? 0) || 0;
        const salePrice = getRowSalePrice(matchedPkg);
        const hasSale = salePrice > 0 && salePrice < basePrice;

        queryCardNodes(cardEl, [
          "packageRepPrice",
          "packagePrice",
          '[data-ecmd-pkg="price"]',
          '[data-ecmd-pkg="regular-price"]',
        ]).forEach((el) => setLeafText(el, \`$\${(basePrice + addOnsTotal).toFixed(2)}\`));

        queryCardNodes(cardEl, ["packageRepSale", "packageRepSaleLine"]).forEach((el) => {
          el.style.display = hasSale ? "" : "none";
        });

        queryCardNodes(cardEl, [
          "packageRepSalePrice",
          "packageSalePrice",
          '[data-ecmd-pkg="sale-price"]',
        ]).forEach((el) => {
          if (hasSale) {
            el.style.display = "";
            setLeafText(el, \`$\${(salePrice + addOnsTotal).toFixed(2)}\`);
          } else {
            el.style.display = "none";
          }
        });

        queryCardNodes(cardEl, [
          "packageRepAddons",
          "packageAddons",
          '[data-ecmd-pkg="addons"]',
        ]).forEach((el) => {
          if (savedAddOns.length > 0) {
            el.style.display = "";
            setLeafText(el, \`Add-Ons (\${savedAddOns.length})\`);
          } else if (isStudioCanvas()) {
            el.style.display = "";
            setLeafText(el, "Add-Ons (0)");
          } else {
            el.style.display = "none";
          }
        });

        const imgUrl = getRowImage(matchedPkg);
        if (imgUrl) {
          queryCardNodes(cardEl, [
            "packageRepImage",
            "packageImage",
            '[data-ecmd-pkg="hero-image"]',
          ]).forEach((node) => {
            const img =
              node instanceof HTMLImageElement ? node : node.querySelector("img");
            if (img && img.src !== imgUrl) {
              img.removeAttribute("srcset");
              img.src = imgUrl;
            }
          });
        }

        // Sync the 5 Brushed Steel Buttons inside the card
        queryCardNodes(cardEl, ["packageRepInteriorButton", "scopeInteriorBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { active: activeType === "Interior", fallbackLabel: "Interior" })
        );
        queryCardNodes(cardEl, ["packageRepFullButton", "scopeFullBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { active: activeType === "Full", fallbackLabel: "Full" })
        );
        queryCardNodes(cardEl, ["packageRepExteriorButton", "scopeExteriorBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { active: activeType === "Exterior", fallbackLabel: "Exterior" })
        );
        queryCardNodes(cardEl, ["packageRepWhatsIncluded", "whatsIncludedBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { fallbackLabel: "What's Included" })
        );
        queryCardNodes(cardEl, ["packageRepCartButton", "addToCartBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { fallbackLabel: "Add to Cart" })
        );
      });
    };

    paintVehicleButtons(null);
    paintAllCards();

    const setAllLevelsTab = (nextType: WixDetailType) => {
      setRepPackageState((prev) => {
        const next = { ...prev };
        levels.forEach((lvl) => {
          next[lvl] = nextType;
        });
        return next;
      });
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Check Vehicle 2-row correlated selectors
      for (const v of VEHICLE_TYPES) {
        const hitVeh = target.closest(
          \`[id="\${v.boxId}"], .\${v.boxId}, [id="\${v.triggerId}"], .\${v.triggerId}, [id="\${v.overlayId}"], .\${v.overlayId}\`
        );
        if (hitVeh) {
          if (lockedVehicleObj) {
            if (selectedVehicleSize !== v.id) triggerLockedFeedback();
            return;
          }
          setSelectedVehicleSize(v.id);
          try {
            window.localStorage.setItem("ecmd_selected_vehicle", v.vehicleKey);
          } catch {
            // ignore
          }
          window.dispatchEvent(
            new CustomEvent("ecmd-vehicle-change", {
              detail: { vehicleKey: v.vehicleKey, label: v.subCategory, subCategory: v.subCategory },
            })
          );
          return;
        }
      }

      // 2. Check Card Scope & CTA buttons
      const cardEl = target.closest<HTMLElement>("[data-ecmd-package-level]");
      if (!cardEl) return;
      const level = cardEl.getAttribute("data-ecmd-package-level") || "Classic";
      const activeType = (cardEl.getAttribute("data-ecmd-detail-type") || "Full") as WixDetailType;

      if (target.closest('[id="packageRepInteriorButton"], .packageRepInteriorButton, [id="scopeInteriorBtn"]')) {
        setAllLevelsTab("Interior");
        return;
      }
      if (target.closest('[id="packageRepFullButton"], .packageRepFullButton, [id="scopeFullBtn"]')) {
        setAllLevelsTab("Full");
        return;
      }
      if (target.closest('[id="packageRepExteriorButton"], .packageRepExteriorButton, [id="scopeExteriorBtn"]')) {
        setAllLevelsTab("Exterior");
        return;
      }

      const matchedPkg = autoPkgs.find(
        (p) =>
          getRowLevel(p).toLowerCase() === level.toLowerCase() &&
          getRowDetailType(p).toLowerCase() === activeType.toLowerCase() &&
          getRowSubCategory(p).toLowerCase() === activeVeh.subCategory.toLowerCase()
      );
      if (!matchedPkg) return;

      if (target.closest('[id="packageRepWhatsIncluded"], .packageRepWhatsIncluded, [id="whatsIncludedBtn"]')) {
        setWhatsIncludedModal({
          pkg: matchedPkg,
          level,
          detailType: activeType,
          subCategory: activeVeh.subCategory,
        });
        return;
      }

      if (target.closest('[id="packageRepCartButton"], .packageRepCartButton, [id="addToCartBtn"]')) {
        const memKey = \`\${level}_\${activeType}\`;
        const savedAddOns = addOnsMap[memKey] || [];
        const basePrice = Number(matchedPkg.price ?? 0) || 0;
        const salePrice = getRowSalePrice(matchedPkg);
        const envelope = {
          level,
          type: activeType,
          title: activeType === "Full" ? \`Full \${level} Detail\` : \`\${level} \${activeType} Detail\`,
          vehicleSize: activeVeh.subCategory,
          selectedVehicleId: lockedVehicleObj?._id ?? null,
          basePrice,
          salePrice,
          saleTitle: getRowSaleTitle(matchedPkg),
          mobileFee: getRowMobileFee(matchedPkg),
          addOns: savedAddOns,
          image: getRowImage(matchedPkg),
          duration: String(matchedPkg.duration ?? 0),
        };
        try {
          window.localStorage.setItem("ecmd_draft_envelope", JSON.stringify(envelope));
        } catch {
          // ignore
        }
        window.dispatchEvent(new CustomEvent("ecmd-add-to-cart", { detail: envelope }));
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      for (const v of VEHICLE_TYPES) {
        if (
          target.closest(
            \`[id="\${v.boxId}"], .\${v.boxId}, [id="\${v.triggerId}"], .\${v.triggerId}, [id="\${v.overlayId}"], .\${v.overlayId}\`
          )
        ) {
          paintVehicleButtons(v.id);
          return;
        }
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      for (const v of VEHICLE_TYPES) {
        if (
          target.closest(
            \`[id="\${v.boxId}"], .\${v.boxId}, [id="\${v.triggerId}"], .\${v.triggerId}, [id="\${v.overlayId}"], .\${v.overlayId}\`
          )
        ) {
          paintVehicleButtons(null);
          return;
        }
      }
    };

    let internalMutating = false;
    const observer = new MutationObserver(() => {
      if (internalMutating) return;
      internalMutating = true;
      try {
        paintVehicleButtons(null);
        paintAllCards();
      } finally {
        internalMutating = false;
      }
    });

    observer.observe(doc.body, { childList: true, subtree: true });
    doc.addEventListener("click", onClick);
    doc.addEventListener("pointerover", onPointerOver);
    doc.addEventListener("pointerout", onPointerOut);

    return () => {
      if (errorTimer) window.clearTimeout(errorTimer);
      observer.disconnect();
      doc.removeEventListener("click", onClick);
      doc.removeEventListener("pointerover", onPointerOver);
      doc.removeEventListener("pointerout", onPointerOut);
    };
  }, [packages, selectedVehicleSize, repPackageState, addOnsMap, lockedVehicleObj]);

  const toggleAddOn = (
    level: string,
    detailType: WixDetailType,
    item: { id: string; title: string; price: number }
  ) => {
    const key = \`\${level}_\${detailType}\`;
    setAddOnsMap((prev) => {
      const cur = prev[key] || [];
      const exists = cur.some((x) => x.id === item.id);
      const nextList = exists ? cur.filter((x) => x.id !== item.id) : [...cur, item];
      const nextMap = { ...prev, [key]: nextList };
      saveAddOnsMemory(nextMap);
      return nextMap;
    });
  };

  return {
    packagesCount: packages.length,
    whatsIncludedCount: whatsIncluded.length,
    selectedVehicleSize,
    subCategory:
      (VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) || VEHICLE_TYPES[0]).subCategory,
    repPackageState,
    whatsIncluded,
    whatsIncludedModal,
    closeWhatsIncludedModal: () => setWhatsIncludedModal(null),
    addOnsMap,
    toggleAddOn,
  };
}
`;

fs.writeFileSync(path.join(hub, "src", "lib", "ecmdPackagesEngineDom.ts"), engineCode, "utf8");
console.log("Created src/lib/ecmdPackagesEngineDom.ts");

// 4. Mount useEcmdPackagesEngineDom + What's Included / Add-Ons Modal inside EcmdDeviceGlobalContext.tsx
const ctxCode = `import React, { useEffect, useState } from "react";
import { DataProvider } from "@plasmicapp/host";
import {
  detectEcmdDeviceProfile,
  applyDeviceAttributesToDom,
  type EcmdDeviceProfile,
} from "../utils/ecmdDeviceEnv";
import { DEFAULT_THEME_IMAGE_CLASS_TOKENS } from "../lib/ecmdThemeEngine";
import { useEcmdPackagesEngineDom } from "../lib/ecmdPackagesEngineDom";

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

export function EcmdDeviceGlobalContext({
  children,
  previewEcosystem = "auto",
}: {
  children?: React.ReactNode;
  previewEcosystem?: "auto" | "apple" | "google";
}) {
  const [profile, setProfile] = useState<EcmdDeviceProfile>(DEFAULT_SSR_DEVICE_PROFILE);
  const pkgEngine = useEcmdPackagesEngineDom();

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

  const modal = pkgEngine.whatsIncludedModal;
  const activeMemKey = modal ? \`\${modal.level}_\${modal.detailType}\` : "";
  const activeAddOns = activeMemKey ? pkgEngine.addOnsMap[activeMemKey] || [] : [];

  return (
    <DataProvider name="ecmdDevice" data={profile}>
      <DataProvider name="ecmdImgClass" data={DEFAULT_THEME_IMAGE_CLASS_TOKENS}>
        <DataProvider
          name="ecmdPackagesState"
          data={{
            packagesCount: pkgEngine.packagesCount,
            selectedVehicleSize: pkgEngine.selectedVehicleSize,
            subCategory: pkgEngine.subCategory,
            repPackageState: pkgEngine.repPackageState,
          }}
        >
          {children}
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
                      WHAT&apos;S INCLUDED &amp; ADD-ONS · {modal.subCategory.toUpperCase()}
                    </div>
                    <h3 style={{ margin: "4px 0 0", fontSize: 19, fontWeight: 700 }}>
                      {modal.level} ({modal.detailType})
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
                    ✕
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
                              <strong style={{ color: "#54E9EA" }}>+${itemPrice.toFixed(2)}</strong>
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
`;

fs.writeFileSync(path.join(hub, "src", "components", "EcmdDeviceGlobalContext.tsx"), ctxCode, "utf8");
console.log("Updated EcmdDeviceGlobalContext.tsx with live packagesEngine DOM hydrator.");

// 5. Register EcmdPackagesRepeater in src/plasmic-init.ts as well
const initPath = path.join(hub, "src", "plasmic-init.ts");
let initCode = fs.readFileSync(initPath, "utf8");
if (!initCode.includes("EcmdPackagesRepeater")) {
  initCode += `\n// === ECMD_PACKAGES_REPEATER_START ===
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
// === ECMD_PACKAGES_REPEATER_END ===\n`;
  fs.writeFileSync(initPath, initCode, "utf8");
  console.log("Registered EcmdPackagesRepeater in src/plasmic-init.ts");
}
