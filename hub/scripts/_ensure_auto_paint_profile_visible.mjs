import fs from "node:fs";
import path from "node:path";

const modalPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAttributeProfilesModal.tsx");
if (!fs.existsSync(modalPath)) {
  console.error("Missing src/components/EcmdAttributeProfilesModal.tsx");
  process.exit(1);
}

let src = fs.readFileSync(modalPath, "utf8").replace(/\r\n/g, "\n");
let changed = false;

const autoPaintEntry = `  {
    id: "automotive-paint-surface",
    name: "Automotive Paint Surface",
    description: "Clear-coat paint, chrome border, hood crease & WebGL2 showroom light-tubes",
    enabledProps: [],
    builtIn: true,
  },`;

// 1. Ensure the built-in entry exists in the built-in profiles array
if (!src.includes('"automotive-paint-surface"') && !src.includes("'automotive-paint-surface'")) {
  // Match either Metal Surfaces entry OR the last `builtIn: true` object in the default profiles array
  const metalRe = /(id:\s*(?:["']metal[^"']*["']|METAL_BUTTON_PROFILE_ID)[\s\S]*?\},)/;
  const lastBuiltInRe = /(builtIn:\s*true,?\s*\n\s*\},)(?![\s\S]*builtIn:\s*true)/;

  if (metalRe.test(src)) {
    src = src.replace(metalRe, `$1\n${autoPaintEntry}`);
    changed = true;
    console.log("1. Added Automotive Paint Surface after Metal Surfaces");
  } else if (lastBuiltInRe.test(src)) {
    src = src.replace(lastBuiltInRe, `$1\n${autoPaintEntry}`);
    changed = true;
    console.log("1. Added Automotive Paint Surface after last builtIn profile");
  } else {
    console.log("Could not auto-locate builtIn profiles array. Showing first 80 lines of EcmdAttributeProfilesModal.tsx:");
    console.log(src.split("\n").slice(0, 80).join("\n"));
    process.exit(1);
  }
} else {
  console.log("1. Automotive Paint Surface entry already exists");
}

// 2. Ensure loadAttributeProfilesStore() merges missing built-in profiles into cached localStorage stores
if (!src.includes("ECMD_MERGE_AUTO_PAINT_BUILTIN")) {
  const fnIdx = src.indexOf("export function loadAttributeProfilesStore");
  if (fnIdx !== -1) {
    // Wrap the function cleanly by renaming it internally and exporting a wrapper that always merges the built-in profile
    src = src.replace(
      "export function loadAttributeProfilesStore(",
      "function _rawLoadAttributeProfilesStore("
    );
    const wrapper = `
export function loadAttributeProfilesStore(): AttributeProfilesStore {
  /* ECMD_MERGE_AUTO_PAINT_BUILTIN */
  const store = _rawLoadAttributeProfilesStore();
  if (Array.isArray(store?.profiles) && !store.profiles.some((p) => p && p.id === "automotive-paint-surface")) {
    return {
      ...store,
      profiles: [
        ...store.profiles,
        {
          id: "automotive-paint-surface",
          name: "Automotive Paint Surface",
          description: "Clear-coat paint, chrome border, hood crease & WebGL2 showroom light-tubes",
          enabledProps: [],
          builtIn: true,
        },
      ],
    };
  }
  return store;
}
`;
    src = src + "\n" + wrapper;
    changed = true;
    console.log("2. Wrapped loadAttributeProfilesStore() to always merge Automotive Paint Surface");
  } else {
    console.error("Could not locate export function loadAttributeProfilesStore");
    process.exit(1);
  }
}

if (changed) {
  fs.writeFileSync(modalPath, src, "utf8");
  console.log("Saved updated src/components/EcmdAttributeProfilesModal.tsx");
}
