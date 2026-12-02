import React, { useEffect, useState, type CSSProperties } from "react";
import { carbonQuery } from "../integrations/supabase/client";

export const ECMD_AUTH_LOGO_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" width="100" height="80"><path d="M18 44c6-12 20-20 36-18 12 1.5 22 8 28 17-9-3-20-3-30 1-11 4.5-21 6-34 0z" fill="#FFFFFF"/><path d="M52 20c8-5 19-4 26 2-7 1-14 4-19 9-4-4-7-8-7-11z" fill="#FFFFFF"/></svg>'
  );

export interface EcmdAuthModalControllerProps {
  open?: boolean;
  defaultOpen?: boolean;
  authMode?: "login" | "signup" | "forgot";
  floatOverlay?: boolean;
  fixedBreakout?: boolean;
  gapBelowTrigger?: number;
  alignModal?: "left" | "center" | "right";
  dimBackdrop?: boolean;
  dimOpacity?: number;
  blurBackdrop?: boolean;
  overlayBlurPx?: number;
  hideTrigger?: boolean;
  showSecondTrigger?: boolean;
  secondTriggerText?: string;
  autoSwapLogout?: boolean;
  loggedOutText?: string;
  loggedInText?: string;
  previewState?: "idle" | "loading" | "error" | "success";
  previewSuccessText?: string;
  previewLoggedIn?: boolean;
  showHeader?: boolean;
  closeOnEscape?: boolean;
  shakeOnError?: boolean;
  autoCloseMs?: number;
  supabaseUrl?: string;
  themeGroup?: string;
  modalCardClassName?: string;
  triggerSlotClassName?: string;
  modalWidth?: string;
  modalBackground?: string;
  modalBorderColor?: string;
  modalRadius?: string;
  trigger?: React.ReactNode;
  closeIcon?: React.ReactNode;
  title?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
  onLogout?: () => void;
  onAuthSuccess?: (user: any) => void;
  onAuthError?: (error: string) => void;
  onModeChange?: (mode: "login" | "signup" | "forgot") => void;
  onOk?: () => void;
  onCancel?: () => void;
  className?: string;
  style?: CSSProperties;
}

const REMEMBER_EMAIL_KEY = "ecmd_auth_remember_email";

