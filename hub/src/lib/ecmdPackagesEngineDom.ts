import { openWhatsIncludedModal } from "./ecmdWhatsIncludedEngine";
import { useEffect, useState } from "react";
import { carbonQuery } from "../integrations/supabase/client";
import {
  ADDON_MEMORY_STORAGE_KEY,
  ADDON_MEMORY_TTL_MS,
  extractOrderedPackageLevels,
  normalizeToPackageSubCategory,
  type EcmdServicePackageRow,
} from "./ecmdPackageMatcher";
import {
  fetchLocalServicePackagesCsv,
  mergeSupabaseAndCsvPackages,
  subscribeToEcmdCmsUpdates,
} from "./ecmdServicePackagesCsvLoader";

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

const FALLBACK_VEHICLE: VehicleTypeDef = {
  id: "Car",
  subCategory: "Sedan",
  vehicleKey: "coupe",
  boxId: "vehicleButtonCar",
  triggerId: "vehicleButtonImageCar",
  overlayId: "sedanButton",
};

const VEHICLE_TYPES: VehicleTypeDef[] = [
  FALLBACK_VEHICLE,
  { id: "Truck", subCategory: "Truck", vehicleKey: "truck", boxId: "vehicleButtonTruck", triggerId: "vehicleButtonImageTruck", overlayId: "truckButton" },
  { id: "SmSuv", subCategory: "Sm. SUV", vehicleKey: "sm-suv", boxId: "vehicleButtonSmSuv", triggerId: "vehicleButtonImageSmSuv", overlayId: "smSUVButton" },
  { id: "LgSuv", subCategory: "Lg. SUV", vehicleKey: "lg-suv", boxId: "vehicleButtonLgSuv", triggerId: "vehicleButtonImageLgSuv", overlayId: "lgSUVButton" },
];

const DEFAULT_VEH_COLOR = "#000000";
const HOVER_VEH_COLOR = "#C2C2C2";
const SELECTED_VEH_COLOR = "#54E9EA";
const LOCKED_TYPE_ERROR_TEXT = "Clear your selected vehicle to browse other vehicle types.";
const ERROR_DURATION_MS = 3200;
const DEFAULT_LEVEL_PRIORITY = "Classic,Premium,Luxury";

export function resolveWixMediaUrl(raw?: string | null): string {
  if (!raw) return "";
  const s = String(raw).trim().replace(/\\/g, "");
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("/") || s.startsWith("data:")) {
    return s;
  }
  if (s.toLowerCase().startsWith("wix:image://v1/")) {
    const rest = s.slice("wix:image://v1/".length).split("#")[0] || "";
    const mediaId = rest.split("/")[0] || "";
    if (mediaId) return "https://static.wixstatic.com/media/" + mediaId;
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

function isStudioCanvas(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const href = window.location.href || "";
    if (href.includes("/preview") || href.includes("preview=true")) return false;
    return (
      window.location.hostname.includes("plasmic") ||
      window.location.pathname.includes("plasmic-host") ||
      window.parent !== window
    );
  } catch {
    return false;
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
    // ignore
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
    // ignore
  }
}

function queryCardNodes(cardEl: HTMLElement, idsAndSelectors: string[]): HTMLElement[] {
  const sel = idsAndSelectors
    .flatMap((token) =>
      token.startsWith("[") || token.startsWith(".")
        ? [token]
        : [`[id="${token}"]`, `.${token}`]
    )
    .join(", ");
  return Array.from(cardEl.querySelectorAll<HTMLElement>(sel));
}

function setLeafText(el: HTMLElement, text: string): void {
  if (el.children.length === 0) {
    if (el.textContent !== text) el.textContent = text;
    return;
  }
  let cur: HTMLElement = el;
  while (cur.children.length === 1 && cur.firstElementChild instanceof HTMLElement) {
    cur = cur.firstElementChild;
  }
  if (cur.children.length === 0 && cur.textContent !== text) {
    cur.textContent = text;
  }
}

