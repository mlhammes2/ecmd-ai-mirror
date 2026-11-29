export interface BlueprintNode {
  tag: string;
  id?: string;
  className?: string;
  plasmicName?: string;
  text?: string;
  attrs?: Record<string, string>;
  rect: { width: number; height: number; x: number; y: number };
  styles: Record<string, string>;
  children: BlueprintNode[];
}

const STYLE_KEYS = [
  "display", "flexDirection", "alignItems", "justifyContent", "gap", "rowGap", "columnGap",
  "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight",
  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "marginTop", "marginRight", "marginBottom", "marginLeft",
  "backgroundColor", "backgroundImage", "color", "fontSize", "fontWeight", "fontFamily",
  "lineHeight", "letterSpacing", "textAlign",
  "borderTopWidth", "borderTopStyle", "borderTopColor", "borderRadius",
  "boxShadow", "opacity", "position", "top", "right", "bottom", "left", "zIndex"
] as const;

export function serializeDomSubtree(el: Element, depth = 0): BlueprintNode {
  const htmlEl = el as HTMLElement;
  const cs = window.getComputedStyle(htmlEl);
  const r = htmlEl.getBoundingClientRect();
  const styles: Record<string, string> = {};
  for (const k of STYLE_KEYS) {
    const v = (cs as any)[k];
    if (v && v !== "none" && v !== "normal" && v !== "0px" && v !== "auto" && v !== "rgba(0, 0, 0, 0)") {
      styles[k] = String(v);
    }
  }
  const attrs: Record<string, string> = {};
  for (const a of Array.from(el.attributes)) {
    if (a.name === "class" || a.name === "style" || a.name === "id") continue;
    if (a.name.startsWith("data-") || ["type", "placeholder", "src", "alt", "role", "aria-label", "value"].includes(a.name)) {
      attrs[a.name] = a.value;
    }
  }
  const directText = el.children.length === 0 ? (el.textContent || "").trim() : "";
  const pName = (el.getAttribute("data-plasmic-name") || "").trim();
  const clsName = typeof htmlEl.className === "string" ? htmlEl.className.trim() : "";

  const node: BlueprintNode = {
    tag: el.tagName.toLowerCase(),
    rect: {
      width: Math.round(r.width * 100) / 100,
      height: Math.round(r.height * 100) / 100,
      x: Math.round(r.x * 100) / 100,
      y: Math.round(r.y * 100) / 100,
    },
    styles,
    children: depth < 14 ? Array.from(el.children).map((c) => serializeDomSubtree(c, depth + 1)) : [],
  };
  if (htmlEl.id) node.id = htmlEl.id;
  if (clsName) node.className = clsName;
  if (pName) node.plasmicName = pName;
  if (directText) node.text = directText;
  if (Object.keys(attrs).length > 0) node.attrs = attrs;
  return node;
}

export async function captureCanvasBlueprints(targetHint?: Element | null): Promise<any> {
  if (typeof document === "undefined") return null;
  const authTargets = Array.from(
    document.querySelectorAll(
      '[data-plasmic-name*="Auth" i], [class*="AuthModel" i], .ecmd-auth-modal-root, #ecmd-auth-trigger-row, #ecmd-auth-inputs-stack, [id^="ecmd-auth-"]'
    )
  );
  const topRoots = authTargets.filter(
    (node) => !authTargets.some((other) => other !== node && other.contains(node))
  );
  const payload = {
    capturedAt: new Date().toISOString(),
    url: window.location.href,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    focusedTarget: targetHint ? serializeDomSubtree(targetHint) : null,
    authRoots: topRoots.map((r) => serializeDomSubtree(r)),
  };
  for (const endpoint of ["http://localhost:8080/__ecmd_canvas_blueprint", "/__ecmd_canvas_blueprint"]) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) break;
    } catch {
      // try next
    }
  }
  return payload;
}
