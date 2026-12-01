# ECMD Full-Site Public AI Mirror — `SITE_MANIFEST.md`

> **Auto-synced public AI grounding mirror** for **Emerald Coast Mobile Detailing (ECMD)** (`mlhammes2/ecmd-ai-mirror`, branch `main`).
> Chrome Gemini Sidebar & external architects: fetch this manifest first, then fetch any exact raw GitHub URL below on demand.

## Summary
- **Generated At:** `2026-12-01T23:14:51.480Z`
- **Latest Turn:** `TURN-162`
- **Manifest Raw URL:** https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/SITE_MANIFEST.md
- **JSON Manifest Raw URL:** https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/SITE_MANIFEST.json
- **Mirrored Files:** **623** total (`hub/`: 477, `runner/`: 117, `supabase-mirror/`: 29)
- **Secrets Scrubbed:** 84 redaction(s) applied (zero `.env*`, zero auth/PII tables exported)

## Supabase Summary (`lvynkeuceiqxafgpgdvs`)
- **Public Tables:** 57 total · **25** safe config/CMS/package/Wix tables mirrored · **32** auth/PII/log tables strictly excluded
- **Schema DDL:** https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/schema/schema_overview.sql
- **Schema JSON:** https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/schema/tables_and_columns.json
- **Edge Functions Registry:** https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/edge-functions/deployed_functions.json

