import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

function findMatches(dir, term, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findMatches(full, term, out);
    else if (/\.(tsx?|jsx?|ts|js)$/.test(entry.name)) {
      const txt = fs.readFileSync(full, "utf8");
      if (txt.includes(term)) out.push(path.relative(hubRoot, full));
    }
  }
  return out;
}

console.log("ecmd_service_packages refs:", findMatches(srcDir, "ecmd_service_packages"));
console.log("EcmdBrushedSteelButton refs:", findMatches(srcDir, "EcmdBrushedSteelButton"));
console.log("EcmdVehicleDropdown refs:", findMatches(srcDir, "EcmdVehicleDropdown"));

const pkgPagePath = path.join(srcDir, "pages", "PackagesPage.tsx");
fs.mkdirSync(path.dirname(pkgPagePath), { recursive: true });

const packagesPageCode = `import React, { useMemo, useState } from "react";
import { EcmdBrushedSteelButton } from "../components/EcmdBrushedSteelButton";
import { EcmdVehicleDropdown } from "../components/EcmdVehicleDropdown";

export type DetailScope = "interior" | "full" | "exterior";

export interface ServicePackageRow {
  id: number | string;
  title?: string;
  sub_title?: string;
  description?: string;
  exterior_description?: string;
  interior_description?: string;
  detail_type?: string;
  package_level?: string;
  price?: number | string;
  sale_price?: number | string;
  sale_title?: string;
  duration?: number | string;
  duration_ui?: string;
  main_display_image?: string;
  enabled?: boolean;
  sort_order?: number;
}

const FALLBACK_SERVICE_PACKAGES: ServicePackageRow[] = [
  {
    id: 28,
    title: "Full Classic Detail",
    sub_title: "Maintenance Wash",
    detail_type: "Full",
    package_level: "Classic",
    price: 179,
    sale_price: 0,
    duration: 2,
    duration_ui: "1-3",
    description:
      "Professional-grade care with an SiO2-enhanced hand wash and wax, full vacuuming, spot shampooing, and precision high-touch surface treatment.",
    exterior_description:
      "Thorough rim and tire cleaning, SiO2-enhanced hand wash, and protective wax for Florida weather.",
    interior_description:
      "Comprehensive cabin sanitization, full textile vacuuming, spot shampooing, and high-touch surface care.",
    enabled: true,
    sort_order: 1,
  },
  {
    id: 29,
    title: "Classic Interior Detail",
    sub_title: "Maintenance Wash",
    detail_type: "Interior",
    package_level: "Classic",
    price: 149,
    sale_price: 0,
    duration: 1,
    duration_ui: "1-2",
    description:
      "Refreshed cabin environment with surface sanitization, textile vacuuming, spot shampooing, and precision interior care.",
    exterior_description:
      "Thorough rim and tire cleaning, SiO2-enhanced hand wash, and protective wax.",
    interior_description:
      "Comprehensive cabin sanitization, full textile vacuuming, spot shampooing, and high-touch surface care.",
    enabled: true,
    sort_order: 2,
  },
  {
    id: 30,
    title: "Classic Exterior Detail",
    sub_title: "Maintenance Wash",
    detail_type: "Exterior",
    package_level: "Classic",
    price: 119,
    sale_price: 0,
    duration: 1,
    duration_ui: "1-2",
    description:
      "Rim and tire cleaning, SiO2-enhanced hand wash, and protective wax for lasting gloss.",
    exterior_description:
      "Thorough rim and tire cleaning, SiO2-enhanced hand wash, and protective wax for Florida weather.",
    interior_description:
      "Comprehensive cabin sanitization, full textile vacuuming, spot shampooing, and high-touch surface care.",
    enabled: true,
    sort_order: 3,
  },
  {
    id: 31,
    title: "Full Premium Detail",
    sub_title: "Deep Clean & Polish",
    detail_type: "Full",
    package_level: "Premium",
    price: 249,
    sale_price: 149,
    sale_title: "Spring Sales Event -",
    duration: 3,
    duration_ui: "1-4",
    description:
      "Comprehensive exterior decontamination, hand-applied wax, headlight restoration, and deep interior carpet, upholstery, and leather care.",
    exterior_description:
      "Comprehensive exterior decontamination, hand-applied wax, and headlight restoration.",
    interior_description:
      "Deep carpet and upholstery shampooing plus full cleaning and conditioning of vinyl and leather surfaces.",
    enabled: true,
    sort_order: 4,
  },
];

function resolveDisplayImage(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) return "";
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  // Convert wix:image://v1/<mediaId>/<filename>#... -> Wix static media URL
  const match = trimmed.match(/^wix:image:\/\/v1\/([^/]+)\/([^#?]+)/i);
  if (match) {
    return \`https://static.wixstatic.com/media/\${match[1]}_\${match[2]}\`;
  }
  return "";
}

function formatMoney(val: unknown): string {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num) || num <= 0) return "Contact for Quote";
  return \`$\${Math.round(num)}\`;
}

function formatDuration(pkg: ServicePackageRow): string {
  if (pkg.duration_ui && String(pkg.duration_ui).trim()) {
    return \`\${String(pkg.duration_ui).trim()} hrs\`;
  }
  const hrs = typeof pkg.duration === "number" ? pkg.duration : Number(pkg.duration);
  if (Number.isFinite(hrs) && hrs > 0) {
    return \`\${hrs} \${hrs === 1 ? "hr" : "hrs"}\`;
  }
  return "1-3 hrs";
}

function describeScope(pkg: ServicePackageRow, scope: DetailScope): string {
  if (scope === "exterior" && pkg.exterior_description?.trim()) {
    return pkg.exterior_description.trim();
  }
  if (scope === "interior" && pkg.interior_description?.trim()) {
    return pkg.interior_description.trim();
  }
  if (pkg.description?.trim()) {
    return pkg.description.trim();
  }
  return pkg.sub_title?.trim() || "Mobile detailing package";
}

export default function PackagesPage() {
  const [scope, setScope] = useState<DetailScope>("full");
  const [selectedVehicleLabel, setSelectedVehicleLabel] = useState<string>("Coupe/Sedan");
  const [selectedPkgId, setSelectedPkgId] = useState<string | number | null>(null);

  const packages = useMemo(() => {
    return FALLBACK_SERVICE_PACKAGES.filter((p) => p.enabled !== false).sort(
      (a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99)
    );
  }, []);

  return (
    <div className="min-h-screen bg-[#040B14] text-[#F8FAFC] pb-16 font-sans">
      <header className="border-b border-emerald-500/20 bg-gradient-to-b from-[#062825] to-[#040B14] px-4 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              ECMD · DESKTOP PACKAGES WORKFLOW
            </div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
              Detailing Packages
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Grounded in <code className="text-emerald-300">ecmd_service_packages</code> with live scope selection.
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            <a
              href="/workflow"
              className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              Workflow
            </a>
            <a
              href="/errors"
              className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              Errors
            </a>
            <a
              href="/security"
              className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              Security
            </a>
            <a
              href="/"
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Live Site (/) ↗
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
        <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/20 bg-[#0b161a] p-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Detail Scope">
            {(["interior", "full", "exterior"] as const).map((s) => {
              const active = scope === s;
              const label = s === "interior" ? "Interior" : s === "full" ? "Full Detail" : "Exterior";
              return (
                <button
                  key={s}
                  type="button"
                  data-ecmd-scope-btn={s}
                  onClick={() => setScope(s)}
                  className={
                    active
                      ? "rounded-lg border border-emerald-400 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-300"
                      : "rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500"
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-400">
              Active Vehicle: <strong className="text-slate-200">{selectedVehicleLabel}</strong>
            </span>
            <EcmdVehicleDropdown />
            <button
              type="button"
              onClick={() => setSelectedVehicleLabel("Coupe/Sedan")}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-emerald-500/40"
            >
              Reset Vehicle
            </button>
          </div>
        </section>

        <div id="packagesRep" className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {packages.map((pkg) => {
            const imgUrl = resolveDisplayImage(pkg.main_display_image);
            const saleNum = Number(pkg.sale_price);
            const hasSale = Number.isFinite(saleNum) && saleNum > 0;
            const isSelected = selectedPkgId === pkg.id;

            return (
              <article
                key={String(pkg.id)}
                id="ecmd-pkg-card-wrapper"
                className={
                  isSelected
                    ? "flex flex-col justify-between rounded-xl border border-emerald-400 bg-[#0b161a] p-5"
                    : "flex flex-col justify-between rounded-xl border border-[#19343c] bg-[#0b161a] p-5"
                }
              >
                <div>
                  <div data-ecmd-pkg="trust-bar" className="mb-3 flex flex-wrap gap-2 text-[11px] text-emerald-300/90">
                    <span>Mobile Service</span>
                    <span>•</span>
                    <span>{pkg.package_level || "Standard"}</span>
                    {pkg.sub_title ? (
                      <>
                        <span>•</span>
                        <span>{pkg.sub_title}</span>
                      </>
                    ) : null}
                  </div>

                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={pkg.title || "Detail package"}
                      data-ecmd-pkg="hero-image"
                      className="mb-4 h-44 w-full rounded-lg border border-[#19343c] object-cover"
                    />
                  ) : null}

                  <h2 data-ecmd-pkg="title" id="packageTitle" className="text-xl font-bold text-white">
                    {pkg.title || "Detailing Package"}
                  </h2>

                  <p data-ecmd-pkg="description" className="mt-2 text-sm leading-relaxed text-slate-300">
                    {describeScope(pkg, scope)}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-[#19343c] bg-[#060d10] p-3 text-xs">
                    <div>
                      <span className="text-slate-400">Scope: </span>
                      <span data-ecmd-pkg="vehicle-label" className="font-semibold text-white">
                        {scope.toUpperCase()} · {pkg.detail_type || "Standard"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Duration: </span>
                      <span data-ecmd-pkg="duration" id="packageDuration" className="font-semibold text-white">
                        {formatDuration(pkg)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Price: </span>
                      <span data-ecmd-pkg="regular-price" id="packagePrice" className="font-semibold text-white">
                        {formatMoney(pkg.price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Sale: </span>
                      <span data-ecmd-pkg="sale-price" id="packageSalePrice" className="font-semibold text-emerald-300">
                        {hasSale ? formatMoney(pkg.sale_price) : "Standard Rate"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    data-ecmd-pkg="whats-included-btn"
                    data-ecmd-action="open-whats-included"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
                  >
                    {isSelected ? "Selected for Booking" : "Select Package"}
                  </button>

                  <EcmdBrushedSteelButton
                    label={scope === "interior" ? "Book Interior" : scope === "exterior" ? "Book Exterior" : "Book Full Detail"}
                    onClick={() => setSelectedPkgId(pkg.id)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
`;

fs.writeFileSync(pkgPagePath, packagesPageCode, "utf8");
console.log("Wrote src/pages/PackagesPage.tsx");

const pkgRoutePath = path.join(srcDir, "routes", "packages.tsx");
fs.writeFileSync(
  pkgRoutePath,
  `import { createFileRoute } from "@tanstack/react-router";\nimport PackagesPage from "../pages/PackagesPage";\n\nexport const Route = createFileRoute("/packages")({\n  component: PackagesPage,\n});\n`,
  "utf8"
);
console.log("Created src/routes/packages.tsx");
