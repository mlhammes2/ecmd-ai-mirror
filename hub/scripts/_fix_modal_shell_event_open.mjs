import fs from "node:fs";
import path from "node:path";

const shellPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdModalShell.tsx");
let src = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

// 1. Replace the ecmd-open-whats-included-modal block + open state logic cleanly
const oldBlockRe = /const \[internalOpen, setInternalOpen\] = useState<boolean>\(defaultOpen\);[\s\S]*?const setModalOpenState = \(nextOpen: boolean\) => \{[\s\S]*?\};/;

if (!oldBlockRe.test(src)) {
  throw new Error("Could not locate internalOpen / setModalOpenState block in EcmdModalShell.tsx");
}

const newBlock = `const [internalOpen, setInternalOpen] = useState<boolean>(defaultOpen);
  const [eventForcedOpen, setEventForcedOpen] = useState<boolean>(false);
  const [triggerPayload, setTriggerPayload] = useState<any>(null);
  const [anchorPos, setAnchorPos] = useState<{ top: number; left: number } | null>(null);

  const triggerHostRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const activeAnchorElRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOpenWi = (e: Event) => {
      const ce = e as CustomEvent;
      const targetId = String(ce.detail?.modalId || "whatsIncludedModal").trim().toLowerCase();
      const myId = String(id || "").trim().toLowerCase();
      const myModalId = String(modalId || "").trim().toLowerCase();
      const hostEl = triggerHostRef.current;
      const hostId = String(hostEl?.id || "").trim().toLowerCase();
      const hasMatchingAncestor = Boolean(hostEl && hostEl.closest(\`#\${ce.detail?.modalId || "whatsIncludedModal"}\`));
      const isMatch =
        myId === targetId ||
        myModalId === targetId ||
        hostId === targetId ||
        hasMatchingAncestor;

      if (isMatch) {
        setTriggerPayload(ce.detail ?? null);
        setInternalOpen(true);
        setEventForcedOpen(true);
      }
    };
    window.addEventListener("ecmd-open-whats-included-modal", onOpenWi);
    return () => window.removeEventListener("ecmd-open-whats-included-modal", onOpenWi);
  }, [id, modalId]);

  const isControlled = typeof open === "boolean";
  const studioPreviewActive = Boolean(previewOpen && isStudioDesignCanvas());
  const isOpen = studioPreviewActive || eventForcedOpen || (isControlled ? Boolean(open) : internalOpen);

  const setModalOpenState = (nextOpen: boolean) => {
    if (!nextOpen) setEventForcedOpen(false);
    if (!isControlled) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };`;

src = src.replace(oldBlockRe, newBlock);

// 2. Ensure `id={id || undefined}` is forwarded onto the mounted triggerHostRef wrapper div
if (!src.includes("ref={triggerHostRef}\n") && src.includes("ref={triggerHostRef}")) {
  src = src.replace(
    /ref=\{triggerHostRef\}(?![^>]*\bid=)/,
    'ref={triggerHostRef} id={id || undefined}'
  );
}

fs.writeFileSync(shellPath, src, "utf8");
console.log("Updated EcmdModalShell.tsx: eventForcedOpen + live id/modalId/hostRef matching");
