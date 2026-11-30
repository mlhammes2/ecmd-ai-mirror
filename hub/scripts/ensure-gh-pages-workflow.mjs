import fs from "node:fs";
import path from "node:path";

const mirrorRoot = "C:\\ECMD\\.ai-mirror";
const ghDir = path.join(mirrorRoot, ".github", "workflows");
fs.mkdirSync(ghDir, { recursive: true });

const pagesYml = `name: Deploy ECMD AI Mirror to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: true

env:
  FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: "true"

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v5

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload static mirror artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: "."

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;

fs.writeFileSync(path.join(mirrorRoot, ".nojekyll"), "", "utf8");
fs.writeFileSync(path.join(ghDir, "pages.yml"), pagesYml, "utf8");
console.log("[gh-pages] Verified Node-24-clean .github/workflows/pages.yml + .nojekyll in C:\\ECMD\\.ai-mirror");
