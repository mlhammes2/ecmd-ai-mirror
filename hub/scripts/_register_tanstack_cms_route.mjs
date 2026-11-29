import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Create TanStack file route src/routes/cms.tsx (matching src/routes/security.tsx)
const cmsRoutePath = path.join(hubDir, "src", "routes", "cms.tsx");
fs.writeFileSync(
  cmsRoutePath,
  [
    'import { createFileRoute } from "@tanstack/react-router";',
    'import CmsStudio from "../pages/CmsStudio";',
    "",
    'export const Route = createFileRoute("/cms")({',
    "  component: CmsStudio,",
    "});",
    "",
  ].join("\n"),
  "utf8"
);

// 2. Clean any accidental injection in src/routeTree.gen.ts and register CmsRoute properly in TanStack routeTree.gen.ts
const treePath = path.join(hubDir, "src", "routeTree.gen.ts");
let tree = fs.readFileSync(treePath, "utf8");

// Revert any stray object injected next to '/security' by the generic regex
tree = tree.replace(/,\s*\{\s*id:\s*"cms"[\s\S]*?\}/g, "");

if (!tree.includes("CmsRouteImport")) {
  tree = tree.replace(
    "import { Route as SecurityRouteImport } from './routes/security'",
    "import { Route as CmsRouteImport } from './routes/cms'\nimport { Route as SecurityRouteImport } from './routes/security'"
  );

  tree = tree.replace(
    /const SecurityRoute = SecurityRouteImport\.update\(\{[\s\S]*?\}\) as any/,
    (match) =>
      `${match}\nconst CmsRoute = CmsRouteImport.update({\n  id: '/cms',\n  path: '/cms',\n  getParentRoute: () => rootRouteImport,\n} as any)`
  );

  // Fallback if `as any` is inside `.update({ ... } as any)`
  if (!tree.includes("const CmsRoute =")) {
    tree = tree.replace(
      /(const SecurityRoute = SecurityRouteImport\.update\(\{[\s\S]*?\}\))/,
      `$1\nconst CmsRoute = CmsRouteImport.update({\n  id: '/cms',\n  path: '/cms',\n  getParentRoute: () => rootRouteImport,\n} as any)`
    );
  }

  tree = tree.replace(
    /export interface FileRoutesByFullPath \{/,
    "export interface FileRoutesByFullPath {\n  '/cms': typeof CmsRoute"
  );
  tree = tree.replace(
    /export interface FileRoutesByTo \{/,
    "export interface FileRoutesByTo {\n  '/cms': typeof CmsRoute"
  );
  tree = tree.replace(
    /export interface FileRoutesById \{\s*__root__: typeof rootRouteImport/,
    "export interface FileRoutesById {\n  __root__: typeof rootRouteImport\n  '/cms': typeof CmsRoute"
  );
  tree = tree.replace(
    /fullPaths: ([^\n]+)/,
    (m, rest) => (rest.includes("'/cms'") ? m : `fullPaths: ${rest} | '/cms'`)
  );
  tree = tree.replace(
    /\bto: ([^\n]+)/,
    (m, rest) => (rest.includes("'/cms'") ? m : `to: ${rest} | '/cms'`)
  );
  tree = tree.replace(
    /\bid: ([^\n]+)/,
    (m, rest) => (rest.includes("'/cms'") ? m : `id: ${rest} | '/cms'`)
  );
  tree = tree.replace(
    /export interface RootRouteChildren \{/,
    "export interface RootRouteChildren {\n  CmsRoute: typeof CmsRoute"
  );
  tree = tree.replace(
    /(\x27\/security\x27:\s*\{[\s\S]*?parentRoute:\s*typeof rootRouteImport\s*\})/,
    `$1\n    '/cms': {\n      id: '/cms'\n      path: '/cms'\n      fullPath: '/cms'\n      preLoaderRoute: typeof CmsRouteImport\n      parentRoute: typeof rootRouteImport\n    }`
  );
  tree = tree.replace(
    /const rootRouteChildren: RootRouteChildren = \{/,
    "const rootRouteChildren: RootRouteChildren = {\n  CmsRoute: CmsRoute,"
  );

  fs.writeFileSync(treePath, tree, "utf8");
  console.log("Registered src/routes/cms.tsx and updated src/routeTree.gen.ts cleanly!");
}
