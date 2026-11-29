// --- public/packagesEngine.js ---

import wixAnimationsFrontend from 'wix-animations-frontend';
import { registerRepeater, smartSyncRepeater } from 'public/repeaterEngine';
import { local, session } from 'wix-storage';
import { initWhatsIncludedGEngine } from 'public/fileWhatsIncludedG';
import { initWhatsIncludedEngine, openWhatsIncludedPopup } from 'public/fileWhatsIncluded';
import { normalizeToPackageSubCategory } from 'public/packageMatcher';
import { openOverlay } from 'public/routerEngine';
import { APP_LOGS } from 'public/loggerConfig';
import { setSelectedSummaryVehicle } from 'public/fileSummary';
import { registerModuleState, registerDomElements } from 'public/aiTelemetry';

let $w;
let hooks;

const DEBUG_MODE = APP_LOGS.MASTER_SWITCH && APP_LOGS.PACKAGES;
const logger = {
    info: (msg, data) => { data !== undefined ? console.log(`📌 [PACKAGES_ENGINE]: ${msg}`, data) : console.log(`📌 [PACKAGES_ENGINE]: ${msg}`); },
    warn: (msg, data) => { data !== undefined ? console.warn(`📌 [PACKAGES_ENGINE]: ${msg}`, data) : console.warn(`📌 [PACKAGES_ENGINE]: ${msg}`); },
    error: (msg, data) => { data !== undefined ? console.error(`📌 [PACKAGES_ENGINE]: ${msg}`, data) : console.error(`📌 [PACKAGES_ENGINE]: ${msg}`); }
};

let g_allData = [];
let cmsPackageData = [];
let userVehiclesList = [];

let selectedLevel = 'Classic';
let selectedType = 'Full';
let selectedServiceCategory = 'Auto';
let selectedVehicleSize = 'Car';
let selectedAddOns = [];
let activeSelectedVehicleObj = null;

let currentBasePrice = 0;
let currentSalePrice = 0;
let currentSaleTitle = "";
let currentMobileFee = 0;
let isSubscriptionActive = false;
let activeSubscriptionFrequency = "NONE";
let activeSubscriptionPrice = 0;

let packageAddOnsMap = {};
let repPackageState = {};

registerModuleState("packagesEngine", () => ({
    cmsPackageDataCount: (cmsPackageData || []).length,
    whatsIncludedDataCount: (g_allData || []).length,
    userVehiclesCount: (userVehiclesList || []).length,
    selectedLevel,
    selectedType,
    selectedServiceCategory,
    selectedVehicleSize,
    activeSelectedVehicle: activeSelectedVehicleObj ? {
        _id: activeSelectedVehicleObj._id,
        year: activeSelectedVehicleObj.year,
        make: activeSelectedVehicleObj.make,
        model: activeSelectedVehicleObj.model,
        vehicleType: activeSelectedVehicleObj.vehicleType
    } : null,
    currentBasePrice,
    currentSalePrice,
    currentSaleTitle,
    currentMobileFee,
    selectedAddOnsCount: (selectedAddOns || []).length,
    repPackageState
}));

registerDomElements({
    boxes: ["#vehicleSelectBox", "#vehicleButtonCar", "#vehicleButtonTruck", "#vehicleButtonSmSuv", "#vehicleButtonLgSuv"],
    repeaters: ["#packageRep", "#vehicleSelectRep"]
});

let vehicleErrorTimeout = null;
let dropButtonPulseTimeline = null;

const DROPDOWN_INTRO_LABEL = "Select Your Vehicle...";
const LOCKED_TYPE_ERROR_TEXT = "Clear your selected vehicle to browse other vehicle types.";
const ERROR_DURATION_MS = 3200;

const VEHICLE_TYPES = [
    { id: "Car", subCategory: "Sedan", box: "#vehicleButtonCar", trigger: "#vehicleButtonImageCar", overlay: "#sedanButton" },
    { id: "Truck", subCategory: "Truck", box: "#vehicleButtonTruck", trigger: "#vehicleButtonImageTruck", overlay: "#truckButton" },
    { id: "SmSuv", subCategory: "Sm. SUV", box: "#vehicleButtonSmSuv", trigger: "#vehicleButtonImageSmSuv", over
... [TRUNCATED FOR MIRROR: 3506 chars total — full row in Supabase public.ecmd_wix_code_and_blueprints]