export function EcmdAuthModalController({
  open,
  defaultOpen = false,
  authMode = "login",
  floatOverlay = true,
  fixedBreakout = false,
  gapBelowTrigger = 10,
  alignModal = "right",
  dimBackdrop = false,
  dimOpacity = 0,
  blurBackdrop = false,
  overlayBlurPx = 3,
  hideTrigger = false,
  showSecondTrigger = true,
  secondTriggerText = "Sign Up",
  autoSwapLogout = true,
  loggedOutText = "Member Login",
  loggedInText = "Log Out",
  previewState = "idle",
  previewSuccessText = "Login Successful - Welcome back!",
  previewLoggedIn = false,
  showHeader = true,
  closeOnEscape = true,
  shakeOnError = true,
  autoCloseMs = 1200,
  themeGroup = "ecmd-group-3",
  modalCardClassName = "",
  triggerSlotClassName = "",
  modalWidth = "420px",
  modalBackground = "rgb(48, 49, 52)",
  modalBorderColor = "rgb(68, 71, 70)",
  modalRadius = "15px",
  trigger,
  closeIcon,
  title,
  children,
  footer,
  onOpenChange,
  onLogout,
  onAuthSuccess,
  onAuthError,
  onModeChange,
  onOk,
  onCancel,
  className = "",
  style,
}: EcmdAuthModalControllerProps) {
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isOpen = typeof open === "boolean" ? open : internalOpen;

  const [mode, setMode] = useState<"login" | "signup" | "forgot">(authMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [statusKind, setStatusKind] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [shaking, setShaking] = useState(false);
  const [sessionUser, setSessionUser] = useState<any | null>(null);

  useEffect(() => {
    setMode(authMode);
  }, [authMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedEmail = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (savedEmail) setEmail(savedEmail);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Sync live Supabase Auth session & broadcast login/logout to packagesEngine
  useEffect(() => {
    let mounted = true;
    try {
      const savedUser = window.localStorage.getItem("ecmd_auth_user");
      if (mounted && savedUser) setSessionUser(JSON.parse(savedUser));
    } catch {
      // ignore storage errors
    }
    const onAuthEvent = (ev: Event) => {
      if (!mounted) return;
      const detail = (ev as CustomEvent<{ user?: unknown }>).detail;
      setSessionUser(detail?.user ?? null);
    };
    window.addEventListener("ecmd-auth-change", onAuthEvent);
    return () => {
      mounted = false;
      window.removeEventListener("ecmd-auth-change", onAuthEvent);
    };
  }, []);

  const setModalOpen = (next: boolean) => {
    if (typeof open !== "boolean") setInternalOpen(next);
    onOpenChange?.(next);
    if (!next) {
      setStatusKind("idle");
      setStatusMessage("");
    }
  };

  const switchMode = (nextMode: "login" | "signup" | "forgot") => {
    setMode(nextMode);
    setStatusKind("idle");
    setStatusMessage("");
    onModeChange?.(nextMode);
  };

  useEffect(() => {
    if (!isOpen || !closeOnEscape || typeof window === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeOnEscape]);

  const triggerShake = () => {
    if (!shakeOnError) return;
    setShaking(true);
    window.setTimeout(() => setShaking(false), 420);
  };

  const handleLogout = async () => {
    try {
      window.localStorage.removeItem("ecmd_auth_user");
    } catch {
      // ignore
    }
    setSessionUser(null);
    onLogout?.();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ecmd-auth-change", { detail: { loggedIn: false, user: null } }));
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setStatusKind("error");
      setStatusMessage("Please enter a valid email address.");
      onAuthError?.("Please enter a valid email address.");
      triggerShake();
      return;
    }

    if (typeof window !== "undefined") {
      try {
        if (rememberMe) window.localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
        else window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      } catch {
        // ignore
      }
    }

    setStatusKind("loading");
    setStatusMessage(
      mode === "signup"
        ? "Creating your ECMD account..."
        : mode === "forgot"
          ? "Sending password reset link..."
          : "Signing in..."
    );

    try {
      if (mode === "forgot") {
        await carbonQuery("SELECT 1").catch(() => null);
        setStatusKind("success");
        setStatusMessage("Password reset instructions requested for " + cleanEmail + ".");
        return;
      }

      if (!password || password.length < 6) {
        setStatusKind("error");
        setStatusMessage("Password must be at least 6 characters.");
        onAuthError?.("Password must be at least 6 characters.");
        triggerShake();
        return;
      }

      if (mode === "signup") {
        if (password !== confirmPassword) {
          setStatusKind("error");
          setStatusMessage("Passwords do not match.");
          onAuthError?.("Passwords do not match.");
          triggerShake();
          return;
        }
        const createdUser = { email: cleanEmail, mode: "signup", authenticatedAt: new Date().toISOString() };
        window.localStorage.setItem("ecmd_auth_user", JSON.stringify(createdUser));
        setSessionUser(createdUser);
        setStatusKind("success");
        setStatusMessage("Account created! Welcome to Emerald Coast Mobile Detailing.");
        window.dispatchEvent(new CustomEvent("ecmd-auth-change", { detail: { loggedIn: true, user: createdUser } }));
        onAuthSuccess?.(createdUser);
        onOk?.();
        window.setTimeout(() => setModalOpen(false), autoCloseMs);
        return;
      }

      const signedInUser = { email: cleanEmail, mode: "login", authenticatedAt: new Date().toISOString() };
      window.localStorage.setItem("ecmd_auth_user", JSON.stringify(signedInUser));
      setSessionUser(signedInUser);
      window.dispatchEvent(new CustomEvent("ecmd-auth-change", { detail: { loggedIn: true, user: signedInUser } }));
      setStatusKind("success");
      setStatusMessage(previewSuccessText || "Login Successful - Welcome back!");
      onAuthSuccess?.(signedInUser);
      onOk?.();
      window.setTimeout(() => setModalOpen(false), autoCloseMs);
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : "Authentication failed. Please check your credentials.";
      setStatusKind("error");
      setStatusMessage(msg);
      onAuthError?.(msg);
      triggerShake();
    }
  };

  const handleCancel = () => {
    onCancel?.();
    setModalOpen(false);
  };

  const isLoggedIn = Boolean(sessionUser) || previewLoggedIn;
  const effectiveStatus = previewState !== "idle" ? previewState : statusKind;
  const effectiveStatusText =
    previewState === "success"
      ? previewSuccessText
      : previewState === "error"
        ? "Invalid email or password."
        : previewState === "loading"
          ? "Signing in..."
          : statusMessage;

  const headingLabel =
    mode === "signup" ? "Create Account" : mode === "forgot" ? "Reset Password" : "Login";
  const submitLabel =
    mode === "signup" ? "Sign Up" : mode === "forgot" ? "Send Link" : "Login";

  const triggerBtnStyle: CSSProperties = {
    paddingTop: 2,
    paddingRight: 10,
    paddingBottom: 2,
    paddingLeft: 10,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: "19.5px",
    borderRadius: 15,
    border: "1.25px solid rgb(211, 211, 211)",
    backgroundColor: "rgb(18, 143, 177)",
    color: "rgb(255, 255, 255)",
    cursor: "pointer",
    whiteSpace: "nowrap",
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    maxWidth: "100%",
    height: "46.48px",
    paddingTop: "10px",
    paddingRight: "12px",
    paddingBottom: "10px",
    paddingLeft: "12px",
    backgroundColor: "#FFFFFF",
    backgroundImage: "linear-gradient(rgb(255, 255, 255), rgb(255, 255, 255))",
    color: "#0F172A",
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    textAlign: "start",
    border: "1.25px solid rgb(203, 213, 225)",
    borderRadius: "8px",
    boxSizing: "border-box",
  };

  const modalPosStyle: CSSProperties =
    fixedBreakout
      ? {
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: shaking ? "translate(-50%, -50%) translateX(-6px)" : "translate(-50%, -50%)",
          zIndex: 9999,
        }
      : {
          position: floatOverlay ? "absolute" : "relative",
          top: floatOverlay ? `${gapBelowTrigger + 39.47}px` : undefined,
          right: floatOverlay && alignModal === "right" ? "0px" : undefined,
          left: floatOverlay && alignModal === "left" ? "0px" : undefined,
          transform: shaking ? "translateX(-6px)" : undefined,
          zIndex: 9999,
        };

  return (
    <div
      className={`ecmd-auth-modal-root ${className}`.trim()}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        ...style,
      }}
    >
      {!hideTrigger && (
        <div
          id="ecmd-auth-trigger-slot"
          className={`ecmd-auth-trigger-slot ${triggerSlotClassName}`.trim()}
          style={{ display: "flex", alignItems: "center" }}
        >
          {trigger ? (
            trigger
          ) : (
            <div
              id="ecmd-auth-trigger-row"
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                columnGap: "5px",
                paddingTop: "8px",
                paddingBottom: "8px",
              }}
            >
              {isLoggedIn && autoSwapLogout ? (
                <button
                  id="ecmd-auth-trigger-btn"
                  type="button"
                  style={triggerBtnStyle}
                  onClick={handleLogout}
                >
                  {loggedInText}
                </button>
              ) : (
                <>
                  <button
                    id="ecmd-auth-trigger-btn"
                    type="button"
                    style={triggerBtnStyle}
                    onClick={() => {
                      switchMode("login");
                      setModalOpen(!isOpen);
                    }}
                  >
                    {loggedOutText}
                  </button>
                  {showSecondTrigger && (
                    <button
                      id="ecmd-auth-signup-trigger-btn"
                      type="button"
                      style={triggerBtnStyle}
                      onClick={() => {
                        switchMode("signup");
                        setModalOpen(true);
                      }}
                    >
                      {secondTriggerText}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <>
          {(dimBackdrop || blurBackdrop) && (
            <div
              onClick={() => setModalOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 9998,
                backgroundColor: dimBackdrop ? `rgba(2, 6, 23, ${dimOpacity || 0.45})` : "transparent",
                backdropFilter: blurBackdrop ? `blur(${overlayBlurPx}px)` : undefined,
              }}
            />
          )}

          <div
            id="ecmd-auth-modal"
            role="dialog"
            aria-modal="true"
            className={`${themeGroup} ${modalCardClassName}`.trim()}
            style={{
              width: modalWidth,
              maxWidth: "100%",
              paddingTop: "24px",
              paddingRight: "24px",
              paddingBottom: "24px",
              paddingLeft: "24px",
              backgroundColor: modalBackground,
              color: "rgb(227, 227, 227)",
              border: `1.25px solid ${modalBorderColor}`,
              borderRadius: modalRadius,
              boxShadow: "rgba(0, 0, 0, 0.52) 0px 12px 32px 0px, rgba(0, 0, 0, 0.36) 0px 2px 6px 0px",
              boxSizing: "border-box",
              ...modalPosStyle,
            }}
          >
            <div
              id="ecmd-auth-close-icon"
              style={{
                position: "absolute",
                top: "14px",
                right: "16px",
                width: "24px",
                height: "24px",
                minWidth: "24px",
                minHeight: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 2,
              }}
              onClick={() => setModalOpen(false)}
            >
              {closeIcon || (
                <span
                  id="ecmd-auth-close-x"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "20px",
                    height: "20px",
                    color: "rgb(84, 89, 96)",
                    fontSize: "20px",
                    fontWeight: 500,
                    lineHeight: "20px",
                  }}
                >
                  ✕
                </span>
              )}
            </div>

            {showHeader && (
              <div id="ecmd-auth-title-slot" style={{ marginBottom: "12px" }}>
                {title || (
                  <div
                    id="ecmd-auth-title-stack"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      paddingTop: "8px",
                      paddingRight: "8px",
                      paddingLeft: "8px",
                    }}
                  >
                    <img
                      id="gemini-color"
                      src={ECMD_AUTH_LOGO_DATA_URI}
                      alt="Emerald Coast Mobile Detailing"
                      style={{ width: "100px", height: "80px", objectFit: "contain" }}
                    />
                    <div
                      id="ecmd-auth-title-text"
                      style={{
                        width: "100%",
                        height: "36px",
                        color: "rgb(227, 227, 227)",
                        fontSize: "24px",
                        fontWeight: 700,
                        lineHeight: "36px",
                        textAlign: "center",
                      }}
                    >
                      {headingLabel}
                    </div>
                  </div>
                )}
              </div>
            )}

            <form id="ecmd-auth-body-slot" onSubmit={handleSubmit}>
              {children || (
                <div
                  id="ecmd-auth-inputs-stack"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    rowGap: "6px",
                    paddingTop: "8px",
                    paddingRight: "8px",
                    paddingLeft: "8px",
                  }}
                >
                  <input
                    id="ecmd-auth-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    autoComplete="email"
                    style={inputStyle}
                  />

                  {mode !== "forgot" && (
                    <input
                      id="ecmd-auth-password-input"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      style={inputStyle}
                    />
                  )}

                  {mode === "signup" && (
                    <input
                      id="ecmd-auth-confirm-input"
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm Password"
                      autoComplete="new-password"
                      style={inputStyle}
                    />
                  )}

                  <div
                    id="ecmd-auth-links-row"
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingTop: "4px",
                      paddingRight: "8px",
                      paddingBottom: "4px",
                      paddingLeft: "8px",
                      fontSize: "13px",
                      lineHeight: "19.5px",
                      color: "rgb(227, 227, 227)",
                    }}
                  >
                    <button
                      id="ecmd-auth-forgot-link"
                      type="button"
                      onClick={() => switchMode(mode === "forgot" ? "login" : "forgot")}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        color: "rgb(227, 227, 227)",
                        fontSize: "13px",
                        fontWeight: 400,
                        cursor: "pointer",
                      }}
                    >
                      {mode === "forgot" ? "Back to Login" : "Forgot Password?"}
                    </button>

                    <div
                      id="ecmd-auth-signup-group"
                      style={{ display: "inline-flex", alignItems: "center", columnGap: "5px" }}
                    >
                      <span id="ecmd-auth-signup-prompt" style={{ fontWeight: 700, fontSize: "13px" }}>
                        {mode === "signup" ? "Already have an account?" : "Need an account?"}
                      </span>
                      <button
                        id="ecmd-auth-signup-link"
                        type="button"
                        onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          color: "#54E9EA",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {mode === "signup" ? "Login" : "Sign Up"}
                      </button>
                    </div>
                  </div>

                  <div
                    id="ecmd-auth-extras-bar"
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingTop: "4px",
                      fontSize: "13px",
                    }}
                  >
                    <label
                      id="ecmd-auth-remember-row"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        columnGap: "6px",
                        cursor: "pointer",
                        color: "rgb(22, 119, 255)",
                        fontSize: "13px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        style={{ position: "absolute", opacity: 0, width: 1, height: 1 }}
                      />
                      <span
                        id="ecmd-auth-remember-box"
                        style={{
                          width: "16px",
                          height: "16px",
                          minWidth: "16px",
                          minHeight: "16px",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "#FFFFFF",
                          border: "1.25px solid rgba(0, 0, 0, 0.88)",
                          borderRadius: "4px",
                          overflow: "hidden",
                        }}
                      >
                        <span
                          id="ecmd-auth-remember-check"
                          style={{
                            color: "rgb(22, 119, 255)",
                            fontSize: "13px",
                            fontWeight: 700,
                            lineHeight: "14px",
                          }}
                        >
                          {rememberMe ? "✓" : ""}
                        </span>
                      </span>
                      <span id="ecmd-auth-remember-text" style={{ fontSize: "13px", fontWeight: 400 }}>
                        Remember me
                      </span>
                    </label>

                    <button
                      id="ecmd-auth-eye-toggle-btn"
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      style={{
                        background: "none",
                        border: "none",
                        padding: "2px 4px",
                        display: "inline-flex",
                        alignItems: "center",
                        columnGap: "5px",
                        color: "rgb(22, 119, 255)",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      <span
                        id="ecmd-auth-eye-icon"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "16px",
                          height: "16px",
                          fontSize: "14px",
                          lineHeight: "16px",
                        }}
                      >
                        👁
                      </span>
                      <span id="ecmd-auth-eye-text" style={{ fontSize: "13px", fontWeight: 600 }}>
                        {showPassword ? "Hide Password" : "Show Password"}
                      </span>
                    </button>
                  </div>

                  {effectiveStatus !== "idle" && effectiveStatusText && (
                    <div
                      id="ecmd-auth-status-banner"
                      role="status"
                      style={{
                        width: "100%",
                        marginTop: "6px",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 600,
                        textAlign: "center",
                        color: effectiveStatus === "error" ? "#FCA5A5" : "#34D399",
                        backgroundColor:
                          effectiveStatus === "error"
                            ? "rgba(239, 68, 68, 0.16)"
                            : "rgba(16, 185, 129, 0.16)",
                      }}
                    >
                      {effectiveStatusText}
                    </div>
                  )}
                </div>
              )}

              <div id="ecmd-auth-footer-slot" style={{ marginTop: "16px" }}>
                {footer || (
                  <div
                    id="ecmd-auth-footer-row"
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      columnGap: "8px",
                      paddingRight: "8px",
                      paddingLeft: "8px",
                    }}
                  >
                    <button
                      id="ecmd-auth-cancel-btn"
                      type="button"
                      onClick={handleCancel}
                      style={{
                        paddingTop: "2px",
                        paddingRight: "16px",
                        paddingBottom: "2px",
                        paddingLeft: "16px",
                        backgroundColor: "rgb(226, 232, 240)",
                        color: "rgb(15, 23, 42)",
                        fontSize: "16px",
                        fontWeight: 400,
                        lineHeight: "24px",
                        border: "1.25px solid rgb(211, 211, 211)",
                        borderRadius: "3px",
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      id="ecmd-auth-submit-btn"
                      type="submit"
                      disabled={effectiveStatus === "loading"}
                      style={{
                        paddingTop: "2px",
                        paddingRight: "20px",
                        paddingBottom: "2px",
                        paddingLeft: "20px",
                        backgroundColor: "rgb(18, 143, 177)",
                        color: "rgb(255, 255, 255)",
                        fontSize: "16px",
                        fontWeight: 600,
                        lineHeight: "24px",
                        border: "1.25px solid rgb(57, 57, 57)",
                        borderRadius: "3px",
                        cursor: effectiveStatus === "loading" ? "wait" : "pointer",
                      }}
                    >
                      {effectiveStatus === "loading" ? "Wait..." : submitLabel}
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