function hydrateHeroImageNode(node: HTMLElement, imgUrl: string, altText: string): void {
  if (!imgUrl) return;
  // Plasmic Preview wraps images in <picture class="__wab_picture"><source srcset=.../><img .../></picture>
  // Sibling <source> elements ALWAYS override img.src in browsers unless removed!
  const pictures = node.tagName === "PICTURE"
    ? [node]
    : Array.from(node.querySelectorAll("picture"));
  const parentPic = node.closest("picture");
  if (parentPic && !pictures.includes(parentPic)) pictures.push(parentPic);
  pictures.forEach((pic) => {
    pic.querySelectorAll("source").forEach((srcNode) => srcNode.remove());
  });

  const applyToImg = (img: HTMLImageElement) => {
    img.referrerPolicy = "no-referrer";
    img.loading = "eager";
    img.decoding = "async";
    if (img.hasAttribute("srcset")) img.removeAttribute("srcset");
    if (img.hasAttribute("sizes")) img.removeAttribute("sizes");
    if (img.getAttribute("src") !== imgUrl) {
      img.setAttribute("src", imgUrl);
      img.src = imgUrl;
    }
    if (altText && !img.alt) img.alt = altText;
    img.style.opacity = "1";
    img.style.visibility = "visible";
    if (!img.style.objectFit) img.style.objectFit = "cover";
  };

  if (node instanceof HTMLImageElement) {
    applyToImg(node);
    return;
  }

  // Ensure wrapper container is visible in Preview mode
  if (node.style.display === "none") node.style.display = "";
  node.style.visibility = "visible";
  node.style.opacity = "1";

  const innerImgs = Array.from(node.querySelectorAll("img"));
  if (innerImgs.length > 0) {
    innerImgs.forEach(applyToImg);
  } else {
    // Fallback if Plasmic rendered a pure div placeholder with no <img> child in Preview
    node.style.backgroundImage = `url("${imgUrl}")`;
    node.style.backgroundSize = "cover";
    node.style.backgroundPosition = "center";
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
      steelRoot.querySelector<HTMLElement>(".steel-face, .button-text, .steel-button-label, span") ||
      innerBtn;
    if (labelTarget && labelTarget.children.length === 0) {
      const cur = (labelTarget.textContent || "").trim();
      if (cur === "Exterior" && opts.fallbackLabel !== "Exterior") {
        labelTarget.textContent = opts.fallbackLabel;
      }
    }
  }
}

function findRepeatedCardGroups(doc: Document, desiredCount?: number): HTMLElement[][] {
  // Exclude any outer wrapper [id="packageRep"] that itself contains inner [id="packageRep"] cards!
  const allPkgRepNodes = Array.from(doc.querySelectorAll<HTMLElement>('[id="packageRep"]')).filter(
    (el) => !el.classList.contains("ecmd-packages-repeater-root") && !el.querySelector('[id="packageRep"]')
  );
  if (allPkgRepNodes.length >= 1) {
    const byParent = new Map<HTMLElement, HTMLElement[]>();
    for (const card of allPkgRepNodes) {
      const parent = card.parentElement;
      if (!parent) continue;
      const list = byParent.get(parent) || [];
      list.push(card);
      byParent.set(parent, list);
    }
    const groups: HTMLElement[][] = [];
    for (const [parent, cardsInGroup] of byParent.entries()) {
      if (typeof desiredCount === "number" && desiredCount > 0) {
        const existingClones = cardsInGroup.filter((el) => el.getAttribute("data-ecmd-dynamic-clone") === "true");
        const nativeCards = cardsInGroup.filter((el) => el.getAttribute("data-ecmd-dynamic-clone") !== "true");
        const neededClones = Math.max(0, desiredCount - nativeCards.length);
        while (existingClones.length > neededClones) {
          existingClones.pop()?.remove();
        }
        const templateCard = nativeCards[nativeCards.length - 1] || nativeCards[0];
        if (templateCard) {
          while (existingClones.length < neededClones) {
            const clone = templateCard.cloneNode(true) as HTMLElement;
            clone.setAttribute("data-ecmd-dynamic-clone", "true");
            const afterNode = existingClones[existingClones.length - 1] || templateCard;
            afterNode.insertAdjacentElement("afterend", clone);
            existingClones.push(clone);
          }
        }
        const combined = [...nativeCards, ...existingClones];
        combined.forEach((c, idx) => {
          if (idx >= desiredCount) c.style.display = "none";
          else if (c.style.display === "none") c.style.display = "";
        });
        groups.push(combined.slice(0, desiredCount));
      } else {
        void parent;
        groups.push(cardsInGroup);
      }
    }
    if (groups.length > 0) return groups;
  }
  const fallbackCards = Array.from(doc.querySelectorAll<HTMLElement>(".ecmd-package-card"));
  return fallbackCards.length > 0 ? [fallbackCards] : [];
}

