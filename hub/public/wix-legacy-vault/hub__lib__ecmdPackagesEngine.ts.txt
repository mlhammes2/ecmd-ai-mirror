import { autoHealPackageScopeButtons } from "../components/EcmdPackagesRepeater";
import { startWhatsIncludedDomEngine } from "./ecmdWhatsIncludedEngine";

/**
 * Lightweight DOM observer that keeps Plasmic package scope/CTA hooks synchronized
 * across document and same-origin artboard iframes. Returns a cleanup disposer.
 */
export function startPackagesDomEngine(doc?: Document | null): () => void {
  if (!doc || typeof doc.querySelectorAll !== "function") {
    return () => {};
  }
  const heal = () => {
    try {
      const cards = doc.querySelectorAll(".ecmd-package-card, .ecmd-packages-repeater-root");
      cards.forEach((el) => {
        if (el instanceof HTMLElement) {
          autoHealPackageScopeButtons(el);
        }
      });
    } catch {
      // Ignore transient DOM mutation states
    }
  };
  heal();
  if (typeof MutationObserver === "undefined" || !doc.body) {
    return () => {};
  }
  const stopWi = startWhatsIncludedDomEngine(doc);
  const obs = new MutationObserver(() => heal());
  obs.observe(doc.body, { childList: true, subtree: true });
  return () => {
    stopWi();
    obs.disconnect();
  };
}