| Table | Rows | RLS | Mirrored |
|---|---:|:---:|:---:|
| `ecmd_advanced_suggestions` | 31 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_advanced_suggestions.json) |
| `ecmd_ai_inbox` | 1 | ON | Excluded (Auth/PII/Log) |
| `ecmd_ai_registry` | 31 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_ai_registry.json) |
| `ecmd_brain` | 78 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_brain.json) |
| `ecmd_bridge_logs` | 23 | ON | Excluded (Auth/PII/Log) |
| `ecmd_cli_queue` | 12 | OFF | Excluded (Auth/PII/Log) |
| `ecmd_codebase` | 78 | ON | Excluded (Auth/PII/Log) |
| `ecmd_conversations` | 1 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_availability` | 4 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_contacts` | 5 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_contractors` | 4 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_customers` | 4 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_jobs` | 7 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_locations` | 5 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_subscriptions` | 0 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_temp_cart` | 4 | ON | Excluded (Auth/PII/Log) |
| `ecmd_crm_vehicles` | 6 | ON | Excluded (Auth/PII/Log) |
| `ecmd_dev_jobs` | 0 | OFF | Excluded (Auth/PII/Log) |
| `ecmd_diagnostic_runs` | 1 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_diagnostic_runs.json) |
| `ecmd_external_ai_cms` | 41 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_external_ai_cms.json) |
| `ecmd_files_mirror` | 99 | OFF | Excluded (Auth/PII/Log) |
| `ecmd_members` | 0 | ON | Excluded (Auth/PII/Log) |
| `ecmd_messages` | 6 | ON | Excluded (Auth/PII/Log) |
| `ecmd_packages` | 4 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_packages.json) |
| `ecmd_pen_turns` | 147 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_pen_turns.json) |
| `ecmd_plasmic_hydration` | 1 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_plasmic_hydration.json) |
| `ecmd_service_packages` | 36 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_service_packages.json) |
| `ecmd_site_blueprints` | 106 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_site_blueprints.json) |
| `ecmd_site_menu_buttons` | 17 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_site_menu_buttons.json) |
| `ecmd_sql_logs` | 20 | OFF | Excluded (Auth/PII/Log) |
| `ecmd_telemetry` | 0 | ON | Excluded (Auth/PII/Log) |
| `ecmd_whats_included` | 30 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_whats_included.json) |
| `ecmd_wix_active_subscriptions` | 0 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_ai_brain_master_index` | 7 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_brain_master_index.json) |
| `ecmd_wix_ai_capabilities_rules` | 15 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_capabilities_rules.json) |
| `ecmd_wix_ai_persona_response_rules` | 4 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_persona_response_rules.json) |
| `ecmd_wix_availability_rules` | 4 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_availability_rules.json) |
| `ecmd_wix_bookings` | 0 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_calendar_time_slots` | 3 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_calendar_time_slots.json) |
| `ecmd_wix_code_and_blueprints` | 80 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_code_and_blueprints.json) |
| `ecmd_wix_contractors` | 4 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_customer_contacts` | 5 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_customer_locations` | 5 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_customer_profiles` | 3 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_customer_vehicles` | 6 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_discounts` | 1 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_discounts.json) |
| `ecmd_wix_global_settings` | 1 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_global_settings.json) |
| `ecmd_wix_legacy_vault` | 106 | OFF | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_legacy_vault.json) |
| `ecmd_wix_login_security` | 7 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_payment_methods` | 15 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_profile_buttons` | 0 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_profile_buttons.json) |
| `ecmd_wix_promo_codes` | 0 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_promo_codes.json) |
| `ecmd_wix_scheduled_jobs` | 7 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_site_buttons` | 81 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_site_buttons.json) |
| `ecmd_wix_sync_errors` | 9 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_temporary_data` | 2 | ON | Excluded (Auth/PII/Log) |
| `ecmd_wix_vehicle_categories` | 14 | ON | [JSON](https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_vehicle_categories.json) |

## Plasmic Registered Components (`ECMD_REGISTERED_COMPONENTS` — 14)
| Name | Display Name | Import Path |
|---|---|---|
| `EcmdModalShell` | Modal: Shell | `./src/components/EcmdModalShell` |
| `EcmdAuthModalController` | Modal: Auth (ECMD Engine) | `./src/components/EcmdAuthModalController` |
| `EcmdBrandIcon` | Image: Brand Icon | `./src/components/EcmdThemeImage` |
| `EcmdBrandWordMark` | Image: Brand WordMark | `./src/components/EcmdThemeImage` |
| `EcmdThemeGroupController` | Modal: Site Themes | `./src/components/EcmdThemeGroupController` |
| `EcmdSideMenuController` | Modal: Side Menu | `./components/EcmdSideMenuController` |
| `EcmdBrushedSteelButton` | Button: Brushed Steel | `./src/components/EcmdBrushedSteelButton` |
| `EcmdVehicleDropdown` | Dropdown: Vehicle Selector | `./src/components/EcmdVehicleDropdown` |
| `EcmdPackagesRepeater` | Repeater: Service Packages (3x3x4 Matrix) | `./src/components/EcmdPackagesRepeater` |
| `EcmdStickTo` | Layout: Stick To Target | `./src/components/EcmdStickTo` |
| `BrushedMetalSurface` | Brushed Metal Surface | `./src/components/EcmdBrushedMetalSurface` |
| `BrushedMetalButton` | Brushed Metal Button (Legacy Alias) | `./src/components/EcmdBrushedMetalButton` |
| `AutomotivePaintSurface` | Automotive Paint Surface (Clear-Coat & Chrome) | `./src/components/EcmdAutomotivePaintSurface` |
| `EcmdMsbContainer` | Container: Variants | `` |

## Key Wix-to-Plasmic Migration Files (70)
- `hub/public/data/wix-cms-exports/Active+Subscriptions.csv` (54 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Active%2BSubscriptions.csv
- `hub/public/data/wix-cms-exports/AI+Brain+Master+Index.csv` (4.6 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/AI%2BBrain%2BMaster%2BIndex.csv
- `hub/public/data/wix-cms-exports/AI+Capabilities+&+Rules.csv` (11.2 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/AI%2BCapabilities%2B%26%2BRules.csv
- `hub/public/data/wix-cms-exports/AI+Persona+&+Response+Rules.csv` (4.8 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/AI%2BPersona%2B%26%2BResponse%2BRules.csv
- `hub/public/data/wix-cms-exports/Availability+Rules.csv` (1.3 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Availability%2BRules.csv
- `hub/public/data/wix-cms-exports/Bookings.csv` (250 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Bookings.csv
- `hub/public/data/wix-cms-exports/Calendar+Time+Slots.csv` (672 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Calendar%2BTime%2BSlots.csv
- `hub/public/data/wix-cms-exports/Contractors.csv` (3.6 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Contractors.csv
- `hub/public/data/wix-cms-exports/Customer+Contacts.csv` (1.2 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BContacts.csv
- `hub/public/data/wix-cms-exports/Customer+Locations.csv` (1.2 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BLocations.csv
- `hub/public/data/wix-cms-exports/Customer+Profiles.csv` (894 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BProfiles.csv
- `hub/public/data/wix-cms-exports/Customer+Vehicles.csv` (2.1 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BVehicles.csv
- `hub/public/data/wix-cms-exports/Discounts.csv` (218 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Discounts.csv
- `hub/public/data/wix-cms-exports/globalSettings.csv` (226 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/globalSettings.csv
- `hub/public/data/wix-cms-exports/Login+Security.csv` (3.1 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Login%2BSecurity.csv
- `hub/public/data/wix-cms-exports/paymentMethods.csv` (10.3 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/paymentMethods.csv
- `hub/public/data/wix-cms-exports/Profile Buttons.csv` (74 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Profile%20Buttons.csv
- `hub/public/data/wix-cms-exports/Promo+Codes.csv` (104 B) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Promo%2BCodes.csv
- `hub/public/data/wix-cms-exports/Scheduled+Jobs.csv` (8.3 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Scheduled%2BJobs.csv
- `hub/public/data/wix-cms-exports/servicePackages.csv` (31.8 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/servicePackages.csv
- `hub/public/data/wix-cms-exports/Site+Buttons.csv` (16.9 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Site%2BButtons.csv
- `hub/public/data/wix-cms-exports/SyncErrors.csv` (3.1 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/SyncErrors.csv
- `hub/public/data/wix-cms-exports/Temporary+Data.csv` (1.8 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Temporary%2BData.csv
- `hub/public/data/wix-cms-exports/Vehicle+Categories.csv` (2.3 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Vehicle%2BCategories.csv
- `hub/public/data/wix-cms-exports/What_s+Included+(Auto).csv` (121.5 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/What_s%2BIncluded%2B(Auto).csv
- `hub/public/domain-bundles/ECMD_BRAIN_calendar-booking.txt` (9.7 KB) — Text/config file — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_calendar-booking.txt
- `hub/scripts/_dump_public_packagesEngine_js.js` (3.5 KB) — Code module — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_public_packagesEngine_js.js
- `hub/scripts/_dump_src_public_packagesEngine_js.js` (24.9 KB) — exports: clearActivePackageMemory, clearCustomVehicleDropdown, syncPackagesVehicles — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_src_public_packagesEngine_js.js
- `hub/scripts/_upgrade_container_variants_wix_msb.mjs` (17.8 KB) — exports: MsbTransitionType, MsbTransitionDirection, VariantSlotId, ALL_VARIANT_SLOT_IDS, VariantStateDef, VariantsConfigPayload — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_container_variants_wix_msb.mjs
- `hub/scripts/archive-wix-vault.mjs` (9.9 KB) — exports: runSql, escapeSql, getCategory, getDescription, main — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/archive-wix-vault.mjs
- `hub/scripts/sync-wix-vault.mjs` (12.9 KB) — exports: runSql, escapeSql, getCategory, getDescription, main — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/sync-wix-vault.mjs
- `hub/src/components/booking-hq/index.ts` (1 B) — Code module — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/booking-hq/index.ts
- `hub/src/components/EcmdAuthModalController.tsx` (28.8 KB) — exports: ECMD_AUTH_LOGO_DATA_URI, EcmdAuthModalControllerProps, EcmdAuthModalController — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdAuthModalController.tsx
- `hub/src/components/EcmdBrushedSteelButton.tsx` (50.7 KB) — exports: EcmdButtonMode, ParsedAlloySvg, parseSanitizedSvg, EcmdBrushedSteelButtonProps — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdBrushedSteelButton.tsx
- `hub/src/components/EcmdPackagesRepeater.tsx` (37.2 KB) — exports: SCOPE_BUTTON_TEXT_PATTERNS, autoHealPackageScopeButtons, PackagesOrientation, ResponsivePackagesOrientation, MobilePackagesOrientation, TabletPackagesOrientation — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdPackagesRepeater.tsx
- `hub/src/components/EcmdThemeGroupController.tsx` (68.9 KB) — exports: PresetTheme, EcmdThemeGroupControllerProps, buildFluidClampCss, wrapCssWithBreakpointMedia — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdThemeGroupController.tsx
- `hub/src/lib/ecmdPackageMatcher.ts` (19.1 KB) — exports: PackageLevelName, PackageDetailType, PackageScopeKey, PackageSubCategory, EcmdVehicleKey, EcmdServicePackageRow — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdPackageMatcher.ts
- `hub/src/lib/ecmdPackagesEngine.ts` (1.1 KB) — exports: startPackagesDomEngine — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdPackagesEngine.ts
- `hub/src/lib/ecmdPackagesEngineDom.ts` (29.1 KB) — exports: WixVehicleSizeId, WixDetailType, WhatsIncludedRow, resolveWixMediaUrl — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdPackagesEngineDom.ts
- `hub/src/lib/ecmdWhatsIncludedEngine.ts` (28.0 KB) — exports: WhatsIncludedRow, ActiveWhatsIncludedPayload, WhatsIncludedStepItem, loadWhatsIncludedData, resolveWixVideoUrls, syncWhatsIncludedFlexAndNotice — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdWhatsIncludedEngine.ts
- `hub/src/lib/ecmdWixRouterMap.ts` (7.8 KB) — exports: ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_OVERLAY_BOXES, ECMD_WIX_PAGES, WixRouteDefinition, ECMD_WIX_ROUTE_MAP, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdWixRouterMap.ts
- `hub/src/test/wix-vault.test.ts` (1.6 KB) — Vitest automated test suite — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/wix-vault.test.ts
- `runner/.github/workflows/wix-publish.yml` (1.1 KB) — GitHub Actions / YAML workflow — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.github/workflows/wix-publish.yml
- `runner/scripts/import-wix-csvs.mjs` (29.7 KB) — exports: parseCsv — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/import-wix-csvs.mjs
- `runner/scripts/wix-auto-publish.js` (625 B) — ECMD automation/PEN runner script — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/wix-auto-publish.js
- `runner/src/pages/Booking HQ.k657b.js` (2.3 KB) — Wix Velo legacy page controller — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Booking%20HQ.k657b.js
- `runner/src/public/cartEngine.js` (19.9 KB) — exports: getOrdinalSuffix, formatPhoneNumber, buildCalendarDates, getDetailerTimeOff, calculateNextAvailableDate, buildWeeklyDataArray — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/cartEngine.js
- `runner/src/public/fileCartEdits.js` (34.0 KB) — exports: initCartEdits, syncCartEditsDependencies, startCartEditsFlow, restoreCartEditsVaultIfNeeded — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileCartEdits.js
- `runner/src/public/filePackageEdits.js` (22.4 KB) — exports: initPackageEditEngine, loadPackageEditMode — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/filePackageEdits.js
- `runner/src/public/fileWhatsIncluded.js` (15.0 KB) — exports: initWhatsIncludedEngine, openWhatsIncludedPopup — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileWhatsIncluded.js
- `runner/src/public/fileWhatsIncludedG.js` (4.9 KB) — exports: initWhatsIncludedGEngine, openDetailedWiPopup — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileWhatsIncludedG.js
- `runner/src/public/hqBookingEngine.js` (25.7 KB) — exports: refreshCartUI, initBookingHQEngine — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqBookingEngine.js
- `runner/src/public/packageMatcher.js` (4.2 KB) — exports: normalizeToPackageSubCategory, extractLevelAndType, findMatchingServicePackage — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/packageMatcher.js
- `runner/src/public/packagesEngine.js` (24.9 KB) — exports: clearActivePackageMemory, clearCustomVehicleDropdown, syncPackagesVehicles — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/packagesEngine.js
- `runner/src/public/repeaterEngine.js` (4.0 KB) — exports: registerRepeater, repaintSingleItem, smartSyncRepeater — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/repeaterEngine.js
- `runner/wix.config.json` (82 B) — JSON data / config — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/wix.config.json
- `supabase-mirror/tables/ecmd_packages.json` (3.1 KB) — Supabase public.ecmd_packages table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_packages.json
- `supabase-mirror/tables/ecmd_wix_ai_brain_master_index.json` (14.0 KB) — Supabase public.ecmd_wix_ai_brain_master_index table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_brain_master_index.json
- `supabase-mirror/tables/ecmd_wix_ai_capabilities_rules.json` (36.8 KB) — Supabase public.ecmd_wix_ai_capabilities_rules table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_capabilities_rules.json
- `supabase-mirror/tables/ecmd_wix_ai_persona_response_rules.json` (13.2 KB) — Supabase public.ecmd_wix_ai_persona_response_rules table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_persona_response_rules.json
- `supabase-mirror/tables/ecmd_wix_availability_rules.json` (5.4 KB) — Supabase public.ecmd_wix_availability_rules table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_availability_rules.json
- `supabase-mirror/tables/ecmd_wix_calendar_time_slots.json` (2.9 KB) — Supabase public.ecmd_wix_calendar_time_slots table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_calendar_time_slots.json
- `supabase-mirror/tables/ecmd_wix_code_and_blueprints.json` (647.6 KB) — Supabase public.ecmd_wix_code_and_blueprints table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_code_and_blueprints.json
- `supabase-mirror/tables/ecmd_wix_discounts.json` (825 B) — Supabase public.ecmd_wix_discounts table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_discounts.json
- `supabase-mirror/tables/ecmd_wix_global_settings.json` (828 B) — Supabase public.ecmd_wix_global_settings table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_global_settings.json
- `supabase-mirror/tables/ecmd_wix_legacy_vault.json` (2.02 MB) — Supabase public.ecmd_wix_legacy_vault table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_legacy_vault.json
- `supabase-mirror/tables/ecmd_wix_profile_buttons.json` (146 B) — Supabase public.ecmd_wix_profile_buttons table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_profile_buttons.json
- `supabase-mirror/tables/ecmd_wix_promo_codes.json` (142 B) — Supabase public.ecmd_wix_promo_codes table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_promo_codes.json
- `supabase-mirror/tables/ecmd_wix_site_buttons.json` (89.3 KB) — Supabase public.ecmd_wix_site_buttons table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_site_buttons.json
- `supabase-mirror/tables/ecmd_wix_vehicle_categories.json` (10.7 KB) — Supabase public.ecmd_wix_vehicle_categories table snapshot (scrubbed) — https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_vehicle_categories.json

## Files: `hub/` (477)
| Path | Size | Exports / Purpose | Raw GitHub URL |
|---|---:|---|---|
| `hub/.gitignore` | 385 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/.gitignore |
| `hub/.prettierignore` | 100 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/.prettierignore |
| `hub/.prettierrc` | 96 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/.prettierrc |
| `hub/AGENTS.md` | 30.1 KB | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/AGENTS.md |
| `hub/BRAIN_SNAPSHOT.md` | 166 B | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/BRAIN_SNAPSHOT.md |
| `hub/bunfig.toml` | 414 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/bunfig.toml |
| `hub/components.json` | 465 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/components.json |
| `hub/docs/ecmd-vehicle-dropdown-mapping.json` | 3.3 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/docs/ecmd-vehicle-dropdown-mapping.json |
| `hub/eslint.config.js` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/eslint.config.js |
| `hub/GEMINI.md` | 5.4 KB | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/GEMINI.md |
| `hub/package.json` | 3.3 KB | Package manifest & scripts | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/package.json |
| `hub/public/ai-telemetry.json` | 2.3 KB | ECMD PEN live turn telemetry | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/ai-telemetry.json |
| `hub/public/architecture-index.json` | 47.6 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/architecture-index.json |
| `hub/public/canvas-blueprint.json` | 6.8 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/canvas-blueprint.json |
| `hub/public/data/wix-cms-exports/Active+Subscriptions.csv` | 54 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Active%2BSubscriptions.csv |
| `hub/public/data/wix-cms-exports/AI+Brain+Master+Index.csv` | 4.6 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/AI%2BBrain%2BMaster%2BIndex.csv |
| `hub/public/data/wix-cms-exports/AI+Capabilities+&+Rules.csv` | 11.2 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/AI%2BCapabilities%2B%26%2BRules.csv |
| `hub/public/data/wix-cms-exports/AI+Persona+&+Response+Rules.csv` | 4.8 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/AI%2BPersona%2B%26%2BResponse%2BRules.csv |
| `hub/public/data/wix-cms-exports/Availability+Rules.csv` | 1.3 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Availability%2BRules.csv |
| `hub/public/data/wix-cms-exports/Bookings.csv` | 250 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Bookings.csv |
| `hub/public/data/wix-cms-exports/Calendar+Time+Slots.csv` | 672 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Calendar%2BTime%2BSlots.csv |
| `hub/public/data/wix-cms-exports/Contractors.csv` | 3.6 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Contractors.csv |
| `hub/public/data/wix-cms-exports/Customer+Contacts.csv` | 1.2 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BContacts.csv |
| `hub/public/data/wix-cms-exports/Customer+Locations.csv` | 1.2 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BLocations.csv |
| `hub/public/data/wix-cms-exports/Customer+Profiles.csv` | 894 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BProfiles.csv |
| `hub/public/data/wix-cms-exports/Customer+Vehicles.csv` | 2.1 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Customer%2BVehicles.csv |
| `hub/public/data/wix-cms-exports/Discounts.csv` | 218 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Discounts.csv |
| `hub/public/data/wix-cms-exports/globalSettings.csv` | 226 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/globalSettings.csv |
| `hub/public/data/wix-cms-exports/Login+Security.csv` | 3.1 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Login%2BSecurity.csv |
| `hub/public/data/wix-cms-exports/paymentMethods.csv` | 10.3 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/paymentMethods.csv |
| `hub/public/data/wix-cms-exports/Profile Buttons.csv` | 74 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Profile%20Buttons.csv |
| `hub/public/data/wix-cms-exports/Promo+Codes.csv` | 104 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Promo%2BCodes.csv |
| `hub/public/data/wix-cms-exports/Scheduled+Jobs.csv` | 8.3 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Scheduled%2BJobs.csv |
| `hub/public/data/wix-cms-exports/servicePackages.csv` | 31.8 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/servicePackages.csv |
| `hub/public/data/wix-cms-exports/Site+Buttons.csv` | 16.9 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Site%2BButtons.csv |
| `hub/public/data/wix-cms-exports/SyncErrors.csv` | 3.1 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/SyncErrors.csv |
| `hub/public/data/wix-cms-exports/Temporary+Data.csv` | 1.8 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Temporary%2BData.csv |
| `hub/public/data/wix-cms-exports/Vehicle+Categories.csv` | 2.3 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/Vehicle%2BCategories.csv |
| `hub/public/data/wix-cms-exports/What_s+Included+(Auto).csv` | 121.5 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/data/wix-cms-exports/What_s%2BIncluded%2B(Auto).csv |
| `hub/public/domain-bundles/ECMD_BRAIN_ai-diagnostics.txt` | 146.8 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_ai-diagnostics.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_auth-crm.txt` | 29.4 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_auth-crm.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_calendar-booking.txt` | 9.7 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_calendar-booking.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_checkout-payments.txt` | 10.8 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_checkout-payments.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_core-lib.txt` | 648.3 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_core-lib.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_navigation-layout.txt` | 142.6 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_navigation-layout.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_packages-catalog.txt` | 167.8 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_packages-catalog.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_payroll-contractors.txt` | 29.0 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_payroll-contractors.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_SUPABASE_MIRROR.txt` | 474.7 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_SUPABASE_MIRROR.txt |
| `hub/public/domain-bundles/ECMD_BRAIN_theme-materials.txt` | 1.14 MB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/domain-bundles/ECMD_BRAIN_theme-materials.txt |
| `hub/public/Ecmd Icon Cord Black.svg` | 39.9 KB | SVG vector asset | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/Ecmd%20Icon%20Cord%20Black.svg |
| `hub/public/ecmd-brain.html` | 962 B | HTML template / console | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/ecmd-brain.html |
| `hub/public/ecmd-dolphin-logo.svg` | 5.5 KB | SVG vector asset | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/ecmd-dolphin-logo.svg |
| `hub/public/ecmd-live-readout.txt` | 112.1 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/ecmd-live-readout.txt |
| `hub/public/logo-black.svg` | 39.9 KB | SVG vector asset | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/logo-black.svg |
| `hub/public/logo.svg` | 39.9 KB | SVG vector asset | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/logo.svg |
| `hub/public/plasmic-diagnostics.json` | 40.2 KB | Plasmic Canvas live diagnostics store | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/plasmic-diagnostics.json |
| `hub/public/plasmic-layout-hydration.json` | 3.9 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/plasmic-layout-hydration.json |
| `hub/public/plasmic-live-dom.json` | 1.19 MB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/plasmic-live-dom.json |
| `hub/public/powershell-results.json` | 3.1 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/powershell-results.json |
| `hub/public/robots.txt` | 174 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/robots.txt |
| `hub/public/runtime-errors.json` | 80 B | DEV browser runtime errors store | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/runtime-errors.json |
| `hub/public/supabase-live-snapshot.json` | 448 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/supabase-live-snapshot.json |
| `hub/public/supabase-micro-vault.json` | 54.5 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/supabase-micro-vault.json |
| `hub/README.md` | 2.3 KB | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/README.md |
| `hub/scripts/_add_auto_paint_theme_group.mjs` | 39.9 KB | exports: AUTO_PAINT_PROFILE_ID, AUTO_PAINT_GROUPS_EVENT, AutoPaintPaletteSlice, AutoPaintGroupConfig, ActiveAutoPaintThemeGroupEntry, publishActiveAutoPaintGroups | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_auto_paint_theme_group.mjs |
| `hub/scripts/_add_brushed_metal_button.mjs` | 16.5 KB | exports: AlloyFinishPreset, EcmdBrushedMetalButtonProps, ALLOY_FINISH_PRESETS, EcmdBrushedMetalButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_brushed_metal_button.mjs |
| `hub/scripts/_add_brushed_metal_surface.mjs` | 17.6 KB | exports: MetalFinishPreset, EcmdBrushedMetalSurfaceProps, METAL_FINISH_PRESETS, EcmdBrushedMetalSurface, EcmdBrushedMetalStudioControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_brushed_metal_surface.mjs |
| `hub/scripts/_add_cms_column_sorter.mjs` | 27.9 KB | exports: CmsStudio | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_cms_column_sorter.mjs |
| `hub/scripts/_add_done_rule.mjs` | 1.6 KB | exports: ECMD_SIDEBAR_BOOT_PROMPT | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_done_rule.mjs |
| `hub/scripts/_add_group_custom_category_filter.mjs` | 10.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_group_custom_category_filter.mjs |
| `hub/scripts/_add_large_file_upload_rule.mjs` | 2.2 KB | exports: ECMD_ARCH_INDEX_BOOT_NOTE | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_large_file_upload_rule.mjs |
| `hub/scripts/_add_lock_position_selected_prop.mjs` | 3.8 KB | exports: patchButtonComponent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_lock_position_selected_prop.mjs |
| `hub/scripts/_add_metal_button_popups.mjs` | 89.5 KB | exports: ButtonClickSelectionMode, MetalButtonFinishPreset, MetalButtonLabelPopupConfig, MetalButtonFinishPopupConfig, MetalButtonBehaviorGlowPopupConfig, MetalButtonDepthShadowPopupConfig | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_metal_button_popups.mjs |
| `hub/scripts/_add_metal_button_theme_group.mjs` | 60.6 KB | exports: METAL_BUTTON_PROFILE_ID, METAL_THEME_SYNC_EVENT, MetalButtonPaletteSlice, MetalButtonGroupConfig, ActiveMetalThemeGroupEntry, ActiveMetalThemeRegistry | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_metal_button_theme_group.mjs |
| `hub/scripts/_add_modal_shell_color_popups.mjs` | 14.3 KB | exports: EcmdShellPositionPopupControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_modal_shell_color_popups.mjs |
| `hub/scripts/_add_modal_shell_dim_controls.mjs` | 4.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_modal_shell_dim_controls.mjs |
| `hub/scripts/_add_modal_shell_min_max.mjs` | 5.9 KB | exports: ShellCardFrameConfig | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_modal_shell_min_max.mjs |
| `hub/scripts/_add_momentary_button_mode.mjs` | 12.6 KB | exports: parseStickShorthand, StickToConfig, EcmdButtonMode, EcmdBrushedSteelButtonProps, EcmdBrushedSteelButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_momentary_button_mode.mjs |
| `hub/scripts/_add_paint_text_cascade.mjs` | 4.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_paint_text_cascade.mjs |
| `hub/scripts/_add_searchable_font_dropdown.mjs` | 12.4 KB | exports: EcmdFontFamilyPickerControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_searchable_font_dropdown.mjs |
| `hub/scripts/_add_shell_detail_popups.mjs` | 54.0 KB | exports: ShellPlacementMode, ShellAnchorSide, ShellAnchorAlign, ShellGradientMode, ShellPositionConfig, ShellCardFrameConfig | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_shell_detail_popups.mjs |
| `hub/scripts/_add_stick_to_prop.mjs` | 5.7 KB | exports: StickToSide, StickToMode, StickToConfig, attachStickToTarget, EcmdStickToProps, EcmdStickTo | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_stick_to_prop.mjs |
| `hub/scripts/_add_stickto_right_dock.mjs` | 16.6 KB | exports: StickToSide, StickToMode, StickToAlign, StickToConfig, normalizeStickSide, normalizeStickAlign | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_stickto_right_dock.mjs |
| `hub/scripts/_add_tiersort_and_live_hotsync.mjs` | 26.5 KB | exports: attachEcmdCmsMiddleware, parseRfc4180, serializeRfc4180, extractOrderedPackageLevels, ECMD_CMS_SYNC_CHANNEL, ECMD_CMS_STORAGE_PING | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_tiersort_and_live_hotsync.mjs |
| `hub/scripts/_add_transparent_surface_toggle.mjs` | 11.8 KB | exports: MetalButtonFinishPopupConfig, MetalButtonPaletteSlice, MetalButtonGroupConfig, ResolvedMetalGroupProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_transparent_surface_toggle.mjs |
| `hub/scripts/_add_webgl2_tubes_and_unlock_child_text.mjs` | 9.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_add_webgl2_tubes_and_unlock_child_text.mjs |
| `hub/scripts/_apply_100dvh_and_fix_auth_ts.mjs` | 7.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_apply_100dvh_and_fix_auth_ts.mjs |
| `hub/scripts/_apply_brushed_steel_radius_style.mjs` | 2.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_apply_brushed_steel_radius_style.mjs |
| `hub/scripts/_apply_workflow_and_copy_ui.mjs` | 8.0 KB | exports: PowerShellResultsData, EcmdPowerShellResultsCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_apply_workflow_and_copy_ui.mjs |
| `hub/scripts/_bootup_and_inspect.mjs` | 3.7 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_bootup_and_inspect.mjs |
| `hub/scripts/_build_automotive_paint_surface.mjs` | 66.9 KB | exports: AutoPaintPresetKey, AutoBezelMode, AutoPaintFinishPopupConfig, AutoPaintBezelPopupConfig, AutoPaintLightingPopupConfig, AUTO_PAINT_PRESETS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_build_automotive_paint_surface.mjs |
| `hub/scripts/_build_cms_and_dedupe_csvs.mjs` | 38.4 KB | exports: parseRfc4180, serializeRfc4180, attachEcmdCmsMiddleware | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_build_cms_and_dedupe_csvs.mjs |
| `hub/scripts/_bump_scout_4000.mjs` | 614 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_bump_scout_4000.mjs |
| `hub/scripts/_cascade_paint_child_containers.mjs` | 3.5 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_cascade_paint_child_containers.mjs |
| `hub/scripts/_clean_2_tests.mjs` | 1.8 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_clean_2_tests.mjs |
| `hub/scripts/_clean_autopaint_and_raise_ps_cap.mjs` | 39.2 KB | exports: EcmdAutomotivePaintSurfaceProps, hexToRgbTuple, sdRoundBoxWithGrad, AutoPaintRenderParams, renderAutomotiveSurfaceBuffer | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_clean_autopaint_and_raise_ps_cap.mjs |
| `hub/scripts/_clean_boot_prompt_tail.mjs` | 2.5 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_clean_boot_prompt_tail.mjs |
| `hub/scripts/_clean_matrix_test.mjs` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_clean_matrix_test.mjs |
| `hub/scripts/_clean_removed_component_refs.mjs` | 3.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_clean_removed_component_refs.mjs |
| `hub/scripts/_clear_stale_runtime_errors.mjs` | 468 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_clear_stale_runtime_errors.mjs |
| `hub/scripts/_cms_sort_toggle_and_drag_fix.mjs` | 7.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_cms_sort_toggle_and_drag_fix.mjs |
| `hub/scripts/_create_container_msb.mjs` | 11.5 KB | exports: MsbTransitionType, MsbTransitionDirection, EcmdMsbContainerProps, EcmdMsbContainer | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_create_container_msb.mjs |
| `hub/scripts/_create_modal_shell.mjs` | 34.7 KB | exports: ShellPlacementMode, ShellAnchorSide, ShellAnchorAlign, ShellPositionConfig, ShellCardFrameConfig, ShellBackdropDismissConfig | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_create_modal_shell.mjs |
| `hub/scripts/_csv_sync_state.json` | 150 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_csv_sync_state.json |
| `hub/scripts/_define_handle_header_copy_errors.mjs` | 1.2 KB | exports: handleHeaderCopyErrors | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_define_handle_header_copy_errors.mjs |
| `hub/scripts/_diag_auth_tsc.mjs` | 735 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_diag_auth_tsc.mjs |
| `hub/scripts/_diag_last_2.mjs` | 1.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_diag_last_2.mjs |
| `hub/scripts/_dump_2_test_blocks.mjs` | 778 B | exports: dumpAround | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_2_test_blocks.mjs |
| `hub/scripts/_dump_cms_to_errors.mjs` | 1.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_cms_to_errors.mjs |
| `hub/scripts/_dump_live_preview_end.mjs` | 428 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_live_preview_end.mjs |
| `hub/scripts/_dump_public_packagesEngine_js.js` | 3.5 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_public_packagesEngine_js.js |
| `hub/scripts/_dump_src_pages_packages_kujb1_js.js` | 6.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_src_pages_packages_kujb1_js.js |
| `hub/scripts/_dump_src_public_packagesEngine_js.js` | 24.9 KB | exports: clearActivePackageMemory, clearCustomVehicleDropdown, syncPackagesVehicles | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_dump_src_public_packagesEngine_js.js |
| `hub/scripts/_enable_global_html_stickto.mjs` | 12.7 KB | exports: StickToSide, StickToMode, StickToConfig, attachStickToTarget, syncDeclarativeStickToAttributes, EcmdStickToProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_enable_global_html_stickto.mjs |
| `hub/scripts/_enforce_4way_parity_skill.mjs` | 4.4 KB | exports: ECMD_STRICT_4WAY_SKILL | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_enforce_4way_parity_skill.mjs |
| `hub/scripts/_enforce_theme_group_important_unset_guard.mjs` | 4.0 KB | exports: stripCssPropertyWrapper, normCssVal | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_enforce_theme_group_important_unset_guard.mjs |
| `hub/scripts/_ensure_auto_paint_profile_visible.mjs` | 3.3 KB | exports: loadAttributeProfilesStore | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_ensure_auto_paint_profile_visible.mjs |
| `hub/scripts/_finish_routes_and_results_card.mjs` | 6.0 KB | exports: PowerShellResultsRecord, EcmdPowerShellResultsCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_finish_routes_and_results_card.mjs |
| `hub/scripts/_finish_wire_packages.mjs` | 11.0 KB | exports: EcmdDeviceGlobalContext | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_finish_wire_packages.mjs |
| `hub/scripts/_fix_3_tests_and_boot_sync.mjs` | 14.5 KB | exports: ECMD_SIDEBAR_BOOT_PROMPT | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_3_tests_and_boot_sync.mjs |
| `hub/scripts/_fix_adjacent_jsx_routes.mjs` | 1.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_adjacent_jsx_routes.mjs |
| `hub/scripts/_fix_ai_mirror_push.mjs` | 2.1 KB | exports: runGit | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_ai_mirror_push.mjs |
| `hub/scripts/_fix_auth_3_ts_errors.mjs` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auth_3_ts_errors.mjs |
| `hub/scripts/_fix_auth_lines_270_273.mjs` | 850 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auth_lines_270_273.mjs |
| `hub/scripts/_fix_auth_login_data.mjs` | 822 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auth_login_data.mjs |
| `hub/scripts/_fix_auto_paint_group_types.mjs` | 7.8 KB | exports: localHexToHsl, localHslToHex, LocalPaintColorSlider, PaintColorPopupPicker | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auto_paint_group_types.mjs |
| `hub/scripts/_fix_auto_paint_profile_desc.mjs` | 550 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auto_paint_profile_desc.mjs |
| `hub/scripts/_fix_auto_paint_profile_shape.mjs` | 1.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auto_paint_profile_shape.mjs |
| `hub/scripts/_fix_auto_paint_ternary_jsx.mjs` | 1.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_auto_paint_ternary_jsx.mjs |
| `hub/scripts/_fix_autopaint_845.mjs` | 2.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_autopaint_845.mjs |
| `hub/scripts/_fix_autopaint_canvas_jsx.mjs` | 1.9 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_autopaint_canvas_jsx.mjs |
| `hub/scripts/_fix_autopaint_close_paren.mjs` | 584 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_autopaint_close_paren.mjs |
| `hub/scripts/_fix_autopaint_font_prop.mjs` | 567 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_autopaint_font_prop.mjs |
| `hub/scripts/_fix_autopaint_line935.mjs` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_autopaint_line935.mjs |
| `hub/scripts/_fix_autopaint_lineheight_name.mjs` | 479 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_autopaint_lineheight_name.mjs |
| `hub/scripts/_fix_blueprint_and_read_auth.mjs` | 6.9 KB | exports: BlueprintNode, serializeDomSubtree, captureCanvasBlueprints | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_blueprint_and_read_auth.mjs |
| `hub/scripts/_fix_boot_prompt_quotes.mjs` | 1.7 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_boot_prompt_quotes.mjs |
| `hub/scripts/_fix_boot_prompt.mjs` | 2.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_boot_prompt.mjs |
| `hub/scripts/_fix_both_tests_clean.mjs` | 3.7 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_both_tests_clean.mjs |
| `hub/scripts/_fix_brushed_steel_lock_prop.mjs` | 3.5 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_brushed_steel_lock_prop.mjs |
| `hub/scripts/_fix_cms_ts_and_route.mjs` | 4.9 KB | exports: parseRfc4180, serializeRfc4180, attachEcmdCmsMiddleware | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_cms_ts_and_route.mjs |
| `hub/scripts/_fix_copy_ref.mjs` | 667 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_copy_ref.mjs |
| `hub/scripts/_fix_corner_radius_300px.mjs` | 2.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_corner_radius_300px.mjs |
| `hub/scripts/_fix_csv_enametoolong.mjs` | 7.9 KB | exports: extractBridgeKey, runSqlHttp, parseCsv, sqlLit, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_csv_enametoolong.mjs |
| `hub/scripts/_fix_enabled_groups_category.mjs` | 1.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_enabled_groups_category.mjs |
| `hub/scripts/_fix_exact_3_lines.mjs` | 3.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_exact_3_lines.mjs |
| `hub/scripts/_fix_final_2_clean.mjs` | 2.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_final_2_clean.mjs |
| `hub/scripts/_fix_final_2_tests_now.mjs` | 2.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_final_2_tests_now.mjs |
| `hub/scripts/_fix_final_2_tests.mjs` | 2.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_final_2_tests.mjs |
| `hub/scripts/_fix_floating_groups_full_editor.mjs` | 7.8 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_floating_groups_full_editor.mjs |
| `hub/scripts/_fix_font_picker_regex.mjs` | 445 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_font_picker_regex.mjs |
| `hub/scripts/_fix_group_category_jsx.mjs` | 3.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_group_category_jsx.mjs |
| `hub/scripts/_fix_groups_var_name.mjs` | 2.9 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_groups_var_name.mjs |
| `hub/scripts/_fix_html_video_lookup.mjs` | 2.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_html_video_lookup.mjs |
| `hub/scripts/_fix_last_1_test.mjs` | 1.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_last_1_test.mjs |
| `hub/scripts/_fix_last_2_lines.mjs` | 2.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_last_2_lines.mjs |
| `hub/scripts/_fix_leftover_noticeEl.mjs` | 614 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_leftover_noticeEl.mjs |
| `hub/scripts/_fix_line112.mjs` | 535 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_line112.mjs |
| `hub/scripts/_fix_line114.mjs` | 512 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_line114.mjs |
| `hub/scripts/_fix_metal_btn_label.mjs` | 1.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_btn_label.mjs |
| `hub/scripts/_fix_metal_btn_stretch.mjs` | 19.6 KB | exports: AlloyFinishPreset, EcmdBrushedMetalButtonProps, ALLOY_FINISH_PRESETS, EcmdBrushedMetalButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_btn_stretch.mjs |
| `hub/scripts/_fix_metal_btn_ts.mjs` | 1.8 KB | exports: EcmdBrushedMetalButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_btn_ts.mjs |
| `hub/scripts/_fix_metal_popup_exact_optional.mjs` | 2.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_popup_exact_optional.mjs |
| `hub/scripts/_fix_metal_preset_and_bevel.mjs` | 17.3 KB | exports: MetalFinishPreset, EcmdBrushedMetalSurfaceProps, METAL_FINISH_PRESETS, EcmdBrushedMetalSurface, EcmdBrushedMetalStudioControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_preset_and_bevel.mjs |
| `hub/scripts/_fix_metal_reg_name.mjs` | 516 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_reg_name.mjs |
| `hub/scripts/_fix_metal_register_fn.mjs` | 509 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_metal_register_fn.mjs |
| `hub/scripts/_fix_modal_shell_and_scrap_old_wi.mjs` | 4.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_modal_shell_and_scrap_old_wi.mjs |
| `hub/scripts/_fix_modal_shell_event_open.mjs` | 3.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_modal_shell_event_open.mjs |
| `hub/scripts/_fix_msb_ts4111.mjs` | 503 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_msb_ts4111.mjs |
| `hub/scripts/_fix_packages_and_ssr.mjs` | 14.2 KB | exports: DetailScope, ServicePackageRow, PackagesPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_packages_and_ssr.mjs |
| `hub/scripts/_fix_preview_and_inspect_ctrl.mjs` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_preview_and_inspect_ctrl.mjs |
| `hub/scripts/_fix_preview_images_and_percent_btn.mjs` | 35.8 KB | exports: EcmdBrushedSteelButton, WixVehicleSizeId, WixDetailType, WhatsIncludedRow, resolveWixMediaUrl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_preview_images_and_percent_btn.mjs |
| `hub/scripts/_fix_preview_text_and_micro_boxes.mjs` | 10.8 KB | exports: EcmdSupabaseMicroBoxes | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_preview_text_and_micro_boxes.mjs |
| `hub/scripts/_fix_psbox_syntax.mjs` | 1.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_psbox_syntax.mjs |
| `hub/scripts/_fix_remaining_3_tests.mjs` | 5.2 KB | exports: readSrc | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_remaining_3_tests.mjs |
| `hub/scripts/_fix_routes_and_copy_card.mjs` | 5.6 KB | exports: PowerShellResultsPayload, EcmdPowerShellResultsCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_routes_and_copy_card.mjs |
| `hub/scripts/_fix_sec_and_inspect_routes.mjs` | 673 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_sec_and_inspect_routes.mjs |
| `hub/scripts/_fix_shell_hex_ts.mjs` | 1.5 KB | exports: hexToRgba | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_shell_hex_ts.mjs |
| `hub/scripts/_fix_shell_id_and_scrap_dom_wi.mjs` | 5.1 KB | exports: EcmdModalShellProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_shell_id_and_scrap_dom_wi.mjs |
| `hub/scripts/_fix_shell_popup_inputs.mjs` | 23.8 KB | exports: emitPopupValue, clampPopupBox, loadPopupUI, savePopupUI, useGroupsStyleWindow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_shell_popup_inputs.mjs |
| `hub/scripts/_fix_sidemenu_and_pkg_init.mjs` | 1.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_sidemenu_and_pkg_init.mjs |
| `hub/scripts/_fix_steel_button_rigid_motion_and_engrave.mjs` | 6.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_steel_button_rigid_motion_and_engrave.mjs |
| `hub/scripts/_fix_steel_radius_and_hover_lock.mjs` | 5.8 KB | exports: MetalButtonBehaviorGlowPopupConfig, ResolvedMetalGroupProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_steel_radius_and_hover_lock.mjs |
| `hub/scripts/_fix_stick_to_ts.mjs` | 5.5 KB | exports: StickToSide, StickToMode, StickToConfig, attachStickToTarget, EcmdStickToProps, EcmdStickTo | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_stick_to_ts.mjs |
| `hub/scripts/_fix_studio_unknown_element.mjs` | 2.8 KB | exports: isStaticPlasmicDesignCanvas | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_studio_unknown_element.mjs |
| `hub/scripts/_fix_surface_radius_and_button_font.mjs` | 4.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_surface_radius_and_button_font.mjs |
| `hub/scripts/_fix_test_imports_clean.mjs` | 1.7 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_test_imports_clean.mjs |
| `hub/scripts/_fix_ts4111_steel_button.mjs` | 647 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_ts4111_steel_button.mjs |
| `hub/scripts/_fix_ts5076_line_height.mjs` | 815 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_ts5076_line_height.mjs |
| `hub/scripts/_fix_tsc_and_sync.mjs` | 1.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_tsc_and_sync.mjs |
| `hub/scripts/_fix_unmount_var.mjs` | 1.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_unmount_var.mjs |
| `hub/scripts/_fix_wi_auto_columns_stretch.mjs` | 3.8 KB | exports: syncWhatsIncludedFlexAndNotice | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_wi_auto_columns_stretch.mjs |
| `hub/scripts/_fix_wi_end_to_end.mjs` | 17.3 KB | exports: WhatsIncludedRow, ActiveWhatsIncludedPayload, loadWhatsIncludedData, syncWhatsIncludedFlexAndNotice, applyPendingWhatsIncludedDom, openWhatsIncludedModal | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_wi_end_to_end.mjs |
| `hub/scripts/_fix_wi_flex_and_classic_notice.mjs` | 3.6 KB | exports: syncWhatsIncludedFlexAndNotice | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_fix_wi_flex_and_classic_notice.mjs |
| `hub/scripts/_force_mount_ps_box.mjs` | 6.9 KB | exports: PsErrorsPayload, PsErrorsOnlyBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_force_mount_ps_box.mjs |
| `hub/scripts/_guard_sec_ssr.mjs` | 633 B | exports: readSupabaseSnapshot | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_guard_sec_ssr.mjs |
| `hub/scripts/_header_copy_and_autoclean.mjs` | 2.7 KB | exports: handleHeaderCopyErrors | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_header_copy_and_autoclean.mjs |
| `hub/scripts/_inspect_113_and_sec.mjs` | 880 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_113_and_sec.mjs |
| `hub/scripts/_inspect_3_tests.mjs` | 993 B | exports: showContext | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_3_tests.mjs |
| `hub/scripts/_inspect_4way_sync.mjs` | 2.1 KB | exports: listScripts | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_4way_sync.mjs |
| `hub/scripts/_inspect_and_mount_ps_ui.mjs` | 7.2 KB | exports: PsResultsData, copyLatestPsOutput, PsErrorsOnlyBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_and_mount_ps_ui.mjs |
| `hub/scripts/_inspect_autopaint_845.mjs` | 636 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_autopaint_845.mjs |
| `hub/scripts/_inspect_dynamic_repeater.mjs` | 630 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_dynamic_repeater.mjs |
| `hub/scripts/_inspect_matcher_and_csv_import.mjs` | 474 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_matcher_and_csv_import.mjs |
| `hub/scripts/_inspect_modal_shell_open.mjs` | 440 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_modal_shell_open.mjs |
| `hub/scripts/_inspect_preview_and_ctrl.mjs` | 897 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_preview_and_ctrl.mjs |
| `hub/scripts/_inspect_vite_and_routes.mjs` | 970 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_inspect_vite_and_routes.mjs |
| `hub/scripts/_install_4way_sync.mjs` | 17.3 KB | exports: escapeSql, run, runSqlSafe, computeNextTurnCode, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_install_4way_sync.mjs |
| `hub/scripts/_install_arch_index.mjs` | 16.8 KB | exports: EcmdArchitectureIndexPanel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_install_arch_index.mjs |
| `hub/scripts/_keep_notice_text.mjs` | 706 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_keep_notice_text.mjs |
| `hub/scripts/_latest_canvas_blueprint.json` | 6.8 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_latest_canvas_blueprint.json |
| `hub/scripts/_lock_hover_lift_brushed_steel.mjs` | 2.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_lock_hover_lift_brushed_steel.mjs |
| `hub/scripts/_match_dark_theme_security.mjs` | 28.2 KB | exports: SecurityPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_match_dark_theme_security.mjs |
| `hub/scripts/_match_groups_window_in_shell.mjs` | 23.4 KB | exports: clampPopupBox, loadPopupUI, savePopupUI, useGroupsStyleWindow, renderGroupsFloatingWindow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_match_groups_window_in_shell.mjs |
| `hub/scripts/_mount_compact_micro_boxes.mjs` | 5.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_mount_compact_micro_boxes.mjs |
| `hub/scripts/_mount_errors_panels_safe.mjs` | 5.0 KB | exports: walkTsx | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_mount_errors_panels_safe.mjs |
| `hub/scripts/_mount_in_route_component.mjs` | 1.6 KB | exports: ErrorsPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_mount_in_route_component.mjs |
| `hub/scripts/_mount_ps_box_root.mjs` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_mount_ps_box_root.mjs |
| `hub/scripts/_mount_ps_box_visible.mjs` | 5.1 KB | exports: PsErrorsOnlyRecord, PsErrorsOnlyBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_mount_ps_box_visible.mjs |
| `hub/scripts/_mount_ps_errors_box.mjs` | 5.6 KB | exports: PsErrorsOnlyBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_mount_ps_errors_box.mjs |
| `hub/scripts/_move_bootup_to_errors_and_fix_pages.mjs` | 14.4 KB | exports: TWO_WINDOW_BOOTUP_PROTOCOL, EcmdWorkflowTwoWindowCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_move_bootup_to_errors_and_fix_pages.mjs |
| `hub/scripts/_polish_tests_and_supabase_snap.mjs` | 4.7 KB | exports: buildRichLocalSupabaseSnapshot | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_polish_tests_and_supabase_snap.mjs |
| `hub/scripts/_prefix_component_display_names.mjs` | 1.4 KB | exports: updateDisplayNameForComponent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_prefix_component_display_names.mjs |
| `hub/scripts/_prune_deleted_component_tests.mjs` | 2.3 KB | exports: removeItBlocksMatching | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_prune_deleted_component_tests.mjs |
| `hub/scripts/_prune_errors_stale.mjs` | 1.9 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_prune_errors_stale.mjs |
| `hub/scripts/_prune_removed_component_diags.mjs` | 1.3 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_prune_removed_component_diags.mjs |
| `hub/scripts/_ps_output_box_and_tests.mjs` | 6.5 KB | exports: EcmdDedicatedPsOutputBox, loadPs, copyPs | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_ps_output_box_and_tests.mjs |
| `hub/scripts/_read_and_mount_ps_box.mjs` | 6.1 KB | exports: copyPowerShellErrorsText, PsOnlyOutputPanel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_read_and_mount_ps_box.mjs |
| `hub/scripts/_read_auth_and_supabase.mjs` | 325 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_read_auth_and_supabase.mjs |
| `hub/scripts/_read_full_repeater_and_engine.mjs` | 824 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_read_full_repeater_and_engine.mjs |
| `hub/scripts/_read_remaining_engine.mjs` | 375 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_read_remaining_engine.mjs |
| `hub/scripts/_recover_variants_children_slot.mjs` | 1.4 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_recover_variants_children_slot.mjs |
| `hub/scripts/_refactor_groups_multi_window.mjs` | 28.6 KB | exports: EcmdFloatingGroupWindowProps, EcmdFloatingGroupWindow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_refactor_groups_multi_window.mjs |
| `hub/scripts/_register_lock_prop_plasmic.mjs` | 2.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_register_lock_prop_plasmic.mjs |
| `hub/scripts/_register_stick_to.mjs` | 2.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_register_stick_to.mjs |
| `hub/scripts/_register_tanstack_cms_route.mjs` | 3.4 KB | exports: Route, FileRoutesByFullPath, FileRoutesByTo, FileRoutesById, RootRouteChildren | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_register_tanstack_cms_route.mjs |
| `hub/scripts/_remove_11_components.mjs` | 3.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_remove_11_components.mjs |
| `hub/scripts/_remove_empty_describe.mjs` | 1.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_remove_empty_describe.mjs |
| `hub/scripts/_remove_variants_autotext.mjs` | 4.7 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_remove_variants_autotext.mjs |
| `hub/scripts/_rename_container_variants.mjs` | 1.7 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_rename_container_variants.mjs |
| `hub/scripts/_repair_boot_prompt_clean.mjs` | 3.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_repair_boot_prompt_clean.mjs |
| `hub/scripts/_repair_shebang_and_tsc.mjs` | 3.6 KB | exports: startPackagesDomEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_repair_shebang_and_tsc.mjs |
| `hub/scripts/_restore_clean_bootprompt.mjs` | 1.2 KB | exports: ECMD_ARCH_INDEX_BOOT_NOTE | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_restore_clean_bootprompt.mjs |
| `hub/scripts/_save_router_map_and_fix_msb_video.mjs` | 17.6 KB | exports: ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_OVERLAY_BOXES, ECMD_WIX_PAGES, WixRouteDefinition, ECMD_WIX_ROUTE_MAP, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_save_router_map_and_fix_msb_video.mjs |
| `hub/scripts/_scaffold_packages_route.mjs` | 14.9 KB | exports: DetailScope, ServicePackageRow, PackagesPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_scaffold_packages_route.mjs |
| `hub/scripts/_scaffold_security_page.mjs` | 11.5 KB | exports: SecurityPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_scaffold_security_page.mjs |
| `hub/scripts/_scout_msb_and_videos.mjs` | 1.6 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_scout_msb_and_videos.mjs |
| `hub/scripts/_security_final_tabs.mjs` | 25.2 KB | exports: SecurityPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_security_final_tabs.mjs |
| `hub/scripts/_setup_sitewide_caution_audit.mjs` | 7.3 KB | exports: runSiteWideCautionAudit | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_setup_sitewide_caution_audit.mjs |
| `hub/scripts/_show_3_assertions.mjs` | 689 B | exports: showRange | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_show_3_assertions.mjs |
| `hub/scripts/_single_pass_ps_tab_and_box.mjs` | 6.3 KB | exports: PsErrorBoxData, PsErrorsOnlyBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_single_pass_ps_tab_and_box.mjs |
| `hub/scripts/_stickto_autoprop_and_dropdown_builder.mjs` | 23.3 KB | exports: StickToSide, StickToMode, StickToConfig, normalizeStickSide, normalizeStickMode, parseStickShorthand | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_stickto_autoprop_and_dropdown_builder.mjs |
| `hub/scripts/_stretch_steel_button.mjs` | 8.5 KB | exports: EcmdBrushedSteelButtonProps, EcmdBrushedSteelButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_stretch_steel_button.mjs |
| `hub/scripts/_strip_auth_diag.mjs` | 1.1 KB | exports: pruneArr | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_strip_auth_diag.mjs |
| `hub/scripts/_strip_pkg_repeater_diag.mjs` | 1.1 KB | exports: pruneArr | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_strip_pkg_repeater_diag.mjs |
| `hub/scripts/_sync_auth_from_blueprint.mjs` | 35.9 KB | exports: ECMD_AUTH_LOGO_DATA_URI, EcmdAuthModalControllerProps, EcmdAuthModalController | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_sync_auth_from_blueprint.mjs |
| `hub/scripts/_sync_metal_button_group_upgrades.mjs` | 2.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_sync_metal_button_group_upgrades.mjs |
| `hub/scripts/_unify_metal_buttons.mjs` | 34.3 KB | exports: MetalButtonGrainStyle, MetalButtonFinishPreset, MetalButtonFinishPopupConfig, EcmdButtonMode, EcmdBrushedSteelButtonProps, EcmdBrushedSteelButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_unify_metal_buttons.mjs |
| `hub/scripts/_unlock_button_radius_300px.mjs` | 1.8 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_unlock_button_radius_300px.mjs |
| `hub/scripts/_unlock_variants_design_tools.mjs` | 3.5 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_unlock_variants_design_tools.mjs |
| `hub/scripts/_update_security_57_and_pw.mjs` | 18.3 KB | exports: SecurityPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_update_security_57_and_pw.mjs |
| `hub/scripts/_update_wi_cleanup.mjs` | 1.5 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_update_wi_cleanup.mjs |
| `hub/scripts/_update_workflow_bootup.mjs` | 7.9 KB | exports: TWO_WINDOW_BOOTUP_PROTOCOL, EcmdWorkflowTwoWindowCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_update_workflow_bootup.mjs |
| `hub/scripts/_update_wpm_bootup_rule.mjs` | 4.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_update_wpm_bootup_rule.mjs |
| `hub/scripts/_upgrade_alloy_engraving_and_icons.mjs` | 112.0 KB | exports: ButtonClickSelectionMode, MetalButtonFinishPreset, MetalButtonGrainStyle, MetalButtonMountingMode, MetalButtonContentMode, MetalButtonHoverDirection | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_alloy_engraving_and_icons.mjs |
| `hub/scripts/_upgrade_auto_paint_v2_chalk_and_sliders.mjs` | 80.2 KB | exports: AutoPaintPresetKey, AutoBezelMode, AutoPaintFinishPopupConfig, AutoPaintBezelPopupConfig, AutoPaintLightingPopupConfig, AUTO_PAINT_PRESETS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_auto_paint_v2_chalk_and_sliders.mjs |
| `hub/scripts/_upgrade_brushed_metal_surface_and_group.mjs` | 42.8 KB | exports: MetalFinishPreset, EcmdBrushedMetalSurfaceProps, METAL_FINISH_PRESETS, EcmdBrushedMetalSurface | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_brushed_metal_surface_and_group.mjs |
| `hub/scripts/_upgrade_cms_excel_studio.mjs` | 96.0 KB | exports: CmsStudio | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_cms_excel_studio.mjs |
| `hub/scripts/_upgrade_container_variants_wix_msb.mjs` | 17.8 KB | exports: MsbTransitionType, MsbTransitionDirection, VariantSlotId, ALL_VARIANT_SLOT_IDS, VariantStateDef, VariantsConfigPayload | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_container_variants_wix_msb.mjs |
| `hub/scripts/_upgrade_dynamic_csv_repeater.mjs` | 29.2 KB | exports: parseRfc4180Csv, fetchLocalServicePackagesCsv, mergeSupabaseAndCsvPackages, parsePackageLevelOrder | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_dynamic_csv_repeater.mjs |
| `hub/scripts/_upgrade_shell_draggable_popups.mjs` | 16.5 KB | exports: EcmdShellPositionPopupControl, EcmdShellCardFramePopupControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_shell_draggable_popups.mjs |
| `hub/scripts/_upgrade_steel_and_metal_buttons.mjs` | 43.6 KB | exports: EcmdButtonMode, SteelFinishPreset, EcmdBrushedSteelButtonProps, EcmdBrushedSteelButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_steel_and_metal_buttons.mjs |
| `hub/scripts/_upgrade_wi_preload_before_paint.mjs` | 4.3 KB | exports: applyPendingWhatsIncludedDom, startWhatsIncludedDomEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_wi_preload_before_paint.mjs |
| `hub/scripts/_upgrade_zero_wait_bundles.mjs` | 20.8 KB | exports: TWO_WINDOW_BOOTUP_PROTOCOL, EcmdWorkflowTwoWindowCard, EcmdArchitectureIndexPanel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_upgrade_zero_wait_bundles.mjs |
| `hub/scripts/_variants_start_single_state.mjs` | 2.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_variants_start_single_state.mjs |
| `hub/scripts/_wire_all_auto_paint_group_attrs.mjs` | 11.0 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_all_auto_paint_group_attrs.mjs |
| `hub/scripts/_wire_alloy_into_metal_group_and_plasmic.mjs` | 59.8 KB | exports: METAL_BUTTON_PROFILE_ID, METAL_THEME_SYNC_EVENT, MetalButtonPaletteSlice, MetalButtonGroupConfig, ActiveMetalThemeGroupEntry, ActiveMetalThemeRegistry | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_alloy_into_metal_group_and_plasmic.mjs |
| `hub/scripts/_wire_canvas_blueprint_sync.mjs` | 9.4 KB | exports: BlueprintNode, serializeDomSubtree, captureCanvasBlueprints | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_canvas_blueprint_sync.mjs |
| `hub/scripts/_wire_caution_bootup.mjs` | 853 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_caution_bootup.mjs |
| `hub/scripts/_wire_cms_tab_nav.mjs` | 6.2 KB | exports: walkTsx | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_cms_tab_nav.mjs |
| `hub/scripts/_wire_drive_and_supabase_visuals.mjs` | 19.5 KB | exports: SupabaseTableStat, SupabaseTurnRow, SupabaseVisualSnapshot, EcmdSupabaseVisualPanel, Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_drive_and_supabase_visuals.mjs |
| `hub/scripts/_wire_plasmic_packages_engine.mjs` | 36.4 KB | exports: EcmdBrushedSteelButtonProps, EcmdBrushedSteelButton, WixVehicleSizeId, WixDetailType, WhatsIncludedRow, resolveWixMediaUrl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_plasmic_packages_engine.mjs |
| `hub/scripts/_wire_security_route.mjs` | 2.0 KB | exports: Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_security_route.mjs |
| `hub/scripts/_wire_whats_included_live.mjs` | 14.0 KB | exports: WhatsIncludedRow, ActiveWhatsIncludedPayload, loadWhatsIncludedData, openWhatsIncludedModal, startWhatsIncludedDomEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wire_whats_included_live.mjs |
| `hub/scripts/_wpm_inclusion_info.mjs` | 32.4 KB | exports: WhatsIncludedRow, ActiveWhatsIncludedPayload, WhatsIncludedStepItem, loadWhatsIncludedData, resolveWixVideoUrls, syncWhatsIncludedFlexAndNotice | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_wpm_inclusion_info.mjs |
| `hub/scripts/_write_clean_boot_prompt.mjs` | 2.6 KB | exports: ECMD_SIDEBAR_BOOT_PROMPT | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_write_clean_boot_prompt.mjs |
| `hub/scripts/_write_clean_packages.mjs` | 13.5 KB | exports: DetailScope, ServicePackageRow, PackagesPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/_write_clean_packages.mjs |
| `hub/scripts/archive-wix-vault.mjs` | 9.9 KB | exports: runSql, escapeSql, getCategory, getDescription, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/archive-wix-vault.mjs |
| `hub/scripts/cms-dev-api.d.mts` | 293 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/cms-dev-api.d.mts |
| `hub/scripts/cms-dev-api.mjs` | 5.8 KB | exports: parseRfc4180, serializeRfc4180, attachEcmdCmsMiddleware | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/cms-dev-api.mjs |
| `hub/scripts/diagnose-preview.ps1` | 3.0 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/diagnose-preview.ps1 |
| `hub/scripts/ecmd-caution-audit.mjs` | 5.1 KB | exports: runSiteWideCautionAudit | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/ecmd-caution-audit.mjs |
| `hub/scripts/ecmd-sql.mjs` | 440 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/ecmd-sql.mjs |
| `hub/scripts/ensure-gh-pages-workflow.mjs` | 1.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/ensure-gh-pages-workflow.mjs |
| `hub/scripts/fix-plasmic-shorthands.mjs` | 2.1 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/fix-plasmic-shorthands.mjs |
| `hub/scripts/generate-architecture-index.mjs` | 9.8 KB | exports: classifyFileDomain, classifyTableDomain, walkFiles, extractExports, extractTables | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/generate-architecture-index.mjs |
| `hub/scripts/inspect-repeater-and-root.ps1` | 309 B | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/inspect-repeater-and-root.ps1 |
| `hub/scripts/inspect-repeater-impl.ps1` | 616 B | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/inspect-repeater-impl.ps1 |
| `hub/scripts/ps-scout.ps1` | 4.0 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/ps-scout.ps1 |
| `hub/scripts/run-ps-logged.ps1` | 2.1 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/run-ps-logged.ps1 |
| `hub/scripts/sync-4way.mjs` | 5.0 KB | exports: escapeSql, runSqlSafe, computeNextTurnCode, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/sync-4way.mjs |
| `hub/scripts/sync-csv-catalog.mjs` | 7.0 KB | exports: extractBridgeKey, runSqlHttp, parseCsv, sqlLit, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/sync-csv-catalog.mjs |
| `hub/scripts/sync-drive-bundles.mjs` | 3.8 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/sync-drive-bundles.mjs |
| `hub/scripts/sync-plasmic-hydration.mjs` | 4.3 KB | exports: escapeSql, run | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/sync-plasmic-hydration.mjs |
| `hub/scripts/sync-wix-vault.mjs` | 12.9 KB | exports: runSql, escapeSql, getCategory, getDescription, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/sync-wix-vault.mjs |
| `hub/scripts/update-pen-runner.mjs` | 8.2 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/scripts/update-pen-runner.mjs |
| `hub/src/client.tsx` | 4.1 KB | exports: ECMD_PLASMIC_HOST_ROOT_ID, BENIGN_RESIZE_OBSERVER_ERROR_RE, isBenignResizeObserverError, installBenignResizeObserverErrorGuard, isPlasmicHostPathname, mountPlasmicHostClientOnly | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/client.tsx |
| `hub/src/cms-dev-api.d.ts` | 264 B | exports: attachEcmdCmsMiddleware | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/cms-dev-api.d.ts |
| `hub/src/components/booking-hq/index.ts` | 1 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/booking-hq/index.ts |
| `hub/src/components/dock/HqDockPrimitives.tsx` | 7.4 KB | exports: HqDockRailProps, HqDockRail, HqDockIconButtonProps, HqDockIconButton, HqSlideOutDrawerProps, HqSlideOutDrawer | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/dock/HqDockPrimitives.tsx |
| `hub/src/components/dock/index.ts` | 37 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/dock/index.ts |
| `hub/src/components/EcmdArchitectureIndexPanel.tsx` | 14.3 KB | exports: EcmdArchitectureIndexPanel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdArchitectureIndexPanel.tsx |
| `hub/src/components/EcmdAttributeProfilesModal.tsx` | 29.8 KB | exports: CoreAttributeKey, MappedGroupPropKey, CoreAttributeDef, CORE_STYLE_ATTRIBUTES, AttributeProfile, AttributeProfilesStore | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdAttributeProfilesModal.tsx |
| `hub/src/components/EcmdAuthModalController.tsx` | 28.8 KB | exports: ECMD_AUTH_LOGO_DATA_URI, EcmdAuthModalControllerProps, EcmdAuthModalController | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdAuthModalController.tsx |
| `hub/src/components/EcmdAutomotivePaintPopupControls.tsx` | 27.6 KB | exports: AutoPaintPresetKey, AutoBezelMode, AutoPaintFinishPopupConfig, AutoPaintBezelPopupConfig, AutoPaintLightingPopupConfig, AUTO_PAINT_PRESETS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdAutomotivePaintPopupControls.tsx |
| `hub/src/components/EcmdAutomotivePaintSurface.tsx` | 26.2 KB | exports: EcmdAutomotivePaintSurfaceProps, hexToRgbTuple, sdRoundBoxWithGrad, AutoPaintRenderParams, renderAutomotiveSurfaceBuffer | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdAutomotivePaintSurface.tsx |
| `hub/src/components/EcmdAutomotivePaintThemeGroupSection.tsx` | 30.0 KB | exports: AUTO_PAINT_PROFILE_ID, AUTO_PAINT_GROUPS_EVENT, AutoPaintPaletteSlice, AutoPaintGroupConfig, ActiveAutoPaintThemeGroupEntry, publishActiveAutoPaintGroups | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdAutomotivePaintThemeGroupSection.tsx |
| `hub/src/components/EcmdBrushedMetalButton.tsx` | 598 B | exports: AlloyFinishPreset, EcmdBrushedMetalButtonProps, EcmdBrushedMetalButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdBrushedMetalButton.tsx |
| `hub/src/components/EcmdBrushedMetalSurface.tsx` | 32.9 KB | exports: MetalFinishPreset, EcmdBrushedMetalSurfaceProps, METAL_FINISH_PRESETS, EcmdBrushedMetalSurface | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdBrushedMetalSurface.tsx |
| `hub/src/components/EcmdBrushedSteelButton.tsx` | 50.7 KB | exports: EcmdButtonMode, ParsedAlloySvg, parseSanitizedSvg, EcmdBrushedSteelButtonProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdBrushedSteelButton.tsx |
| `hub/src/components/EcmdDeviceGlobalContext.tsx` | 10.5 KB | exports: EcmdDeviceGlobalContext | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdDeviceGlobalContext.tsx |
| `hub/src/components/EcmdDynamicGroupManager.tsx` | 272.0 KB | exports: GroupStateKey, SubGroupStateKey, GROUP_STATE_TABS, GroupStateThemeValues, GroupStateOverride, ThemeGroupBreakpointTarget | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdDynamicGroupManager.tsx |
| `hub/src/components/EcmdFloatingGroupWindow.tsx` | 8.4 KB | exports: EcmdFloatingGroupWindowProps, EcmdFloatingGroupWindow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdFloatingGroupWindow.tsx |
| `hub/src/components/EcmdHoverTooltip.tsx` | 6.5 KB | exports: EcmdHoverTooltipProps, EcmdHoverTooltip | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdHoverTooltip.tsx |
| `hub/src/components/EcmdMetalButtonPopupControls.tsx` | 69.4 KB | exports: ButtonClickSelectionMode, MetalButtonFinishPreset, MetalButtonGrainStyle, MetalButtonMountingMode, MetalButtonContentMode, MetalButtonHoverDirection | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdMetalButtonPopupControls.tsx |
| `hub/src/components/EcmdMetalButtonThemeGroupSection.tsx` | 57.9 KB | exports: METAL_BUTTON_PROFILE_ID, METAL_THEME_SYNC_EVENT, MetalButtonPaletteSlice, MetalButtonGroupConfig, ActiveMetalThemeGroupEntry, ActiveMetalThemeRegistry | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdMetalButtonThemeGroupSection.tsx |
| `hub/src/components/EcmdModalShell.tsx` | 21.5 KB | exports: ShellPlacementMode, ShellAnchorSide, ShellAnchorAlign, ShellGradientMode, ShellPositionConfig, ShellCardFrameConfig | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdModalShell.tsx |
| `hub/src/components/EcmdModalShellPopupControls.tsx` | 44.2 KB | exports: emitPopupValue, clampPopupBox, loadPopupUI, savePopupUI, useGroupsStyleWindow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdModalShellPopupControls.tsx |
| `hub/src/components/EcmdMsbContainer.tsx` | 16.2 KB | exports: setRememberedMsbState, MsbTransitionType, MsbTransitionDirection, VariantSlotId, ALL_VARIANT_SLOT_IDS, VariantStateDef | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdMsbContainer.tsx |
| `hub/src/components/EcmdPackagesRepeater.tsx` | 37.2 KB | exports: SCOPE_BUTTON_TEXT_PATTERNS, autoHealPackageScopeButtons, PackagesOrientation, ResponsivePackagesOrientation, MobilePackagesOrientation, TabletPackagesOrientation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdPackagesRepeater.tsx |
| `hub/src/components/EcmdPlasmicColorRow.tsx` | 97.7 KB | exports: PresetColorToken, GM3_COLOR_PRESETS, EcmdPlasmicColorRow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdPlasmicColorRow.tsx |
| `hub/src/components/EcmdPowerShellResultsCard.tsx` | 3.9 KB | exports: PowerShellResultsRecord, EcmdPowerShellResultsCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdPowerShellResultsCard.tsx |
| `hub/src/components/EcmdSideMenuController.tsx` | 25.1 KB | exports: SiteMenuButtonItem, DEFAULT_WIX_SITE_MENU_BUTTONS, EcmdSideMenuControllerProps, EcmdSideMenuController | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdSideMenuController.tsx |
| `hub/src/components/EcmdSpacingBoxControl.tsx` | 35.8 KB | exports: createSpacingControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdSpacingBoxControl.tsx |
| `hub/src/components/EcmdStickTo.tsx` | 1.8 KB | exports: EcmdStickToProps, EcmdStickTo | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdStickTo.tsx |
| `hub/src/components/EcmdStickToHelperModal.tsx` | 9.2 KB | exports: EcmdStickToHelperModal | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdStickToHelperModal.tsx |
| `hub/src/components/EcmdSupabaseMicroBoxes.tsx` | 3.7 KB | exports: EcmdSupabaseMicroBoxes | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdSupabaseMicroBoxes.tsx |
| `hub/src/components/EcmdSupabaseVisualPanel.tsx` | 10.0 KB | exports: SupabaseTableStat, SupabaseTurnRow, SupabaseVisualSnapshot, EcmdSupabaseVisualPanel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdSupabaseVisualPanel.tsx |
| `hub/src/components/EcmdTextShadowControl.tsx` | 21.2 KB | exports: EcmdTextShadowControlProps, EcmdTextShadowControl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdTextShadowControl.tsx |
| `hub/src/components/EcmdThemeGroupController.tsx` | 68.9 KB | exports: PresetTheme, EcmdThemeGroupControllerProps, buildFluidClampCss, wrapCssWithBreakpointMedia | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdThemeGroupController.tsx |
| `hub/src/components/EcmdThemeImage.tsx` | 2.1 KB | exports: ThemeKey, EcmdThemeImageProps, EcmdThemeImage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdThemeImage.tsx |
| `hub/src/components/EcmdThemeImagesTab.tsx` | 68.2 KB | exports: EcmdThemeImagesTabProps, EcmdThemeImagesTab | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdThemeImagesTab.tsx |
| `hub/src/components/EcmdThemeTokensTab.tsx` | 46.0 KB | exports: EcmdThemeTokensTabProps, countGroupsUsingToken, EcmdThemeTokensTab | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdThemeTokensTab.tsx |
| `hub/src/components/EcmdTokenBindingBar.tsx` | 16.6 KB | exports: EcmdTokenBindingContext, EcmdLinkedTokenPill, EcmdTokenPopoverSection | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdTokenBindingBar.tsx |
| `hub/src/components/EcmdVehicleDropdown.tsx` | 11.6 KB | exports: SizeInput, VehicleOptionItem, EcmdVehicleDropdownProps, EcmdVehicleDropdown | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdVehicleDropdown.tsx |
| `hub/src/components/EcmdWorkflowTwoWindowCard.tsx` | 6.4 KB | exports: TWO_WINDOW_BOOTUP_PROTOCOL, EcmdWorkflowTwoWindowCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/EcmdWorkflowTwoWindowCard.tsx |
| `hub/src/components/layout/AppHeader.tsx` | 11.2 KB | exports: AppHeader | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/layout/AppHeader.tsx |
| `hub/src/components/layout/nav-links.ts` | 222 B | exports: NAV_LINKS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/layout/nav-links.ts |
| `hub/src/components/layout/PageShell.tsx` | 895 B | exports: PageShell | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/layout/PageShell.tsx |
| `hub/src/components/PsErrorsOnlyBox.tsx` | 4.5 KB | exports: PsResultsData, copyLatestPsOutput, PsErrorsOnlyBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/PsErrorsOnlyBox.tsx |
| `hub/src/components/PsOnlyOutputPanel.tsx` | 7.2 KB | exports: PsPayload, formatPowerShellResultsText, fetchPowerShellResults, copyPowerShellErrorsText, PsOnlyOutputPanel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/PsOnlyOutputPanel.tsx |
| `hub/src/components/ui/accordion.tsx` | 2.0 KB | exports: Accordion, AccordionItem, AccordionTrigger, AccordionContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/accordion.tsx |
| `hub/src/components/ui/alert-dialog.tsx` | 4.2 KB | exports: AlertDialog, AlertDialogPortal, AlertDialogOverlay, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/alert-dialog.tsx |
| `hub/src/components/ui/alert.tsx` | 1.6 KB | exports: Alert, AlertTitle, AlertDescription | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/alert.tsx |
| `hub/src/components/ui/aspect-ratio.tsx` | 148 B | exports: AspectRatio | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/aspect-ratio.tsx |
| `hub/src/components/ui/avatar.tsx` | 1.4 KB | exports: Avatar, AvatarImage, AvatarFallback | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/avatar.tsx |
| `hub/src/components/ui/badge.tsx` | 1.1 KB | exports: BadgeProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/badge.tsx |
| `hub/src/components/ui/breadcrumb.tsx` | 2.8 KB | exports: Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/breadcrumb.tsx |
| `hub/src/components/ui/button.tsx` | 1.9 KB | exports: ButtonProps | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/button.tsx |
| `hub/src/components/ui/calendar.tsx` | 7.2 KB | exports: Calendar, CalendarDayButton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/calendar.tsx |
| `hub/src/components/ui/card.tsx` | 1.8 KB | exports: Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/card.tsx |
| `hub/src/components/ui/carousel.tsx` | 6.3 KB | exports: type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/carousel.tsx |
| `hub/src/components/ui/chart.tsx` | 10.6 KB | exports: ChartConfig | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/chart.tsx |
| `hub/src/components/ui/checkbox.tsx` | 1.0 KB | exports: Checkbox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/checkbox.tsx |
| `hub/src/components/ui/collapsible.tsx` | 346 B | exports: Collapsible, CollapsibleTrigger, CollapsibleContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/collapsible.tsx |
| `hub/src/components/ui/command.tsx` | 4.9 KB | exports: Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/command.tsx |
| `hub/src/components/ui/context-menu.tsx` | 7.4 KB | exports: ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioItem | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/context-menu.tsx |
| `hub/src/components/ui/dialog.tsx` | 3.7 KB | exports: Dialog, DialogPortal, DialogOverlay, DialogTrigger, DialogClose, DialogContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/dialog.tsx |
| `hub/src/components/ui/drawer.tsx` | 3.0 KB | exports: Drawer, DrawerPortal, DrawerOverlay, DrawerTrigger, DrawerClose, DrawerContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/drawer.tsx |
| `hub/src/components/ui/dropdown-menu.tsx` | 7.6 KB | exports: DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/dropdown-menu.tsx |
| `hub/src/components/ui/form.tsx` | 4.3 KB | exports: useFormField, Form, FormItem, FormLabel, FormControl, FormDescription | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/form.tsx |
| `hub/src/components/ui/hover-card.tsx` | 1.2 KB | exports: HoverCard, HoverCardTrigger, HoverCardContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/hover-card.tsx |
| `hub/src/components/ui/input-otp.tsx` | 2.3 KB | exports: InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/input-otp.tsx |
| `hub/src/components/ui/input.tsx` | 798 B | exports: Input | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/input.tsx |
| `hub/src/components/ui/label.tsx` | 737 B | exports: Label | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/label.tsx |
| `hub/src/components/ui/menubar.tsx` | 8.5 KB | exports: Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/menubar.tsx |
| `hub/src/components/ui/navigation-menu.tsx` | 5.1 KB | exports: navigationMenuTriggerStyle, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuContent, NavigationMenuTrigger | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/navigation-menu.tsx |
| `hub/src/components/ui/pagination.tsx` | 2.8 KB | exports: Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/pagination.tsx |
| `hub/src/components/ui/popover.tsx` | 1.4 KB | exports: Popover, PopoverTrigger, PopoverContent, PopoverAnchor | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/popover.tsx |
| `hub/src/components/ui/progress.tsx` | 806 B | exports: Progress | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/progress.tsx |
| `hub/src/components/ui/radio-group.tsx` | 1.4 KB | exports: RadioGroup, RadioGroupItem | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/radio-group.tsx |
| `hub/src/components/ui/resizable.tsx` | 1.6 KB | exports: ResizablePanelGroup, ResizablePanel, ResizableHandle | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/resizable.tsx |
| `hub/src/components/ui/scroll-area.tsx` | 1.6 KB | exports: ScrollArea, ScrollBar | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/scroll-area.tsx |
| `hub/src/components/ui/select.tsx` | 5.8 KB | exports: Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/select.tsx |
| `hub/src/components/ui/separator.tsx` | 747 B | exports: Separator | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/separator.tsx |
| `hub/src/components/ui/sheet.tsx` | 4.3 KB | exports: Sheet, SheetPortal, SheetOverlay, SheetTrigger, SheetClose, SheetContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/sheet.tsx |
| `hub/src/components/ui/sidebar.tsx` | 24.1 KB | exports: useSidebar | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/sidebar.tsx |
| `hub/src/components/ui/skeleton.tsx` | 246 B | exports: Skeleton | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/skeleton.tsx |
| `hub/src/components/ui/slider.tsx` | 1.0 KB | exports: Slider | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/slider.tsx |
| `hub/src/components/ui/sonner.tsx` | 757 B | exports: Toaster | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/sonner.tsx |
| `hub/src/components/ui/switch.tsx` | 1.2 KB | exports: Switch | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/switch.tsx |
| `hub/src/components/ui/table.tsx` | 2.8 KB | exports: Table, TableHeader, TableBody, TableFooter, TableHead, TableRow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/table.tsx |
| `hub/src/components/ui/tabs.tsx` | 1.9 KB | exports: Tabs, TabsList, TabsTrigger, TabsContent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/tabs.tsx |
| `hub/src/components/ui/textarea.tsx` | 698 B | exports: Textarea | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/textarea.tsx |
| `hub/src/components/ui/toggle-group.tsx` | 1.8 KB | exports: ToggleGroup, ToggleGroupItem | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/toggle-group.tsx |
| `hub/src/components/ui/toggle.tsx` | 1.5 KB | exports: Toggle, toggleVariants | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/toggle.tsx |
| `hub/src/components/ui/tooltip.tsx` | 1.3 KB | exports: Tooltip, TooltipTrigger, TooltipContent, TooltipProvider | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/components/ui/tooltip.tsx |
| `hub/src/engines/hqCalendar.ts` | 2.0 KB | exports: CalendarSlot, DaySchedule, buildHqWeekMatrix | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/engines/hqCalendar.ts |
| `hub/src/engines/profileEngine.ts` | 1.0 KB | exports: CrmSnapshot, fetchCrmSnapshot | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/engines/profileEngine.ts |
| `hub/src/engines/stateManager.ts` | 1.8 KB | exports: BookingDraftState, stateManager | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/engines/stateManager.ts |
| `hub/src/hooks/use-mobile.tsx` | 595 B | exports: useIsMobile | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/hooks/use-mobile.tsx |
| `hub/src/integrations/supabase/client.ts` | 2.3 KB | exports: SUPABASE_URL, BRIDGE_URL, BRIDGE_KEY, carbonBridge, carbonQuery, carbonInsert | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/integrations/supabase/client.ts |
| `hub/src/lib/ecmdBootPrompt.ts` | 10.5 KB | exports: ECMD_SIDEBAR_BOOT_PROMPT, ECMD_CARBON4_SKILL_ADDENDUM, ECMD_STRICT_4WAY_SKILL, ECMD_ARCH_INDEX_BOOT_NOTE | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdBootPrompt.ts |
| `hub/src/lib/ecmdCanvasBlueprintCapture.ts` | 3.6 KB | exports: BlueprintNode, serializeDomSubtree, captureCanvasBlueprints | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdCanvasBlueprintCapture.ts |
| `hub/src/lib/ecmdDiagnosticsStore.ts` | 20.8 KB | exports: CLIENT_DISMISS_STORAGE_KEY, DEFAULT_PASSIVE_STALE_MS, DEFAULT_CLEAR_STALE_MS, LiveDomEntryRecord, LiveDomStorePayload, DiagnosticsStorePayload | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdDiagnosticsStore.ts |
| `hub/src/lib/ecmdLiveComponentTelemetry.ts` | 36.9 KB | exports: ALLOWED_PLASMIC_TOKEN_TYPES, AllowedPlasmicTokenType, RuntimeErrorEntry, RuntimeErrorsStore, EcmdRegisteredComponentMeta, ECMD_REGISTERED_COMPONENTS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdLiveComponentTelemetry.ts |
| `hub/src/lib/ecmdPackageMatcher.ts` | 19.1 KB | exports: PackageLevelName, PackageDetailType, PackageScopeKey, PackageSubCategory, EcmdVehicleKey, EcmdServicePackageRow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdPackageMatcher.ts |
| `hub/src/lib/ecmdPackagesEngine.ts` | 1.1 KB | exports: startPackagesDomEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdPackagesEngine.ts |
| `hub/src/lib/ecmdPackagesEngineDom.ts` | 29.1 KB | exports: WixVehicleSizeId, WixDetailType, WhatsIncludedRow, resolveWixMediaUrl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdPackagesEngineDom.ts |
| `hub/src/lib/ecmdRootSizing.ts` | 3.9 KB | exports: ECMD_ROOT_SIZING_STYLE_ID, ECMD_ROOT_SIZING_CSS, ensureEcmdRootSizingStyles | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdRootSizing.ts |
| `hub/src/lib/ecmdRuntimeBoot.ts` | 1.7 KB | exports: installPlasmicHostTsrRouterGuard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdRuntimeBoot.ts |
| `hub/src/lib/ecmdServicePackagesCsvLoader.ts` | 7.0 KB | exports: ECMD_CMS_SYNC_CHANNEL, ECMD_CMS_STORAGE_PING, broadcastEcmdCmsUpdate, subscribeToEcmdCmsUpdates, parseRfc4180Csv, fetchLocalServicePackagesCsv | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdServicePackagesCsvLoader.ts |
| `hub/src/lib/ecmdStickTo.ts` | 12.4 KB | exports: StickToSide, StickToMode, StickToAlign, StickToConfig, normalizeStickSide, normalizeStickAlign | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdStickTo.ts |
| `hub/src/lib/ecmdThemeEngine.ts` | 139.7 KB | exports: ECMD_THEME_ASSETS_BUCKET, ThemeImageObjectFit, ThemeImageVariantConfig, ThemeImageGroup, DEFAULT_THEME_PALETTE_KEYS, DEFAULT_THEME_IMAGE_CLASS_TOKENS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdThemeEngine.ts |
| `hub/src/lib/ecmdWhatsIncludedEngine.ts` | 28.0 KB | exports: WhatsIncludedRow, ActiveWhatsIncludedPayload, WhatsIncludedStepItem, loadWhatsIncludedData, resolveWixVideoUrls, syncWhatsIncludedFlexAndNotice | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdWhatsIncludedEngine.ts |
| `hub/src/lib/ecmdWixRouterMap.ts` | 7.8 KB | exports: ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_OVERLAY_BOXES, ECMD_WIX_PAGES, WixRouteDefinition, ECMD_WIX_ROUTE_MAP, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/ecmdWixRouterMap.ts |
| `hub/src/lib/error-capture.ts` | 2.9 KB | exports: describeError, consumeLastCapturedError | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/error-capture.ts |
| `hub/src/lib/error-page.ts` | 1.4 KB | exports: renderErrorPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/error-page.ts |
| `hub/src/lib/lovable-error-reporting.ts` | 2.2 KB | exports: reportLovableError | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/lovable-error-reporting.ts |
| `hub/src/lib/mediaCms.ts` | 996 B | exports: DEFAULT_LOGO_PATH, getMediaUrl | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/mediaCms.ts |
| `hub/src/lib/useEcmdBreakpoint.ts` | 10.7 KB | exports: EcmdViewportMode, EcmdBreakpointState, getViewportWidthPx, classifyBreakpointFromWidth, computeEcmdBreakpointState, useEcmdBreakpoint | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/useEcmdBreakpoint.ts |
| `hub/src/lib/utils.ts` | 175 B | exports: cn | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/lib/utils.ts |
| `hub/src/pages/CmsStudio.tsx` | 98.3 KB | exports: CmsStudio | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/CmsStudio.tsx |
| `hub/src/pages/ecmd-brain.tsx` | 1.1 KB | exports: EcmdBrainLive | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/ecmd-brain.tsx |
| `hub/src/pages/EcmdBrainLive.tsx` | 1.1 KB | exports: EcmdBrainLive | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/EcmdBrainLive.tsx |
| `hub/src/pages/Errors.tsx` | 49.0 KB | exports: UnifiedErrorsPayload, Errors | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/Errors.tsx |
| `hub/src/pages/Homepage.tsx` | 3.5 KB | exports: Homepage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/Homepage.tsx |
| `hub/src/pages/PlasmicHost.tsx` | 446 B | exports: PlasmicHostPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/PlasmicHost.tsx |
| `hub/src/pages/SecurityPage.tsx` | 27.7 KB | exports: SecurityPage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/SecurityPage.tsx |
| `hub/src/pages/Workflow.tsx` | 23.5 KB | exports: Workflow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/pages/Workflow.tsx |
| `hub/src/plasmic-init.ts` | 75.0 KB | exports: PLASMIC | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/plasmic-init.ts |
| `hub/src/router.tsx` | 631 B | exports: getRouter | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/router.tsx |
| `hub/src/routes/__root.tsx` | 11.3 KB | exports: BENIGN_RESIZE_OBSERVER_ERROR_RE, isBenignResizeObserverError, ECMD_DEV_EARLY_ERROR_BRIDGE_SCRIPT, Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/__root.tsx |
| `hub/src/routes/cms.tsx` | 178 B | exports: Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/cms.tsx |
| `hub/src/routes/errors.tsx` | 392 B | exports: Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/errors.tsx |
| `hub/src/routes/index.tsx` | 178 B | exports: Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/index.tsx |
| `hub/src/routes/plasmic-host.tsx` | 1.0 KB | exports: ECMD_PLASMIC_HOST_ROOT_ID, Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/plasmic-host.tsx |
| `hub/src/routes/README.md` | 885 B | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/README.md |
| `hub/src/routes/security.tsx` | 192 B | exports: Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/security.tsx |
| `hub/src/routes/workflow.tsx` | 404 B | exports: Route | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routes/workflow.tsx |
| `hub/src/routeTree.gen.ts` | 4.7 KB | exports: FileRoutesByFullPath, FileRoutesByTo, FileRoutesById, FileRouteTypes, RootRouteChildren, routeTree | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/routeTree.gen.ts |
| `hub/src/server.ts` | 2.3 KB | exports: getServerEntry, normalizeCatastrophicSsrResponse, isH3SwallowedErrorBody | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/server.ts |
| `hub/src/start.ts` | 1.4 KB | exports: startInstance | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/start.ts |
| `hub/src/styles/ecmd-100dvh-layout.css` | 1003 B | Stylesheet | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/styles/ecmd-100dvh-layout.css |
| `hub/src/styles/ecmd-brushed-steel-button.css` | 7.0 KB | Stylesheet | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/styles/ecmd-brushed-steel-button.css |
| `hub/src/styles.css` | 6.7 KB | Stylesheet | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/styles.css |
| `hub/src/telemetryData.ts` | 124 B | exports: LIVE_SNAP | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/telemetryData.ts |
| `hub/src/test/alloy-metal-button.test.tsx` | 3.3 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/alloy-metal-button.test.tsx |
| `hub/src/test/app-routing.test.tsx` | 1.3 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/app-routing.test.tsx |
| `hub/src/test/automotive-paint-surface.test.tsx` | 3.0 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/automotive-paint-surface.test.tsx |
| `hub/src/test/brushed-metal-surface-alloy.test.tsx` | 4.0 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/brushed-metal-surface-alloy.test.tsx |
| `hub/src/test/duplicate-trigger-audit.test.ts` | 608 B | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/duplicate-trigger-audit.test.ts |
| `hub/src/test/ecmd-telemetry-breakpoint.test.tsx` | 19.5 KB | exports: setViewportWidth, BreakpointProbe | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/ecmd-telemetry-breakpoint.test.tsx |
| `hub/src/test/errors-page.test.tsx` | 21.3 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/errors-page.test.tsx |
| `hub/src/test/media-cms.test.ts` | 1.8 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/media-cms.test.ts |
| `hub/src/test/packages-matrix-engine.test.tsx` | 8.8 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/packages-matrix-engine.test.tsx |
| `hub/src/test/packages-repeater.test.tsx` | 8.3 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/packages-repeater.test.tsx |
| `hub/src/test/plasmic-controllers.test.tsx` | 50.9 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/plasmic-controllers.test.tsx |
| `hub/src/test/plasmic-host-boot.test.tsx` | 16.5 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/plasmic-host-boot.test.tsx |
| `hub/src/test/plasmic-init-styles.test.ts` | 8.9 KB | exports: ALLOWED_PLASMIC_STYLE_KEYS | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/plasmic-init-styles.test.ts |
| `hub/src/test/setup.ts` | 1.6 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/setup.ts |
| `hub/src/test/side-menu.test.tsx` | 4.8 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/side-menu.test.tsx |
| `hub/src/test/supabase-visual-panel.test.tsx` | 691 B | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/supabase-visual-panel.test.tsx |
| `hub/src/test/theme-border-controls.test.tsx` | 12.5 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-border-controls.test.tsx |
| `hub/src/test/theme-copy-attributes.test.tsx` | 20.3 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-copy-attributes.test.tsx |
| `hub/src/test/theme-design-tokens.test.tsx` | 15.2 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-design-tokens.test.tsx |
| `hub/src/test/theme-gradient-studio.test.tsx` | 11.5 KB | exports: Harness | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-gradient-studio.test.tsx |
| `hub/src/test/theme-image-groups.test.tsx` | 12.5 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-image-groups.test.tsx |
| `hub/src/test/theme-live-state-preview.test.tsx` | 11.5 KB | exports: Harness | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-live-state-preview.test.tsx |
| `hub/src/test/theme-scale-navigation.test.tsx` | 12.2 KB | exports: Harness | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-scale-navigation.test.tsx |
| `hub/src/test/theme-text-shadow.test.tsx` | 13.8 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/theme-text-shadow.test.tsx |
| `hub/src/test/wix-vault.test.ts` | 1.6 KB | Vitest automated test suite | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/test/wix-vault.test.ts |
| `hub/src/utils/ecmdDeviceEnv.ts` | 4.5 KB | exports: EcmdEcosystem, EcmdOS, EcmdBrowser, EcmdDeviceProfile, detectEcmdDeviceProfile, applyDeviceAttributesToDom | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/src/utils/ecmdDeviceEnv.ts |
| `hub/supabase/functions/ecmd-dev-gateway/index.ts` | 2.8 KB | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/supabase/functions/ecmd-dev-gateway/index.ts |
| `hub/tsconfig.json` | 918 B | TypeScript configuration | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/tsconfig.json |
| `hub/vite.config.ts` | 21.4 KB | exports: LIVE_SNAP | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/vite.config.ts |
| `hub/vitest.config.ts` | 412 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/vitest.config.ts |

## Files: `runner/` (117)
| Path | Size | Exports / Purpose | Raw GitHub URL |
|---|---:|---|---|
| `runner/.eslintrc.json` | 50 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.eslintrc.json |
| `runner/.github/workflows/ai-code-agent.yml` | 6.2 KB | GitHub Actions / YAML workflow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.github/workflows/ai-code-agent.yml |
| `runner/.github/workflows/supabase-deploy.yml` | 1018 B | GitHub Actions / YAML workflow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.github/workflows/supabase-deploy.yml |
| `runner/.github/workflows/sync-brain.yml` | 156 B | GitHub Actions / YAML workflow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.github/workflows/sync-brain.yml |
| `runner/.github/workflows/wix-publish.yml` | 1.1 KB | GitHub Actions / YAML workflow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.github/workflows/wix-publish.yml |
| `runner/.gitignore` | 71 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/.gitignore |
| `runner/agy-snapshot.txt` | 825.2 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/agy-snapshot.txt |
| `runner/BRAIN_SNAPSHOT.md` | 215 B | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/BRAIN_SNAPSHOT.md |
| `runner/bridge_ui.html` | 18.3 KB | HTML template / console | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/bridge_ui.html |
| `runner/carbon4-hydration-manifest.json` | 655 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/carbon4-hydration-manifest.json |
| `runner/cloudflare-proxy/worker.js` | 608 B | Code module | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/cloudflare-proxy/worker.js |
| `runner/cloudflare-proxy/wrangler.toml` | 147 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/cloudflare-proxy/wrangler.toml |
| `runner/console.html` | 55.5 KB | HTML template / console | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/console.html |
| `runner/dependencies-metadata.json` | 163 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/dependencies-metadata.json |
| `runner/ECMD_CARBON4_SKILL.txt` | 2.9 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/ECMD_CARBON4_SKILL.txt |
| `runner/ecmd-console/.github/workflows/sync-brain-snapshot.yml` | 2.5 KB | GitHub Actions / YAML workflow | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/ecmd-console/.github/workflows/sync-brain-snapshot.yml |
| `runner/ecmd-console/brain-snapshot.html` | 628.9 KB | HTML template / console | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/ecmd-console/brain-snapshot.html |
| `runner/ecmd-console/carbon-mirror.json` | 1.2 KB | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/ecmd-console/carbon-mirror.json |
| `runner/ecmd-console/index.html` | 56.5 KB | HTML template / console | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/ecmd-console/index.html |
| `runner/ecmd-console/README.md` | 111 B | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/ecmd-console/README.md |
| `runner/EcmdHelpers.ps1` | 1.5 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/EcmdHelpers.ps1 |
| `runner/GEMINI.md` | 5.5 KB | Doc: ECMD Autonomous Engineering Protocol (C:\ECMD — PEN v4.2 / Antigravity `agy | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/GEMINI.md |
| `runner/Invoke-EcmdProtocol.ps1` | 405 B | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/Invoke-EcmdProtocol.ps1 |
| `runner/package.json` | 400 B | Package manifest & scripts | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/package.json |
| `runner/prompt-inspect-all.txt` | 1.4 KB | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/prompt-inspect-all.txt |
| `runner/README.md` | 4.2 KB | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/README.md |
| `runner/scripts/fix-plasmic-css.cjs` | 1.3 KB | ECMD automation/PEN runner script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/fix-plasmic-css.cjs |
| `runner/scripts/import-wix-csvs.mjs` | 29.7 KB | exports: parseCsv | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/import-wix-csvs.mjs |
| `runner/scripts/run-pen-task.mjs` | 12.0 KB | ECMD automation/PEN runner script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/run-pen-task.mjs |
| `runner/scripts/Start-EcmdCliBridge.ps1` | 2.2 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/Start-EcmdCliBridge.ps1 |
| `runner/scripts/Start-EcmdDriveWorker.ps1` | 2.1 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/Start-EcmdDriveWorker.ps1 |
| `runner/scripts/Start-EcmdPen.ps1` | 1.1 KB | PowerShell automation script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/Start-EcmdPen.ps1 |
| `runner/scripts/sync-ai-mirror.mjs` | 45.2 KB | exports: scrubSecrets, extractLocalBridgeSecret, isEnvFile, isBinaryBuffer, ensureDir | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/sync-ai-mirror.mjs |
| `runner/scripts/sync-google-drive-ref.mjs` | 4.7 KB | exports: scrubSecrets, findDriveRoot, fetchRemoteText, main | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/sync-google-drive-ref.mjs |
| `runner/scripts/trim-gemini-md.cjs` | 411 B | ECMD automation/PEN runner script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/trim-gemini-md.cjs |
| `runner/scripts/wix-auto-publish.js` | 625 B | ECMD automation/PEN runner script | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/scripts/wix-auto-publish.js |
| `runner/src/backend/admin-tools.web.js` | 2.8 KB | exports: registerCustomerFromHQ | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/admin-tools.web.js |
| `runner/src/backend/aiBrain.web.js` | 7.3 KB | exports: logTelemetryToSupabase, searchBrain, askEcmdBrain, fetchSupabaseCrmBundle, syncWixCrmToSupabase, pushCrmRecordToSupabase | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/aiBrain.web.js |
| `runner/src/backend/authBackend.jsw` | 1.1 KB | exports: verifyEmailInDB | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/authBackend.jsw |
| `runner/src/backend/braintreeEngine.jsw` | 2.7 KB | exports: generateClientToken, processBraintreePayment | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/braintreeEngine.jsw |
| `runner/src/backend/calendar-dispatcher.web.js` | 9.2 KB | exports: scheduleDetailingJob, updateOrRestoreDetailingJob, broadcastCalendarUpdate, deleteGoogleEvent | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/calendar-dispatcher.web.js |
| `runner/src/backend/calendarTasks.js` | 1.6 KB | exports: releaseAbandonedTimeSlots | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/calendarTasks.js |
| `runner/src/backend/data.js` | 18.8 KB | exports: resolveServiceTimezone | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/data.js |
| `runner/src/backend/dataMigration.jsw` | 3.1 KB | exports: migrateVehicleDataToJobs | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/dataMigration.jsw |
| `runner/src/backend/detailerScheduleClean.jsw` | 1.2 KB | exports: deleteExpiredRules | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/detailerScheduleClean.jsw |
| `runner/src/backend/emailDispatchEngine.jsw` | 14.5 KB | exports: sendWelcomeEmail, sendMasterTransactionalEmail | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/emailDispatchEngine.jsw |
| `runner/src/backend/geminiAssistant.web.js` | 7.2 KB | exports: getAvailableGeminiModels, askHqCopilot, saveBlueprintToCms, getBlueprintFromCms, bulkSaveBlueprintsToCms, buildExternalGeminiBridgePacket | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/geminiAssistant.web.js |
| `runner/src/backend/googleMaps.jsw` | 2.4 KB | exports: getDrivingETA | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/googleMaps.jsw |
| `runner/src/backend/googleReviews.jsw` | 2.0 KB | exports: getReviewStats | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/googleReviews.jsw |
| `runner/src/backend/http-functions.js` | 8.0 KB | exports: post_twilioWebhook, get_geminiBridge, post_geminiBridge, get_ecmdConsole | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/http-functions.js |
| `runner/src/backend/jobs.config` | 596 B | Text/config file | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/jobs.config |
| `runner/src/backend/permissions.json` | 257 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/permissions.json |
| `runner/src/backend/README.md` | 4.9 KB | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/README.md |
| `runner/src/backend/securityActions.jsw` | 1.3 KB | exports: adminDeleteAccount, updateUserLoginEmail | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/securityActions.jsw |
| `runner/src/backend/stripeEngine.jsw` | 3.3 KB | exports: createPaymentIntent, chargeSavedCard | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/stripeEngine.jsw |
| `runner/src/backend/testDispatch.jsw` | 1.1 KB | exports: triggerDummyReceipt | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/testDispatch.jsw |
| `runner/src/backend/twilioProxy.jsw` | 4.2 KB | exports: rewriteTextWithGemini, sendTwilioSMS, logMessageToJob | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/twilioProxy.jsw |
| `runner/src/backend/vehicleClassifier.web.js` | 13.3 KB | exports: verifyVehicleType, auditAndSyncUpcomingJobs | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/backend/vehicleClassifier.web.js |
| `runner/src/pages/account.a9k07.js` | 6.7 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/account.a9k07.js |
| `runner/src/pages/Blank.sss70.js` | 0 B | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Blank.sss70.js |
| `runner/src/pages/Booking HQ.k657b.js` | 2.3 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Booking%20HQ.k657b.js |
| `runner/src/pages/checkout.qpi7b.js` | 11.5 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/checkout.qpi7b.js |
| `runner/src/pages/Confirmation.f7bn3.js` | 2.8 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Confirmation.f7bn3.js |
| `runner/src/pages/Detailer Portal.k61r5.js` | 2.4 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Detailer%20Portal.k61r5.js |
| `runner/src/pages/Extra.c1dmp.js` | 333 B | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Extra.c1dmp.js |
| `runner/src/pages/Home.s4vq4.js` | 0 B | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/Home.s4vq4.js |
| `runner/src/pages/masterPage.js` | 5.0 KB | exports: shouldRunBlueprintMapper | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/masterPage.js |
| `runner/src/pages/packages.kujb1.js` | 6.1 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/packages.kujb1.js |
| `runner/src/pages/payment.cr0ig.js` | 2.5 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/payment.cr0ig.js |
| `runner/src/pages/privacy policy.kgmav.js` | 1.3 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/privacy%20policy.kgmav.js |
| `runner/src/pages/README.md` | 2.2 KB | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/README.md |
| `runner/src/pages/register.mjuyh.js` | 1.6 KB | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/register.mjuyh.js |
| `runner/src/pages/terms of service.j02j1.js` | 1023 B | Wix Velo legacy page controller | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/pages/terms%20of%20service.j02j1.js |
| `runner/src/public/aiTelemetry.js` | 89.2 KB | exports: aiTelemetry, registerModuleState, registerModuleFunctions, registerDomElements, buildAllModulesSnapshot, scanLivePageDOM | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/aiTelemetry.js |
| `runner/src/public/animationsEngine.js` | 3.8 KB | exports: hideAndCollapseUp, expandAndShowDown, applyTextOrHighlight | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/animationsEngine.js |
| `runner/src/public/authEngine.js` | 20.0 KB | exports: initAuthEngine, getActiveUserId | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/authEngine.js |
| `runner/src/public/calendarEngine.js` | 75.5 KB | exports: initDetailerDropdown, initCalendarEngine, updateCalendarQueueText | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/calendarEngine.js |
| `runner/src/public/cartEngine.js` | 19.9 KB | exports: getOrdinalSuffix, formatPhoneNumber, buildCalendarDates, getDetailerTimeOff, calculateNextAvailableDate, buildWeeklyDataArray | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/cartEngine.js |
| `runner/src/public/cartUIEngine.js` | 49.6 KB | exports: clearBreadcrumb, initCartUIEngine, syncCartData, bootBatchMode | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/cartUIEngine.js |
| `runner/src/public/cartWidget.js` | 2.8 KB | exports: spinCartBubble | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/cartWidget.js |
| `runner/src/public/custom-elements/footer-tracker.js` | 5.4 KB | Wix Velo legacy client engine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/custom-elements/footer-tracker.js |
| `runner/src/public/custom-elements/height-tracker.js` | 1.1 KB | Wix Velo legacy client engine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/custom-elements/height-tracker.js |
| `runner/src/public/custom-elements/stripeWallet.js` | 5.1 KB | Wix Velo legacy client engine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/custom-elements/stripeWallet.js |
| `runner/src/public/custom-elements/title-tracker.js` | 980 B | Wix Velo legacy client engine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/custom-elements/title-tracker.js |
| `runner/src/public/detailerPortal.js` | 67.3 KB | exports: initDetailerPortal | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/detailerPortal.js |
| `runner/src/public/fileCartEdits.js` | 34.0 KB | exports: initCartEdits, syncCartEditsDependencies, startCartEditsFlow, restoreCartEditsVaultIfNeeded | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileCartEdits.js |
| `runner/src/public/fileContactLocation.js` | 33.3 KB | exports: initContactLocationEngine, fetchContactLocationData, syncContactLocationData, initProfileAddressesEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileContactLocation.js |
| `runner/src/public/fileDetailInfo.js` | 42.7 KB | exports: initDetailInfoEngine, syncDetailJobs, triggerSavedJobClick | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileDetailInfo.js |
| `runner/src/public/fileLoginSecurity.js` | 16.9 KB | exports: initLoginSecurityEngine, loadSecurityData, loadDynamicInputUI | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileLoginSecurity.js |
| `runner/src/public/filePackageEdits.js` | 22.4 KB | exports: initPackageEditEngine, loadPackageEditMode | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/filePackageEdits.js |
| `runner/src/public/filePaymentPortal.js` | 65.3 KB | exports: initPaymentPortalEngine, loadPaymentPortalData, resetPaymentPortal, selectJobInPortal | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/filePaymentPortal.js |
| `runner/src/public/fileSiteMenu.js` | 6.9 KB | exports: initSiteMenuEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileSiteMenu.js |
| `runner/src/public/fileSummary.js` | 26.6 KB | exports: initSummaryEngine, syncSummaryData, setSelectedSummaryVehicle, startSummaryEditFlow, updateSummary | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileSummary.js |
| `runner/src/public/fileVehicleAdd.js` | 29.3 KB | exports: initVehicleAddEngine, syncVehicleCategories, getEditingVehicleId, setEditingVehicleId | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileVehicleAdd.js |
| `runner/src/public/fileWhatsIncluded.js` | 15.0 KB | exports: initWhatsIncludedEngine, openWhatsIncludedPopup | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileWhatsIncluded.js |
| `runner/src/public/fileWhatsIncludedG.js` | 4.9 KB | exports: initWhatsIncludedGEngine, openDetailedWiPopup | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/fileWhatsIncludedG.js |
| `runner/src/public/garageEngine.js` | 19.0 KB | exports: initGarageEngine, loadGarageData, refreshSelectionUI, applyVehicleFilter | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/garageEngine.js |
| `runner/src/public/headerEngine.js` | 8.1 KB | exports: initHeaderEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/headerEngine.js |
| `runner/src/public/hqBookingEngine.js` | 25.7 KB | exports: refreshCartUI, initBookingHQEngine | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqBookingEngine.js |
| `runner/src/public/hqCalendar.js` | 42.7 KB | exports: initCalendarButtons, getJobsAndCorrectionsForDate, buildWeeklyDataArray, paintWeeklyCalendarUI, generateWeeklyCalendar, appendMoreWeeks | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqCalendar.js |
| `runner/src/public/hqCustomerForms.js` | 56.1 KB | exports: searchCustomerByPhone, loadCustomerForExistingJob, loadCustomerDropdowns, resetCustomerDropdowns, attachCustomerToActiveCartItem | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqCustomerForms.js |
| `runner/src/public/hqDetailBuilder.js` | 53.2 KB | exports: loadNewDetailOptions, syncHqPackagesToVehicle, paintSummaryBox | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqDetailBuilder.js |
| `runner/src/public/hqOfficeAndCorrections.js` | 44.1 KB | exports: padPreviousJobsList, formatPrevDateText, renderPreviousJobSummary, syncPreviousRepButtons, initPreviousCustomerJobsRepeater, loadCustomerHistory | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqOfficeAndCorrections.js |
| `runner/src/public/hqState.js` | 11.1 KB | exports: createEmptyDraft, hqState, getMountainDateString, parseTags, parseSummaryTags, formatPrevPackageAbbrev | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqState.js |
| `runner/src/public/hqTabsAndCart.js` | 38.7 KB | exports: formatDynamicTabLabel, syncTabMenuButtonLabel, closeTabAndCalendarMenus, createNewTab, switchTab | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/hqTabsAndCart.js |
| `runner/src/public/loggerConfig.js` | 2.0 KB | exports: APP_LOGS, flagModuleForExtensiveLogs, createSmartLogger | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/loggerConfig.js |
| `runner/src/public/packageMatcher.js` | 4.2 KB | exports: normalizeToPackageSubCategory, extractLevelAndType, findMatchingServicePackage | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/packageMatcher.js |
| `runner/src/public/packagesEngine.js` | 24.9 KB | exports: clearActivePackageMemory, clearCustomVehicleDropdown, syncPackagesVehicles | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/packagesEngine.js |
| `runner/src/public/profileEngine.js` | 9.8 KB | exports: initProfileEngine, preloadAllProfileData, initProfileSubscriptionsEngine, executeFullAccountDeletion, initAccountDeletionEngine, initProfileButtonsRepeater | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/profileEngine.js |
| `runner/src/public/README.md` | 824 B | Markdown documentation | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/README.md |
| `runner/src/public/repeaterEngine.js` | 4.0 KB | exports: registerRepeater, repaintSingleItem, smartSyncRepeater | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/repeaterEngine.js |
| `runner/src/public/reviewWidget.js` | 3.0 KB | exports: activateReviewWidget | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/reviewWidget.js |
| `runner/src/public/routerEngine.js` | 51.8 KB | exports: executePreRouteLogic | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/routerEngine.js |
| `runner/src/public/siteBlueprintMapper.js` | 5.8 KB | exports: captureFullPageBlueprint | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/siteBlueprintMapper.js |
| `runner/src/public/stateManager.js` | 10.6 KB | exports: getInstantCache, setInstantCache, getMemoryState, getCatalogData, getVehicleCategories, syncGlobalCartBadge | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/public/stateManager.js |
| `runner/src/styles/global.css` | 5.2 KB | Stylesheet | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/src/styles/global.css |
| `runner/wix.config.json` | 82 B | JSON data / config | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/runner/wix.config.json |

