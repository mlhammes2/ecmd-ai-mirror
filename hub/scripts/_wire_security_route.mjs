import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const secPath = path.join(hubRoot, "src", "pages", "SecurityPage.tsx");

let secCode = fs.readFileSync(secPath, "utf8");
secCode = secCode.replace(
  /const effectiveRls =\s*rlsOverrides\[t\.table_name\] !== undefined\s*\?\s*rlsOverrides\[t\.table_name\]\s*:\s*Boolean\(t\.rls_enabled\);/g,
  "const effectiveRls = rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled);"
);
secCode = secCode.replace(
  /const desired =\s*rlsOverrides\[t\.table_name\] !== undefined\s*\?\s*rlsOverrides\[t\.table_name\]\s*:\s*Boolean\(t\.rls_enabled\);/g,
  "const desired = rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled);"
);
secCode = secCode.replace(
  /rlsOverrides\[t\.table_name\] !== undefined \? rlsOverrides\[t\.table_name\] : Boolean\(t\.rls_enabled\)/g,
  "(rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled))"
);
secCode = secCode.replace(
  /onChange=\{\(\) => toggleTableRls\(r\.name, r\.rlsOn\)\}/g,
  "onChange={() => toggleTableRls(r.name, Boolean(r.rlsOn))}"
);
fs.writeFileSync(secPath, secCode, "utf8");
console.log("Coerced boolean states in src/pages/SecurityPage.tsx");

const routePath = path.join(hubRoot, "src", "routes", "security.tsx");
fs.writeFileSync(
  routePath,
  `import { createFileRoute } from "@tanstack/react-router";\nimport SecurityPage from "../pages/SecurityPage";\n\nexport const Route = createFileRoute("/security")({\n  component: SecurityPage,\n});\n`,
  "utf8"
);
console.log("Created src/routes/security.tsx");

const navPath = path.join(hubRoot, "src", "components", "layout", "nav-links.ts");
if (fs.existsSync(navPath)) {
  let navCode = fs.readFileSync(navPath, "utf8");
  if (!navCode.includes('"/security"')) {
    navCode = navCode.replace(
      /(\{ to: "\/errors", label: "Errors & Issues" \},?)/,
      '$1\n  { to: "/security", label: "Security" },'
    );
    fs.writeFileSync(navPath, navCode, "utf8");
    console.log("Added /security to src/components/layout/nav-links.ts");
  }
}
