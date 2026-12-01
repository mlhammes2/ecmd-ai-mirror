import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Add EcmdFontFamilyPickerControl to src/components/EcmdMetalButtonPopupControls.tsx
// ============================================================================
const popupPath = path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx");
let popupSrc = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

if (!popupSrc.includes("export function EcmdFontFamilyPickerControl")) {
  const fontPickerCode = `

const FALLBACK_STUDIO_FONTS = [
  "DM Sans",
  "Inter",
  "Manrope",
  "Plus Jakarta Sans",
  "Montserrat",
  "Poppins",
  "Roboto",
  "Open Sans",
  "Lato",
  "Oswald",
  "Playfair Display",
  "IBM Plex Mono",
  "Georgia",
  "Arial",
  "System UI",
];

function collectPlasmicLoadedFonts(hostEl?: HTMLElement | null): { loaded: Set<string>; all: string[] } {
  const loaded = new Set<string>();
  const docs: Document[] = [];
  if (hostEl?.ownerDocument) docs.push(hostEl.ownerDocument);
  if (typeof document !== "undefined" && !docs.includes(document)) docs.push(document);
  try {
    if (typeof window !== "undefined" && window.parent && window.parent !== window && window.parent.document) {
      docs.push(window.parent.document);
    }
  } catch {}

  for (const doc of docs) {
    try {
      const fontSet = (doc as any).fonts;
      if (fontSet && typeof fontSet[Symbol.iterator] === "function") {
        for (const face of fontSet) {
          const rawFam = typeof face?.family === "string" ? face.family.trim().replace(/^["']|["']$/g, "") : "";
          if (rawFam && !rawFam.startsWith("__") && !/^(FontAwesome|Material Icons|Codicon)/i.test(rawFam)) {
            loaded.add(rawFam);
          }
        }
      }
    } catch {}
    try {
      const links = doc.querySelectorAll('link[href*="fonts.googleapis.com"]');
      links.forEach((lnk) => {
        const href = lnk.getAttribute("href") || "";
        const matches = href.match(/family=([^&:]+)/g) || [];
        matches.forEach((m) => {
          const decoded = decodeURIComponent(m.replace(/^family=/, "")).replace(/\+/g, " ").trim();
          if (decoded) loaded.add(decoded);
        });
      });
    } catch {}
  }

  const combined = new Map<string, string>();
  Array.from(loaded)
    .sort((a, b) => a.localeCompare(b))
    .forEach((f) => combined.set(f.toLowerCase(), f));
  FALLBACK_STUDIO_FONTS.forEach((f) => {
    if (!combined.has(f.toLowerCase())) combined.set(f.toLowerCase(), f);
  });

  return { loaded, all: Array.from(combined.values()) };
}

function toCssFontStack(name: string): string {
  const clean = name.trim();
  if (!clean || clean === "inherit") return "inherit";
  if (clean.toLowerCase() === "system ui") return "system-ui, sans-serif";
  if (clean.includes(",")) return clean;
  if (/\\s/.test(clean)) return \`"\${clean}", sans-serif\`;
  return \`\${clean}, sans-serif\`;
}

function displayFontLabel(raw?: string): string {
  if (!raw || !raw.trim()) return "Inherit (Plasmic Default)";
  const trimmed = raw.trim();
  if (trimmed === "inherit") return "Inherit (Plasmic Default)";
  const first = trimmed.split(",")[0] || trimmed;
  return first.trim().replace(/^["']|["']$/g, "");
}

export function EcmdFontFamilyPickerControl(props: any) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [fontCatalog, setFontCatalog] = useState<{ loaded: Set<string>; all: string[] }>({
    loaded: new Set(),
    all: FALLBACK_STUDIO_FONTS,
  });
  const hostRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const rawValue = typeof props?.value === "string" ? props.value : "";

  useEffect(() => {
    if (!open) return;
    setFontCatalog(collectPlasmicLoadedFonts(hostRef.current));
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const doc = hostRef.current?.ownerDocument || document;
    const onOutside = (e: MouseEvent) => {
      if (hostRef.current && !hostRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    doc.addEventListener("mousedown", onOutside, true);
    return () => doc.removeEventListener("mousedown", onOutside, true);
  }, [open]);

  const commitFont = (nextVal: string) => {
    emitPopupValue(props, nextVal as any);
    setOpen(false);
    setQuery("");
  };

  const q = query.trim().toLowerCase();
  const filtered = fontCatalog.all.filter((name) => !q || name.toLowerCase().includes(q));
  const exactMatch = fontCatalog.all.some((name) => name.toLowerCase() === q);

  return (
    <div
      ref={hostRef}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{ position: "relative", width: "100%", fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          ...triggerBtnStyle,
          borderColor: open ? "#0D9488" : "#CBD5E1",
          background: open ? "rgba(13, 148, 136, 0.10)" : "#FFFFFF",
          gap: 6,
        }}
      >
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontFamily: rawValue && rawValue !== "inherit" ? rawValue : "inherit",
          }}
        >
          {displayFontLabel(rawValue)}
        </span>
        <span style={{ fontSize: 10, color: "#0F766E", fontWeight: 700, flexShrink: 0 }}>
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 2147483580,
            background: "#FFFFFF",
            border: "1px solid #CBD5E1",
            borderRadius: 8,
            boxShadow: "0 14px 32px rgba(15, 23, 42, 0.22)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: 6, borderBottom: "1px solid #E2E8F0", background: "#F8FAFC", display: "flex", gap: 4 }}>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              placeholder="Search loaded fonts..."
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter" && query.trim()) {
                  commitFont(filtered[0] ? toCssFontStack(filtered[0]) : toCssFontStack(query.trim()));
                }
              }}
              style={{ ...inputStyle, fontSize: 11 }}
            />
            {rawValue && (
              <button
                type="button"
                title="Reset to Inherit"
                onClick={() => commitFont("")}
                style={{
                  border: "1px solid #CBD5E1",
                  background: "#FFFFFF",
                  color: "#64748B",
                  borderRadius: 5,
                  padding: "0 6px",
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                Reset
              </button>
            )}
          </div>

          <div style={{ maxHeight: 220, overflowY: "auto", padding: 4, display: "flex", flexDirection: "column", gap: 2 }}>
            {!q && (
              <button
                type="button"
                onClick={() => commitFont("inherit")}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "5px 8px",
                  borderRadius: 5,
                  border: "none",
                  background: !rawValue || rawValue === "inherit" ? "rgba(13,148,136,0.14)" : "transparent",
                  color: "#0F172A",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Inherit (Plasmic Default)
              </button>
            )}

            {filtered.map((fontName) => {
              const stack = toCssFontStack(fontName);
              const isSelected = displayFontLabel(rawValue).toLowerCase() === fontName.toLowerCase();
              const isLoaded = fontCatalog.loaded.has(fontName);
              return (
                <button
                  key={fontName}
                  type="button"
                  onClick={() => commitFont(stack)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    textAlign: "left",
                    padding: "5px 8px",
                    borderRadius: 5,
                    border: "none",
                    background: isSelected ? "rgba(13,148,136,0.14)" : "transparent",
                    color: "#0F172A",
                    fontSize: 12,
                    fontFamily: stack,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fontName}</span>
                  {isLoaded && (
                    <span
                      style={{
                        fontFamily: "Inter, system-ui, sans-serif",
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#0F766E",
                        background: "rgba(13,148,136,0.12)",
                        padding: "1px 5px",
                        borderRadius: 999,
                        flexShrink: 0,
                      }}
                    >
                      Loaded
                    </span>
                  )}
                </button>
              );
            })}

            {q && !exactMatch && (
              <button
                type="button"
                onClick={() => commitFont(toCssFontStack(query.trim()))}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "6px 8px",
                  borderRadius: 5,
                  border: "1px dashed #0D9488",
                  background: "rgba(13,148,136,0.08)",
                  color: "#0F766E",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: 2,
                }}
              >
                Use custom font: "{query.trim()}"
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
`;

  popupSrc += fontPickerCode;
  fs.writeFileSync(popupPath, popupSrc, "utf8");
  console.log("1. Added searchable EcmdFontFamilyPickerControl to EcmdMetalButtonPopupControls.tsx");
}