## Files: `supabase-mirror/` (29)
| Path | Size | Exports / Purpose | Raw GitHub URL |
|---|---:|---|---|
| `supabase-mirror/edge-functions/deployed_functions.json` | 767 B | Supabase Edge Functions registry & endpoint metadata | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/edge-functions/deployed_functions.json |
| `supabase-mirror/edge-functions/ecmd-dev-gateway/index.ts` | 2.8 KB | Supabase Edge Function source | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/edge-functions/ecmd-dev-gateway/index.ts |
| `supabase-mirror/schema/schema_overview.sql` | 50.1 KB | Supabase public schema DDL, RLS policies, triggers & custom functions | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/schema/schema_overview.sql |
| `supabase-mirror/schema/tables_and_columns.json` | 281.7 KB | Supabase public tables, columns, constraints, policies & functions JSON | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/schema/tables_and_columns.json |
| `supabase-mirror/tables/ecmd_advanced_suggestions.json` | 47.1 KB | Supabase public.ecmd_advanced_suggestions table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_advanced_suggestions.json |
| `supabase-mirror/tables/ecmd_ai_registry.json` | 37.6 KB | Supabase public.ecmd_ai_registry table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_ai_registry.json |
| `supabase-mirror/tables/ecmd_brain.json` | 674.8 KB | Supabase public.ecmd_brain table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_brain.json |
| `supabase-mirror/tables/ecmd_diagnostic_runs.json` | 662 B | Supabase public.ecmd_diagnostic_runs table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_diagnostic_runs.json |
| `supabase-mirror/tables/ecmd_external_ai_cms.json` | 89.5 KB | Supabase public.ecmd_external_ai_cms table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_external_ai_cms.json |
| `supabase-mirror/tables/ecmd_packages.json` | 3.1 KB | Supabase public.ecmd_packages table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_packages.json |
| `supabase-mirror/tables/ecmd_pen_turns.json` | 513.3 KB | Supabase public.ecmd_pen_turns table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_pen_turns.json |
| `supabase-mirror/tables/ecmd_plasmic_hydration.json` | 10.4 KB | Supabase public.ecmd_plasmic_hydration table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_plasmic_hydration.json |
| `supabase-mirror/tables/ecmd_service_packages.json` | 148.3 KB | Supabase public.ecmd_service_packages table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_service_packages.json |
| `supabase-mirror/tables/ecmd_site_blueprints.json` | 3.02 MB | Supabase public.ecmd_site_blueprints table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_site_blueprints.json |
| `supabase-mirror/tables/ecmd_site_menu_buttons.json` | 9.2 KB | Supabase public.ecmd_site_menu_buttons table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_site_menu_buttons.json |
| `supabase-mirror/tables/ecmd_whats_included.json` | 300.0 KB | Supabase public.ecmd_whats_included table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_whats_included.json |
| `supabase-mirror/tables/ecmd_wix_ai_brain_master_index.json` | 14.0 KB | Supabase public.ecmd_wix_ai_brain_master_index table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_brain_master_index.json |
| `supabase-mirror/tables/ecmd_wix_ai_capabilities_rules.json` | 36.8 KB | Supabase public.ecmd_wix_ai_capabilities_rules table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_capabilities_rules.json |
| `supabase-mirror/tables/ecmd_wix_ai_persona_response_rules.json` | 13.2 KB | Supabase public.ecmd_wix_ai_persona_response_rules table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_ai_persona_response_rules.json |
| `supabase-mirror/tables/ecmd_wix_availability_rules.json` | 5.4 KB | Supabase public.ecmd_wix_availability_rules table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_availability_rules.json |
| `supabase-mirror/tables/ecmd_wix_calendar_time_slots.json` | 2.9 KB | Supabase public.ecmd_wix_calendar_time_slots table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_calendar_time_slots.json |
| `supabase-mirror/tables/ecmd_wix_code_and_blueprints.json` | 647.6 KB | Supabase public.ecmd_wix_code_and_blueprints table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_code_and_blueprints.json |
| `supabase-mirror/tables/ecmd_wix_discounts.json` | 825 B | Supabase public.ecmd_wix_discounts table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_discounts.json |
| `supabase-mirror/tables/ecmd_wix_global_settings.json` | 828 B | Supabase public.ecmd_wix_global_settings table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_global_settings.json |
| `supabase-mirror/tables/ecmd_wix_legacy_vault.json` | 2.02 MB | Supabase public.ecmd_wix_legacy_vault table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_legacy_vault.json |
| `supabase-mirror/tables/ecmd_wix_profile_buttons.json` | 146 B | Supabase public.ecmd_wix_profile_buttons table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_profile_buttons.json |
| `supabase-mirror/tables/ecmd_wix_promo_codes.json` | 142 B | Supabase public.ecmd_wix_promo_codes table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_promo_codes.json |
| `supabase-mirror/tables/ecmd_wix_site_buttons.json` | 89.3 KB | Supabase public.ecmd_wix_site_buttons table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_site_buttons.json |
| `supabase-mirror/tables/ecmd_wix_vehicle_categories.json` | 10.7 KB | Supabase public.ecmd_wix_vehicle_categories table snapshot (scrubbed) | https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/supabase-mirror/tables/ecmd_wix_vehicle_categories.json |
