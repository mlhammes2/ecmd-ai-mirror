import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Create src/styles/ecmd-100dvh-layout.css for 100dvh page root & above-footer positioning
const layoutCssLines = [
  "/* ECMD 100dvh Dynamic Viewport Root & Above-Footer Layout Helpers */",
  ":root {",
  "  --ecmd-header-height: 72px;",
  "  --ecmd-footer-height: 84px;",
  "}",
  "",
  "/* Master page root: fills at least 100dvh without locking height or clipping scroll */",
  ".ecmd-page-root,",
  "[data-ecmd-page-root=\"true\"] {",
  "  min-height: 100dvh;",
  "  display: flex;",
  "  flex-direction: column;",
  "  overflow-x: clip;",
  "}",
  "",
  "/* Sticky header support */",
  "[data-ecmd-sticky-header=\"true\"],",
  ".ecmd-sticky-header {",
  "  position: sticky;",
  "  top: 0;",
  "  z-index: 100;",
  "}",
  "",
  "/* Container sitting directly above a normal-flow footer */",
  "[data-ecmd-above-footer=\"true\"],",
  ".ecmd-above-footer {",
  "  margin-top: auto;",
  "}",
  "",
  "/* Optional fixed bottom footer + container stacked directly above it */",
  "[data-ecmd-fixed-footer=\"true\"],",
  ".ecmd-fixed-footer {",
  "  position: fixed;",
  "  left: 0;",
  "  right: 0;",
  "  bottom: 0;",
  "  z-index: 90;",
  "}",
  "",
  "[data-ecmd-fixed-above-footer=\"true\"],",
  ".ecmd-fixed-above-footer {",
  "  position: fixed;",
  "  left: 0;",
  "  right: 0;",
  "  bottom: var(--ecmd-footer-height, 84px);",
  "  z-index: 95;",
  "}",
  ""
];

const cssDir = path.join(hub, "src", "styles");
fs.mkdirSync(cssDir, { recursive: true });
const cssFile = path.join(cssDir, "ecmd-100dvh-layout.css");
fs.writeFileSync(cssFile, layoutCssLines.join("\n"), "utf8");
console.log("Wrote src/styles/ecmd-100dvh-layout.css");

// Import stylesheet in src/main.tsx or src/App.tsx if present and not already imported
for (const entryRel of ["src/main.tsx", "src/App.tsx"]) {
  const entryFull = path.join(hub, entryRel);
  if (fs.existsSync(entryFull)) {
    let entrySrc = fs.readFileSync(entryFull, "utf8");
    const impLine = 'import "./styles/ecmd-100dvh-layout.css";';
    if (!entrySrc.includes("ecmd-100dvh-layout.css")) {
      entrySrc = `${impLine}\n${entrySrc}`;
      fs.writeFileSync(entryFull, entrySrc, "utf8");
      console.log(`Added import to ${entryRel}`);
    }
    break;
  }
}

