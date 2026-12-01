# Emerald Coast Detailing Hub

Create a clean, blank dark-mode React + Tailwind + TypeScript application shell for Emerald Coast Mobile Detailing (ECMD) with routes for / (Home), /booking-hq (Booking HQ), /detailer-portal (Detailer Portal), and /console (Command Console), ready for Supabase and GitHub sync.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5d22b524-536e-4326-b442-c5d479416f6a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm â€” [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```




BOOT-UP REMINDER: (1) Switch to epen -> agy (#ECMD_AI!) whenever unsure or needing direct edits on C:\ECMD. (2) Run the scoped PowerShell reader when notified to pull files blocked by PERMISSION_DENIED or hidden from the assistant.

## Named Workflow Term: `Wix Parity Migration` (`WPM`)

Whenever the user invokes **`Wix Parity Migration`** (or **`WPM`**) and provides a function description, legacy Wix JS file (e.g., `fileWhatsIncludedG.js`, `fileSummary.js`), or Wix `$w("#...")` element names, execute this exact 3-step workflow:

1. **Copy-Paste Plasmic Element IDs List (Mandatory First Output):** Immediately provide a clean, ready-to-paste list of exact HTML `id` strings (stripped of `#` prefixes) so the user can paste them straight into Plasmic's **HTML attributes → ID** field, paired with each element's role and expand/collapse rule.
2. **1:1 Behavior & State Engine:** Port the exact Wix click handlers, `Container: Variants` (`ecmd-msb-set-state`) transitions, `returnBreadcrumb` navigation, bullet/HTML formatting, and conditional expand/collapse logic into TypeScript.
3. **CMS / Media Data Wiring:** Bind the matching CSV / Supabase columns in `/data/wix-cms-exports/` (automatically resolving `wix:image://v1/...` and `wix:video://v1/...` URIs).
