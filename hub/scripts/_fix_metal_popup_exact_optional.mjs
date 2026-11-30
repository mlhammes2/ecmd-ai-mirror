import fs from "node:fs";
import path from "node:path";

const popupPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "components",
  "EcmdMetalButtonPopupControls.tsx"
);

let src = fs.readFileSync(popupPath, "utf8");

// 1. Allow explicit undefined on pressed in MetalButtonBehaviorGlowPopupConfig
src = src.replace(
  "  pressed?: boolean;",
  "  pressed?: boolean | undefined;"
);

// 2. Allow explicit undefined on value & allowAutoClear in HexColorSelectorField props
src = src.replace(
  `} : {
  label: string;
  value?: string;
  fallback: string;
  allowAutoClear?: boolean;
  onChange: (hex: string) => void;
}`,
  `} : {
  label: string;
  value?: string | undefined;
  fallback: string;
  allowAutoClear?: boolean | undefined;
  onChange: (hex: string) => void;
}`
);

src = src.replace(
  `}
: {
  label: string;
  value?: string;
  fallback: string;
  allowAutoClear?: boolean;
  onChange: (hex: string) => void;
}`,
  `}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  allowAutoClear?: boolean | undefined;
  onChange: (hex: string) => void;
}`
);

src = src.replace(
  `}: {
  label: string;
  value?: string;
  fallback: string;
  allowAutoClear?: boolean;
  onChange: (hex: string) => void;
}`,
  `}: {
  label: string;
  value?: string | undefined;
  fallback: string;
  allowAutoClear?: boolean | undefined;
  onChange: (hex: string) => void;
}`
);

// 3. Cleanly remove pressed key when unchecked instead of passing undefined into Partial<...>
src = src.replace(
  "onChange={(e) => update({ pressed: e.target.checked ? true : undefined })}",
  `onChange={(e) => {
                    if (e.target.checked) {
                      update({ pressed: true });
                    } else {
                      const next = { ...cur };
                      delete next.pressed;
                      setLocalPatch(next);
                      emitPopupValue(props, next);
                    }
                  }}`
);

fs.writeFileSync(popupPath, src, "utf8");
console.log("Fixed exactOptionalPropertyTypes in EcmdMetalButtonPopupControls.tsx!");
