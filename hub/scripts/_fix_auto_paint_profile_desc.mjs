import fs from "node:fs";
import path from "node:path";

const modalPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAttributeProfilesModal.tsx");
let src = fs.readFileSync(modalPath, "utf8").replace(/\r\n/g, "\n");

src = src.replace(/\s*description:\s*"Clear-coat paint, chrome border, hood crease & WebGL2 showroom light-tubes",\n/g, "\n");

fs.writeFileSync(modalPath, src, "utf8");
console.log("Removed unknown `description` property from Automotive Paint Surface profile in EcmdAttributeProfilesModal.tsx");