let cachedCatalogPromise: Promise<{
  packages: EcmdServicePackageRow[];
  whatsIncluded: WhatsIncludedRow[];
}> | null = null;

function fetchCatalogOnce(forceRefresh = false) {
  if (forceRefresh) cachedCatalogPromise = null;
  if (!cachedCatalogPromise) {
    cachedCatalogPromise = Promise.all([
      carbonQuery<EcmdServicePackageRow>(
        "SELECT * FROM public.ecmd_service_packages WHERE enabled = true ORDER BY sort_order ASC, id ASC"
      ).catch(() => []),
      fetchLocalServicePackagesCsv(),
      carbonQuery<WhatsIncludedRow>(
        "SELECT * FROM public.ecmd_whats_included ORDER BY id ASC"
      ).catch(() => []),
    ]).then(([dbPackages, csvPackages, whatsIncluded]) => ({
      packages: mergeSupabaseAndCsvPackages(
        Array.isArray(dbPackages) ? dbPackages : [],
        Array.isArray(csvPackages) ? csvPackages : []
      ),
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
    const load = (force = false) => {
      fetchCatalogOnce(force).then(({ packages: pkgs, whatsIncluded: wi }) => {
        if (!alive) return;
        setPackages(pkgs);
        if (wi.length > 0) setWhatsIncluded(wi);
      });
    };
    load(false);
    const unsub = subscribeToEcmdCmsUpdates(() => load(true));
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onVehicleChange = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail || {};
      if (detail.actionType === "NONE" || detail.cleared) {
        setLockedVehicleObj(null);
        return;
      }
      const rawType = String(detail.subCategory || detail.label || detail.vehicleKey || "");
      const normSub = normalizeToPackageSubCategory(rawType) || "Sedan";
      const matched = VEHICLE_TYPES.find(
        (v) => v.subCategory.toLowerCase() === normSub.toLowerCase()
      );
      if (matched) setSelectedVehicleSize(matched.id);
      if (detail.vehicleObj) setLockedVehicleObj(detail.vehicleObj);
    };
    window.addEventListener("ecmd-vehicle-change", onVehicleChange);
    return () => window.removeEventListener("ecmd-vehicle-change", onVehicleChange);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || packages.length === 0) return;
    const doc = document;
    let errorTimer: number | null = null;

    const activeVeh: VehicleTypeDef =
      VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) ?? FALLBACK_VEHICLE;
    const autoPkgs = packages.filter(
      (p) => getRowServiceCategory(p).toLowerCase() === "auto"
    );
    const levels = extractOrderedPackageLevels(autoPkgs, DEFAULT_LEVEL_PRIORITY);

    const paintVehicleButtons = (hoveredId: WixVehicleSizeId | null = null) => {
      VEHICLE_TYPES.forEach((v) => {
        const bars = doc.querySelectorAll<HTMLElement>(`[id="${v.boxId}"], .${v.boxId}`);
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
          `[id="${v.triggerId}"], .${v.triggerId}, [id="${v.overlayId}"], .${v.overlayId}`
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
      const cardGroups = findRepeatedCardGroups(doc, levels.length);
      cardGroups.forEach((cardEls) => {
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

        const memKey = `${level}_${activeType}`;
        const savedAddOns = addOnsMap[memKey] || [];
        const addOnsTotal = savedAddOns.reduce((s, a) => s + (Number(a.price) || 0), 0);

        const subTitle = getRowSubTitle(matchedPkg);
        const displayTitle = `${level}${subTitle ? ` - ${subTitle}` : ""}`;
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
        ]).forEach((el) => setLeafText(el, `${dur} Hrs`));

        const basePrice = Number(matchedPkg.price ?? 0) || 0;
        const salePrice = getRowSalePrice(matchedPkg);
        const hasSale = salePrice > 0 && salePrice < basePrice;

        queryCardNodes(cardEl, [
          "packageRepPrice",
          "packagePrice",
          '[data-ecmd-pkg="price"]',
          '[data-ecmd-pkg="regular-price"]',
        ]).forEach((el) => setLeafText(el, `$${(basePrice + addOnsTotal).toFixed(2)}`));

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
            setLeafText(el, `$${(salePrice + addOnsTotal).toFixed(2)}`);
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
            setLeafText(el, `Add-Ons (${savedAddOns.length})`);
          } else if (isStudioCanvas()) {
            el.style.display = "";
            setLeafText(el, "Add-Ons (0)");
          } else {
            el.style.display = "none";
          }
        });

        const imgUrl = getRowImage(matchedPkg);
        if (imgUrl) {
          const heroTargets = queryCardNodes(cardEl, [
            "packageRepImage",
            "packageImage",
            '[data-ecmd-pkg="hero-image"]',
          ]);
          if (heroTargets.length > 0) {
            heroTargets.forEach((node) => hydrateHeroImageNode(node, imgUrl, displayTitle));
          } else {
            // Fallback: if the card has a hero <img> without an explicit ID yet, hydrate the main card photo
            const candidateImgs = Array.from(cardEl.querySelectorAll("img")).filter(
              (img) => (img.width === 0 || img.width >= 120) && !img.src.includes("google")
            );
            const firstCandidate = candidateImgs[0];
            if (firstCandidate) hydrateHeroImageNode(firstCandidate, imgUrl, displayTitle);
          }
        }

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
          syncSteelButtonVisual(el, { active: false, fallbackLabel: "What's Included" })
        );
        queryCardNodes(cardEl, ["packageRepCartButton", "addToCartBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { active: false, fallbackLabel: "Add to Cart" })
        );
        });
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

      for (const v of VEHICLE_TYPES) {
        const hitVeh = target.closest(
          `[id="${v.boxId}"], .${v.boxId}, [id="${v.triggerId}"], .${v.triggerId}, [id="${v.overlayId}"], .${v.overlayId}`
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
        setWhatsIncludedModal(null);
        const _wiDoc = target.ownerDocument || (typeof document !== "undefined" ? document : null);
        if (_wiDoc) {
          const _card = target.closest(".ecmd-package-card, [data-ecmd-package-level]") as HTMLElement | null;
          const _lvl = String(_card?.getAttribute("data-ecmd-package-level") || _card?.querySelector("#packageRepTitle")?.textContent?.split("-")[0] || "Classic").trim();
          const _rawScope = String(_card?.getAttribute("data-ecmd-active-scope") || _card?.querySelector('[data-ecmd-scope][data-ecmd-selected="true"], [data-ecmd-scope][aria-pressed="true"]')?.getAttribute("data-ecmd-scope") || "Full");
          const _scope = /interior/i.test(_rawScope) ? "Interior" : /exterior/i.test(_rawScope) ? "Exterior" : "Full";
          void openWhatsIncludedModal(_wiDoc, { packageLevel: _lvl, detailType: _scope });
        }
        return;
      }

      if (target.closest('[id="packageRepCartButton"], .packageRepCartButton, [id="addToCartBtn"]')) {
        const memKey = `${level}_${activeType}`;
        const savedAddOns = addOnsMap[memKey] || [];
        const basePrice = Number(matchedPkg.price ?? 0) || 0;
        const salePrice = getRowSalePrice(matchedPkg);
        const envelope = {
          level,
          type: activeType,
          title: activeType === "Full" ? `Full ${level} Detail` : `${level} ${activeType} Detail`,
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
            `[id="${v.boxId}"], .${v.boxId}, [id="${v.triggerId}"], .${v.triggerId}, [id="${v.overlayId}"], .${v.overlayId}`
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
            `[id="${v.boxId}"], .${v.boxId}, [id="${v.triggerId}"], .${v.triggerId}, [id="${v.overlayId}"], .${v.overlayId}`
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
    const key = `${level}_${detailType}`;
    setAddOnsMap((prev) => {
      const cur = prev[key] || [];
      const exists = cur.some((x) => x.id === item.id);
      const nextList = exists ? cur.filter((x) => x.id !== item.id) : [...cur, item];
      const nextMap = { ...prev, [key]: nextList };
      saveAddOnsMemory(nextMap);
      return nextMap;
    });
  };

  const resolvedVeh = VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) ?? FALLBACK_VEHICLE;
  const dynamicLevels = extractOrderedPackageLevels(
    packages.filter((p) => getRowServiceCategory(p).toLowerCase() === "auto"),
    DEFAULT_LEVEL_PRIORITY
  );
  return {
    levels: dynamicLevels.length > 0 ? dynamicLevels : ["Classic", "Premium", "Luxury"],
    packagesCount: packages.length,
    whatsIncludedCount: whatsIncluded.length,
    selectedVehicleSize,
    subCategory: resolvedVeh.subCategory,
    repPackageState,
    whatsIncluded,
    whatsIncludedModal,
    closeWhatsIncludedModal: () => setWhatsIncludedModal(null),
    addOnsMap,
    toggleAddOn,
  };
}