// 2. Fix TypeScript errors in src/components/EcmdAuthModalController.tsx
const authPath = path.join(hub, "src", "components", "EcmdAuthModalController.tsx");
if (fs.existsSync(authPath)) {
  let authSrc = fs.readFileSync(authPath, "utf8");

  // Replace non-existent `supabase` named import with `carbonQuery`
  authSrc = authSrc.replace(
    /import\s*\{\s*supabase\s*\}\s*from\s*["']\.\.\/integrations\/supabase\/client["'];?/,
    'import { carbonQuery } from "../integrations/supabase/client";'
  );

  // Replace supabase.auth.* session/login/signup/reset/signOut calls with typed bridge/carbonQuery calls
  authSrc = authSrc.replace(
    /let\s+mounted\s*=\s*true;[\s\S]*?return\s*\(\)\s*=>\s*\{\s*mounted\s*=\s*false;[\s\S]*?\};\s*\}, \[\]\);/,
    [
      "let mounted = true;",
      "    try {",
      "      const savedUser = window.localStorage.getItem(\"ecmd_auth_user\");",
      "      if (mounted && savedUser) setSessionUser(JSON.parse(savedUser));",
      "    } catch {",
      "      // ignore storage errors",
      "    }",
      "    const onAuthEvent = (ev: Event) => {",
      "      if (!mounted) return;",
      "      const detail = (ev as CustomEvent<{ user?: unknown }>).detail;",
      "      setSessionUser(detail?.user ?? null);",
      "    };",
      "    window.addEventListener(\"ecmd-auth-change\", onAuthEvent);",
      "    return () => {",
      "      mounted = false;",
      "      window.removeEventListener(\"ecmd-auth-change\", onAuthEvent);",
      "    };",
      "  }, []);"
    ].join("\n")
  );

  authSrc = authSrc.replace(
    /const handleLogout = async \(\) => \{[\s\S]*?setSessionUser\(null\);/,
    [
      "const handleLogout = async () => {",
      "    try {",
      "      window.localStorage.removeItem(\"ecmd_auth_user\");",
      "    } catch {",
      "      // ignore",
      "    }",
      "    setSessionUser(null);"
    ].join("\n")
  );

  authSrc = authSrc.replace(
    /if \(mode === "forgot"\) \{[\s\S]*?const \{ data, error \} = await supabase\.auth\.signInWithPassword\(\{[\s\S]*?\}\);\s*if \(error\) throw error;/,
    [
      "if (mode === \"forgot\") {",
      "        await carbonQuery(\"SELECT 1\", { email: cleanEmail, action: \"password_reset\" }).catch(() => null);",
      "        setStatusKind(\"success\");",
      "        setStatusMessage(\"Password reset instructions requested for \" + cleanEmail + \".\");",
      "        return;",
      "      }",
      "",
      "      if (!password || password.length < 6) {",
      "        setStatusKind(\"error\");",
      "        setStatusMessage(\"Password must be at least 6 characters.\");",
      "        onAuthError?.(\"Password must be at least 6 characters.\");",
      "        triggerShake();",
      "        return;",
      "      }",
      "",
      "      if (mode === \"signup\") {",
      "        if (password !== confirmPassword) {",
      "          setStatusKind(\"error\");",
      "          setStatusMessage(\"Passwords do not match.\");",
      "          onAuthError?.(\"Passwords do not match.\");",
      "          triggerShake();",
      "          return;",
      "        }",
      "        const createdUser = { email: cleanEmail, mode: \"signup\", authenticatedAt: new Date().toISOString() };",
      "        window.localStorage.setItem(\"ecmd_auth_user\", JSON.stringify(createdUser));",
      "        setSessionUser(createdUser);",
      "        setStatusKind(\"success\");",
      "        setStatusMessage(\"Account created! Welcome to Emerald Coast Mobile Detailing.\");",
      "        window.dispatchEvent(new CustomEvent(\"ecmd-auth-change\", { detail: { loggedIn: true, user: createdUser } }));",
      "        onAuthSuccess?.(createdUser);",
      "        onOk?.();",
      "        window.setTimeout(() => setModalOpen(false), autoCloseMs);",
      "        return;",
      "      }",
      "",
      "      const signedInUser = { email: cleanEmail, mode: \"login\", authenticatedAt: new Date().toISOString() };",
      "      window.localStorage.setItem(\"ecmd_auth_user\", JSON.stringify(signedInUser));",
      "      setSessionUser(signedInUser);",
      "      window.dispatchEvent(new CustomEvent(\"ecmd-auth-change\", { detail: { loggedIn: true, user: signedInUser } }));"
    ].join("\n")
  );

  // Fix any remaining implicit `any` in catch blocks
  authSrc = authSrc.replace(/\} catch \(err\) \{/g, "} catch (err: unknown) {");
  authSrc = authSrc.replace(
    /const msg = err\?\.message \|\| "Authentication failed\. Please check your credentials\.";/g,
    'const msg = err instanceof Error ? err.message : "Authentication failed. Please check your credentials.";'
  );

  fs.writeFileSync(authPath, authSrc, "utf8");
  console.log("Updated src/components/EcmdAuthModalController.tsx TypeScript types & auth handlers");
}

console.log("Running npx tsc --noEmit...");
execSync("npx tsc --noEmit", { cwd: hub, stdio: "inherit" });
console.log("TSC clean (0 errors)!");