// ============================================================================
// 2. Wire EcmdFontFamilyPickerControl onto Button: Brushed Steel in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("EcmdFontFamilyPickerControl")) {
  initSrc = initSrc.replace(
    /EcmdMetalButtonDepthShadowPopupControl,\n\} from "\.\/components\/EcmdMetalButtonPopupControls";/,
    `EcmdMetalButtonDepthShadowPopupControl,\n  EcmdFontFamilyPickerControl,\n} from "./components/EcmdMetalButtonPopupControls";`
  );
}

const btnStart = initSrc.indexOf("ECMD_BRUSHED_STEEL_BUTTON_START");
const btnEnd = initSrc.indexOf("ECMD_BRUSHED_STEEL_BUTTON_END");
if (btnStart !== -1 && btnEnd !== -1) {
  let section = initSrc.slice(btnStart, btnEnd);
  section = section.replace(
    /font:\s*\{[\s\S]*?\},/,
    `font: {
      type: "custom",
      control: EcmdFontFamilyPickerControl as any,
      displayName: "Font Family",
    },`
  );
  initSrc = initSrc.slice(0, btnStart) + section + initSrc.slice(btnEnd);
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("2. Wired EcmdFontFamilyPickerControl to Button: Brushed Steel in src/plasmic-init.ts");
}
