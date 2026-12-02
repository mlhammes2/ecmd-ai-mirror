import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { broadcastEcmdCmsUpdate } from "../lib/ecmdServicePackagesCsvLoader";

interface CsvCatalogItem {
  file: string;
  rowCount: number;
  colCount: number;
  updatedAt: string;
}

interface SortRule {
  id: string;
  colName: string;
  dir: "asc" | "desc";
}

interface CellCoord {
  rPos: number; // index into filteredRowIndices
  vCol: number; // index into visibleColOrder
}

interface PersistedGridLayout {
  colOrder?: string[];
  hiddenCols?: string[];
  colWidths?: Record<string, number>;
  frozenCount?: number;
}

const PRIORITY_FILES = [
  "servicePackages.csv",
  "What_s+Included+(Auto).csv",
  "Vehicle+Categories.csv",
  "Site+Buttons.csv",
  "Discounts.csv",
  "Promo+Codes.csv",
];

const PLAIN_ENGLISH_TITLES: Record<string, string> = {
  "servicePackages.csv": "Service Packages",
  "What_s+Included+(Auto).csv": "What's Included (Auto)",
  "Vehicle+Categories.csv": "Vehicle Categories",
  "Site+Buttons.csv": "Site & Menu Buttons",
  "Discounts.csv": "Automatic Discounts",
  "Promo+Codes.csv": "Promo & Coupon Codes",
  "Customer+Profiles.csv": "Customer Profiles",
  "Customer+Vehicles.csv": "Customer Vehicles",
  "Customer+Contacts.csv": "Customer Contacts",
  "Customer+Locations.csv": "Customer Locations",
  "Contractors.csv": "Detailers & Contractors",
  "Scheduled+Jobs.csv": "Scheduled Jobs",
  "Bookings.csv": "Bookings",
  "Availability+Rules.csv": "Availability Rules",
  "Calendar+Time+Slots.csv": "Calendar Time Slots",
  "Active+Subscriptions.csv": "Active Subscriptions",
  "Payment+Methods.csv": "Saved Payment Methods",
  "Global+Settings.csv": "Global Site Settings",
  "Login+Security.csv": "Login & Security Logs",
  "Profile+Buttons.csv": "Member Profile Buttons",
  "Code+and+Blueprints.csv": "Code & Blueprints",
  "AI+Brain+Master+Index.csv": "AI Brain Master Index",
  "AI+Capabilities+Rules.csv": "AI Capabilities & Rules",
  "AI+Persona+Response+Rules.csv": "AI Persona & Tone Rules",
  "Sync+Errors.csv": "Legacy Sync Errors",
  "Temporary+Data.csv": "Temporary Cart & Drafts",
};

function getFriendlyCsvTitle(filename: string): string {
  if (PLAIN_ENGLISH_TITLES[filename]) return PLAIN_ENGLISH_TITLES[filename]!;
  return filename
    .replace(/\.csv$/i, "")
    .replace(/What_s/gi, "What's")
    .replace(/[+_]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
}

function hasHtmlOrEntityCode(raw: string): boolean {
  if (!raw) return false;
  return /<[a-z!/][^>]*>|&(?:nbsp|amp|quot|apos|#39|lt|gt|mdash|ndash|bull);/i.test(raw);
}

function stripHtmlForDisplay(raw: string): string {
  if (!raw) return "";
  if (!hasHtmlOrEntityCode(raw)) return raw;
  return raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>|<\/div>|<\/h[1-6]>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&bull;/gi, "•")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function resolveImagePreviewUrl(raw: string): string | null {
  const s = (raw || "").trim();
  if (!s) return null;
  if (s.toLowerCase().startsWith("wix:image://v1/")) {
    const rest = s.slice("wix:image://v1/".length).split("#")[0] || "";
    const mediaId = rest.split("/")[0] || "";
    return mediaId ? `https://static.wixstatic.com/media/${mediaId}` : null;
  }
  if (/^(https?:\/\/|\/|data:image\/)/i.test(s)) {
    if (/^data:image\//i.test(s)) return s;
    if (/\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(s) || s.includes("wixstatic.com/media/")) {
      return s;
    }
  }
  return null;
}

function smartCompareCells(aRaw: string, bRaw: string): number {
  const a = stripHtmlForDisplay(aRaw ?? "").trim();
  const b = stripHtmlForDisplay(bRaw ?? "").trim();
  if (a === b) return 0;
  if (a === "") return 1;
  if (b === "") return -1;
  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && /^-?\d+(\.\d+)?$/.test(a) && /^-?\d+(\.\d+)?$/.test(b)) {
    return numA - numB;
  }
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

function parseTsvClipboard(text: string): string[][] {
  const clean = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const trimmed = clean.endsWith("\n") ? clean.slice(0, -1) : clean;
  if (!trimmed) return [[""]];
  return trimmed.split("\n").map((line) => line.split("\t"));
}

const LAYOUT_STORAGE_PREFIX = "ecmd_cms_excel_layout_v1:";

export default function CmsStudio() {
  const [catalog, setCatalog] = useState<CsvCatalogItem[]>([]);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [activeFile, setActiveFile] = useState<string>("What_s+Included+(Auto).csv");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);

  // Undo / Redo history
  const [undoStack, setUndoStack] = useState<string[][][]>([]);
  const [redoStack, setRedoStack] = useState<string[][][]>([]);

  // Search, Filters & Multi-Sort Priority Rules
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("ALL");
  const [stripCodeView, setStripCodeView] = useState<boolean>(true);
  const [sortRules, setSortRules] = useState<SortRule[]>([]);
  const [sortEnabled, setSortEnabled] = useState<boolean>(true);
  const justDraggedColRef = useRef<boolean>(false);
  const [sortPopupOpen, setSortPopupOpen] = useState<boolean>(false);
  const [sortTriggerVersion, setSortTriggerVersion] = useState<number>(0);

  // Column Reorder, Show/Hide, Widths & Freeze
  const [colOrder, setColOrder] = useState<string[]>([]);
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set());
  const [colWidths, setColWidths] = useState<Record<string, number>>({});
  const [frozenCount, setFrozenCount] = useState<number>(1);
  const [columnsPopupOpen, setColumnsPopupOpen] = useState<boolean>(false);
  const [colSearch, setColSearch] = useState<string>("");
  const [dragColName, setDragColName] = useState<string | null>(null);

  // Excel Range Selection & Inline Editing
  const [selStart, setSelStart] = useState<CellCoord | null>(null);
  const [selEnd, setSelEnd] = useState<CellCoord | null>(null);
  const [isDraggingCells, setIsDraggingCells] = useState<boolean>(false);
  const [editingCell, setEditingCell] = useState<{ rIdx: number; cIdx: number } | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>("");

  // Scrollable Overflow & Image Inspector Modal
  const [inspectorCell, setInspectorCell] = useState<{ rIdx: number; cIdx: number } | null>(null);
  const [inspectorMode, setInspectorMode] = useState<"clean" | "raw">("clean");
  const [inspectorDraft, setInspectorDraft] = useState<string>("");

  // Save / Status / Package Scaffolding
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [newTierName, setNewTierName] = useState<string>("");
  const [newTierSubtitle, setNewTierSubtitle] = useState<string>("Concierge Finish");

  const gridContainerRef = useRef<HTMLDivElement | null>(null);

  const pushUndoSnapshot = useCallback((prevRows: string[][]) => {
    const snap = prevRows.map((r) => [...r]);
    setUndoStack((st) => [...st.slice(-49), snap]);
    setRedoStack([]);
  }, []);

  const persistLayout = useCallback(
    (file: string, nextOrder: string[], nextHidden: Set<string>, nextWidths: Record<string, number>, nextFrozen: number) => {
      if (typeof window === "undefined" || !file) return;
      try {
        const data: PersistedGridLayout = {
          colOrder: nextOrder,
          hiddenCols: Array.from(nextHidden),
          colWidths: nextWidths,
          frozenCount: nextFrozen,
        };
        window.localStorage.setItem(LAYOUT_STORAGE_PREFIX + file, JSON.stringify(data));
      } catch {}
    },
    []
  );

  const loadCatalogList = async () => {
    try {
      const res = await fetch("/__ecmd_cms_api");
      const data = await res.json();
      if (data?.ok && Array.isArray(data.files)) {
        const sorted = [...data.files].sort((a, b) => {
          const ia = PRIORITY_FILES.indexOf(a.file);
          const ib = PRIORITY_FILES.indexOf(b.file);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return getFriendlyCsvTitle(a.file).localeCompare(getFriendlyCsvTitle(b.file));
        });
        setCatalog(sorted);
      }
    } catch {
      setStatusMsg("Failed to connect to /__ecmd_cms_api dev middleware.");
    }
  };

  const loadFile = async (filename: string) => {
    setStatusMsg("Loading " + getFriendlyCsvTitle(filename) + "...");
    try {
      const res = await fetch(`/__ecmd_cms_api?file=${encodeURIComponent(filename)}`);
      const data = await res.json();
      if (data?.ok) {
        const nextHeaders: string[] = data.headers || [];
        setActiveFile(filename);
        setHeaders(nextHeaders);
        setRows(data.rows || []);
        setUndoStack([]);
        setRedoStack([]);
        setDirty(false);
        setLevelFilter("ALL");
        setSelStart(null);
        setSelEnd(null);
        setEditingCell(null);
        setInspectorCell(null);

        // Hydrate saved column order, hidden columns, widths & freeze count
        let restoredOrder = [...nextHeaders];
        let restoredHidden = new Set<string>();
        let restoredWidths: Record<string, number> = {};
        let restoredFrozen = 1;

        if (typeof window !== "undefined") {
          try {
            const rawLayout = window.localStorage.getItem(LAYOUT_STORAGE_PREFIX + filename);
            if (rawLayout) {
              const parsed = JSON.parse(rawLayout) as PersistedGridLayout;
              if (Array.isArray(parsed.colOrder)) {
                const validSaved = parsed.colOrder.filter((h) => nextHeaders.includes(h));
                const missingNew = nextHeaders.filter((h) => !validSaved.includes(h));
                restoredOrder = [...validSaved, ...missingNew];
              }
              if (Array.isArray(parsed.hiddenCols)) {
                restoredHidden = new Set(parsed.hiddenCols.filter((h) => nextHeaders.includes(h)));
              }
              if (parsed.colWidths && typeof parsed.colWidths === "object") {
                restoredWidths = parsed.colWidths;
              }
              if (typeof parsed.frozenCount === "number") {
                restoredFrozen = Math.max(0, Math.min(3, parsed.frozenCount));
              }
            }
          } catch {}
        }

        setColOrder(restoredOrder);
        setHiddenCols(restoredHidden);
        setColWidths(restoredWidths);
        setFrozenCount(restoredFrozen);

        const hasTierSort = nextHeaders.find((h) => h.toLowerCase() === "tiersort");
        const hasSort = nextHeaders.find((h) => h.toLowerCase() === "sort" || h.toLowerCase() === "sort_order");
        if (hasTierSort && hasSort && hasTierSort !== hasSort) {
          setSortRules([
            { id: "sr_1", colName: hasTierSort, dir: "asc" },
            { id: "sr_2", colName: hasSort, dir: "asc" },
          ]);
        } else if (hasTierSort) {
          setSortRules([{ id: "sr_1", colName: hasTierSort, dir: "asc" }]);
        } else if (hasSort) {
          setSortRules([{ id: "sr_1", colName: hasSort, dir: "asc" }]);
        } else {
          setSortRules([]);
        }
        setSortTriggerVersion((v) => v + 1);
        setStatusMsg(`Loaded ${getFriendlyCsvTitle(filename)} (${(data.rows || []).length} rows · ${nextHeaders.length} columns)`);
      } else {
        setStatusMsg(data?.error || "Error loading CSV");
      }
    } catch {
      setStatusMsg("Network error loading " + filename);
    }
  };

  useEffect(() => {
    loadCatalogList();
    loadFile("What_s+Included+(Auto).csv");
  }, []);

  useEffect(() => {
    const onGlobalUp = () => setIsDraggingCells(false);
    window.addEventListener("mouseup", onGlobalUp);
    return () => window.removeEventListener("mouseup", onGlobalUp);
  }, []);

  const visibleColNames = useMemo(() => {
    const base = colOrder.length === headers.length ? colOrder : headers;
    return base.filter((h) => !hiddenCols.has(h));
  }, [colOrder, headers, hiddenCols]);

  const visibleColIndices = useMemo(
    () => visibleColNames.map((h) => headers.indexOf(h)).filter((idx) => idx >= 0),
    [visibleColNames, headers]
  );

  const levelColIdx = useMemo(
    () => headers.findIndex((h) => ["packagelevel", "package level", "whatsincluded", "whats included"].includes(h.toLowerCase())),
    [headers]
  );

  const uniqueLevels = useMemo(() => {
    if (levelColIdx < 0) return [];
    const set = new Set<string>();
    rows.forEach((r) => {
      const raw = (r[levelColIdx] || "").trim();
      if (!raw) return;
      if (raw.startsWith("[")) {
        try {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) arr.forEach((x) => x && set.add(String(x).trim()));
          return;
        } catch {}
      }
      set.add(raw);
    });
    return Array.from(set);
  }, [rows, levelColIdx]);

  // Multi-column priority sort (recomputed only when sort rules or row count/trigger change so cells don't jump mid-typing!)
  const orderedIndices = useMemo(() => {
    const base = rows.map((_, idx) => idx);
    if (!sortEnabled || sortRules.length === 0) return base;
    return [...base].sort((idxA, idxB) => {
      const rowA = rows[idxA] || [];
      const rowB = rows[idxB] || [];
      for (const rule of sortRules) {
        if (rule.colName === "__ROW_ORDER__") {
          const diff = idxA - idxB;
          if (diff !== 0) return rule.dir === "asc" ? diff : -diff;
          continue;
        }
        const cIdx = headers.indexOf(rule.colName);
        if (cIdx < 0) continue;
        const cmp = smartCompareCells(rowA[cIdx] ?? "", rowB[cIdx] ?? "");
        if (cmp !== 0) return rule.dir === "asc" ? cmp : -cmp;
      }
      return idxA - idxB;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length, headers, sortEnabled, sortRules, sortTriggerVersion]);

  const filteredRowIndices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderedIndices.filter((rIdx) => {
      const r = rows[rIdx] || [];
      if (levelFilter !== "ALL" && levelColIdx >= 0) {
        const cellVal = (r[levelColIdx] || "").toLowerCase();
        if (!cellVal.includes(levelFilter.toLowerCase())) return false;
      }
      if (!q) return true;
      return r.some((cell) => (cell || "").toLowerCase().includes(q) || stripHtmlForDisplay(cell || "").toLowerCase().includes(q));
    });
  }, [orderedIndices, rows, search, levelFilter, levelColIdx]);

  const selectionBounds = useMemo(() => {
    if (!selStart || !selEnd) return null;
    const minR = Math.min(selStart.rPos, selEnd.rPos);
    const maxR = Math.max(selStart.rPos, selEnd.rPos);
    const minC = Math.min(selStart.vCol, selEnd.vCol);
    const maxC = Math.max(selStart.vCol, selEnd.vCol);
    return {
      minR,
      maxR,
      minC,
      maxC,
      cellCount: (maxR - minR + 1) * (maxC - minC + 1),
    };
  }, [selStart, selEnd]);

  const isCellSelected = (rPos: number, vCol: number): boolean => {
    if (!selectionBounds) return false;
    return (
      rPos >= selectionBounds.minR &&
      rPos <= selectionBounds.maxR &&
      vCol >= selectionBounds.minC &&
      vCol <= selectionBounds.maxC
    );
  };

  const handleUndo = useCallback(() => {
    setUndoStack((prevUndo) => {
      if (prevUndo.length === 0) return prevUndo;
      const previous = prevUndo[prevUndo.length - 1]!;
      setRedoStack((r) => [...r, rows.map((row) => [...row])]);
      setRows(previous);
      setDirty(true);
      setStatusMsg("Undid last grid edit.");
      return prevUndo.slice(0, -1);
    });
  }, [rows]);

  const handleRedo = useCallback(() => {
    setRedoStack((prevRedo) => {
      if (prevRedo.length === 0) return prevRedo;
      const nextState = prevRedo[prevRedo.length - 1]!;
      setUndoStack((u) => [...u, rows.map((row) => [...row])]);
      setRows(nextState);
      setDirty(true);
      setStatusMsg("Redid grid edit.");
      return prevRedo.slice(0, -1);
    });
  }, [rows]);

  const updateCell = useCallback(
    (rowIndex: number, colIndex: number, val: string, recordUndo = true) => {
      setRows((prev) => {
        if ((prev[rowIndex]?.[colIndex] ?? "") === val) return prev;
        if (recordUndo) pushUndoSnapshot(prev);
        return prev.map((r, i) => {
          if (i !== rowIndex) return r;
          const copy = [...r];
          while (copy.length < headers.length) copy.push("");
          copy[colIndex] = val;
          return copy;
        });
      });
      setDirty(true);
    },
    [headers.length, pushUndoSnapshot]
  );

  // Copy selected range as TSV
  const copySelectedCellsToClipboard = useCallback(
    async (useRawHtml = false) => {
      if (!selectionBounds) return;
      const lines: string[] = [];
      for (let rp = selectionBounds.minR; rp <= selectionBounds.maxR; rp++) {
        const rIdx = filteredRowIndices[rp];
        if (rIdx === undefined) continue;
        const row = rows[rIdx] || [];
        const cols: string[] = [];
        for (let vc = selectionBounds.minC; vc <= selectionBounds.maxC; vc++) {
          const cIdx = visibleColIndices[vc];
          const raw = cIdx !== undefined ? row[cIdx] ?? "" : "";
          const out = useRawHtml ? raw : stripCodeView ? stripHtmlForDisplay(raw) : raw;
          cols.push(out.replace(/\t/g, " ").replace(/\r?\n/g, " "));
        }
        lines.push(cols.join("\t"));
      }
      const tsv = lines.join("\n");
      try {
        await navigator.clipboard.writeText(tsv);
        setStatusMsg(`Copied ${selectionBounds.cellCount} cell(s) to clipboard (Excel compatible).`);
      } catch {
        setStatusMsg("Clipboard permission blocked by browser.");
      }
    },
    [selectionBounds, filteredRowIndices, rows, visibleColIndices, stripCodeView]
  );

  // Paste TSV matrix (or fill entire selected range if pasting 1x1 cell!)
  const applyPastedText = useCallback(
    (clipText: string) => {
      if (!selectionBounds) return;
      const matrix = parseTsvClipboard(clipText);
      if (matrix.length === 0) return;

      pushUndoSnapshot(rows);
      setRows((prev) => {
        const next = prev.map((r) => {
          const copy = [...r];
          while (copy.length < headers.length) copy.push("");
          return copy;
        });

        const isSingleValue = matrix.length === 1 && matrix[0]!.length === 1;
        if (isSingleValue && selectionBounds.cellCount > 1) {
          const singleVal = matrix[0]![0] ?? "";
          for (let rp = selectionBounds.minR; rp <= selectionBounds.maxR; rp++) {
            const rIdx = filteredRowIndices[rp];
            if (rIdx === undefined || !next[rIdx]) continue;
            for (let vc = selectionBounds.minC; vc <= selectionBounds.maxC; vc++) {
              const cIdx = visibleColIndices[vc];
              if (cIdx !== undefined) next[rIdx]![cIdx] = singleVal;
            }
          }
          setStatusMsg(`Pasted value across ${selectionBounds.cellCount} selected cells.`);
        } else {
          let pastedCount = 0;
          for (let dr = 0; dr < matrix.length; dr++) {
            const targetRp = selectionBounds.minR + dr;
            const rIdx = filteredRowIndices[targetRp];
            if (rIdx === undefined || !next[rIdx]) continue;
            const srcRow = matrix[dr]!;
            for (let dc = 0; dc < srcRow.length; dc++) {
              const targetVc = selectionBounds.minC + dc;
              const cIdx = visibleColIndices[targetVc];
              if (cIdx === undefined) continue;
              next[rIdx]![cIdx] = srcRow[dc] ?? "";
              pastedCount++;
            }
          }
          setStatusMsg(`Pasted ${pastedCount} cell(s) starting at row ${selectionBounds.minR + 1}.`);
        }
        return next;
      });
      setDirty(true);
    },
    [selectionBounds, pushUndoSnapshot, rows, headers.length, filteredRowIndices, visibleColIndices]
  );

  const clearSelectedCells = useCallback(() => {
    if (!selectionBounds) return;
    pushUndoSnapshot(rows);
    setRows((prev) => {
      const next = prev.map((r) => [...r]);
      for (let rp = selectionBounds.minR; rp <= selectionBounds.maxR; rp++) {
        const rIdx = filteredRowIndices[rp];
        if (rIdx === undefined || !next[rIdx]) continue;
        for (let vc = selectionBounds.minC; vc <= selectionBounds.maxC; vc++) {
          const cIdx = visibleColIndices[vc];
          if (cIdx !== undefined) next[rIdx]![cIdx] = "";
        }
      }
      return next;
    });
    setDirty(true);
    setStatusMsg(`Cleared ${selectionBounds.cellCount} selected cell(s). (Ctrl+Z to undo)`);
  }, [selectionBounds, pushUndoSnapshot, rows, filteredRowIndices, visibleColIndices]);

  const fillDownSelection = useCallback(() => {
    if (!selectionBounds || selectionBounds.maxR <= selectionBounds.minR) return;
    pushUndoSnapshot(rows);
    setRows((prev) => {
      const next = prev.map((r) => [...r]);
      const topRowIdx = filteredRowIndices[selectionBounds.minR];
      if (topRowIdx === undefined || !next[topRowIdx]) return prev;
      for (let vc = selectionBounds.minC; vc <= selectionBounds.maxC; vc++) {
        const cIdx = visibleColIndices[vc];
        if (cIdx === undefined) continue;
        const sourceVal = next[topRowIdx]![cIdx] ?? "";
        for (let rp = selectionBounds.minR + 1; rp <= selectionBounds.maxR; rp++) {
          const targetRowIdx = filteredRowIndices[rp];
          if (targetRowIdx !== undefined && next[targetRowIdx]) {
            next[targetRowIdx]![cIdx] = sourceVal;
          }
        }
      }
      return next;
    });
    setDirty(true);
    setStatusMsg("Filled top cell(s) down across selection.");
  }, [selectionBounds, pushUndoSnapshot, rows, filteredRowIndices, visibleColIndices]);

  // Keyboard shortcuts on grid (Excel navigation, Copy, Paste, Delete, Undo/Redo, Fill-Down)
  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      handleRedo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
      if (selectionBounds) {
        e.preventDefault();
        void copySelectedCellsToClipboard(false);
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
      if (selectionBounds) {
        e.preventDefault();
        fillDownSelection();
      }
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && selectionBounds) {
      e.preventDefault();
      clearSelectedCells();
      return;
    }
    if (e.key === "Enter" && selStart) {
      e.preventDefault();
      const rIdx = filteredRowIndices[selStart.rPos];
      const cIdx = visibleColIndices[selStart.vCol];
      if (rIdx !== undefined && cIdx !== undefined) {
        const raw = rows[rIdx]?.[cIdx] ?? "";
        if (hasHtmlOrEntityCode(raw) || raw.length > 65 || raw.includes("\n")) {
          openCellInspector(rIdx, cIdx);
        } else {
          setEditingCell({ rIdx, cIdx });
          setEditingDraft(raw);
        }
      }
      return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) && selStart) {
      e.preventDefault();
      const base = e.shiftKey && selEnd ? selEnd : selStart;
      let nr = base.rPos;
      let nc = base.vCol;
      if (e.key === "ArrowUp") nr = Math.max(0, nr - 1);
      if (e.key === "ArrowDown") nr = Math.min(filteredRowIndices.length - 1, nr + 1);
      if (e.key === "ArrowLeft") nc = Math.max(0, nc - 1);
      if (e.key === "ArrowRight") nc = Math.min(visibleColIndices.length - 1, nc + 1);
      if (e.shiftKey) {
        setSelEnd({ rPos: nr, vCol: nc });
      } else {
        setSelStart({ rPos: nr, vCol: nc });
        setSelEnd({ rPos: nr, vCol: nc });
      }
    }
  };

  const handleGridPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (!selectionBounds) return;
    const text = e.clipboardData.getData("text/plain");
    if (text !== undefined) {
      e.preventDefault();
      applyPastedText(text);
    }
  };

  // Column header click = quick single sort (Shift+Click = append to Multi-Sort priority!)
  const handleHeaderSortClick = (colName: string, shiftKey: boolean) => {
    setSortRules((prev) => {
      const existingIdx = prev.findIndex((r) => r.colName === colName);
      if (shiftKey) {
        if (existingIdx >= 0) {
          return prev.map((r, i) => (i === existingIdx ? { ...r, dir: r.dir === "asc" ? "desc" : "asc" } : r));
        }
        return [...prev, { id: `sr_${Date.now()}`, colName, dir: "asc" }];
      }
      if (prev.length === 1 && existingIdx === 0) {
        return [{ ...prev[0]!, dir: prev[0]!.dir === "asc" ? "desc" : "asc" }];
      }
      return [{ id: `sr_${Date.now()}`, colName, dir: "asc" }];
    });
    setSortTriggerVersion((v) => v + 1);
  };

  const handleCommitSortToCsvOrder = () => {
    if (sortRules.length === 0) return;
    pushUndoSnapshot(rows);
    setRows((prev) => orderedIndices.map((idx) => prev[idx]!));
    setSortRules([]);
    setSortTriggerVersion((v) => v + 1);
    setDirty(true);
    setStatusMsg(`Committed sorted order across all ${rows.length} rows. Click Save & Sync to persist.`);
  };

  // Column Reorder Helpers (Drag-and-Drop + Left/Right Nudge)
  const moveColumnOrder = (sourceCol: string, targetCol: string) => {
    if (!sourceCol || !targetCol || sourceCol === targetCol) return;
    const cur = colOrder.length === headers.length ? [...colOrder] : [...headers];
    const fromIdx = cur.indexOf(sourceCol);
    const toIdx = cur.indexOf(targetCol);
    if (fromIdx < 0 || toIdx < 0) return;
    cur.splice(fromIdx, 1);
    cur.splice(toIdx, 0, sourceCol);
    setColOrder(cur);
    persistLayout(activeFile, cur, hiddenCols, colWidths, frozenCount);
  };

  const nudgeColumn = (colName: string, delta: -1 | 1) => {
    const vIdx = visibleColNames.indexOf(colName);
    const neighbor = visibleColNames[vIdx + delta];
    if (neighbor) moveColumnOrder(colName, neighbor);
  };

  const toggleColumnHidden = (colName: string) => {
    const next = new Set(hiddenCols);
    if (next.has(colName)) next.delete(colName);
    else if (visibleColNames.length > 1) next.add(colName);
    setHiddenCols(next);
    persistLayout(activeFile, colOrder, next, colWidths, frozenCount);
  };

  const hideEmptyColumns = () => {
    const next = new Set(hiddenCols);
    headers.forEach((h, cIdx) => {
      const hasAnyValue = rows.some((r) => String(r[cIdx] ?? "").trim() !== "");
      if (!hasAnyValue) next.add(h);
    });
    if (next.size >= headers.length && headers[0]) next.delete(headers[0]);
    setHiddenCols(next);
    persistLayout(activeFile, colOrder, next, colWidths, frozenCount);
    setStatusMsg(`Hid empty columns (${headers.length - next.size} active columns shown).`);
  };

  const resetColumnsLayout = () => {
    const emptySet = new Set<string>();
    setColOrder([...headers]);
    setHiddenCols(emptySet);
    setColWidths({});
    setFrozenCount(1);
    persistLayout(activeFile, [...headers], emptySet, {}, 1);
    setStatusMsg("Reset column order, widths, and visibility to CSV default.");
  };

  const startColWidthResize = (colName: string, startWidth: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    let latestW = startWidth;
    const onMove = (ev: MouseEvent) => {
      latestW = Math.max(72, Math.min(680, startWidth + (ev.clientX - startX)));
      setColWidths((prev) => ({ ...prev, [colName]: latestW }));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      setColWidths((prev) => {
        const updated = { ...prev, [colName]: latestW };
        persistLayout(activeFile, colOrder, hiddenCols, updated, frozenCount);
        return updated;
      });
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const openCellInspector = (rIdx: number, cIdx: number) => {
    const raw = rows[rIdx]?.[cIdx] ?? "";
    const hasHtml = hasHtmlOrEntityCode(raw);
    setInspectorCell({ rIdx, cIdx });
    setInspectorMode(hasHtml && stripCodeView ? "clean" : "raw");
    setInspectorDraft(hasHtml && stripCodeView ? stripHtmlForDisplay(raw) : raw);
  };

  const saveInspectorChanges = () => {
    if (!inspectorCell) return;
    const { rIdx, cIdx } = inspectorCell;
    const origRaw = rows[rIdx]?.[cIdx] ?? "";
    if (inspectorMode === "clean" && hasHtmlOrEntityCode(origRaw)) {
      // If user didn't change the stripped text at all, keep original HTML code intact!
      if (inspectorDraft.trim() === stripHtmlForDisplay(origRaw).trim()) {
        setInspectorCell(null);
        return;
      }
      // Convert edited plain lines cleanly into <p> paragraphs
      const htmlWrapped = inspectorDraft
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `<p>${line.replace(/^•\s*/, "")}</p>`)
        .join("");
      updateCell(rIdx, cIdx, htmlWrapped);
    } else {
      updateCell(rIdx, cIdx, inspectorDraft);
    }
    setInspectorCell(null);
  };

  const handleAddEmptyRow = () => {
    pushUndoSnapshot(rows);
    const blank = headers.map((h) => {
      if (h === "ID") return crypto.randomUUID();
      if (h === "Created Date" || h === "Updated Date") return new Date().toISOString();
      if (h === "Category") return "Auto";
      return "";
    });
    setRows((prev) => [blank, ...prev]);
    setDirty(true);
  };

  const handleDuplicateSelectedRows = () => {
    if (!selectionBounds) return;
    pushUndoSnapshot(rows);
    const rowsToClone: string[][] = [];
    for (let rp = selectionBounds.minR; rp <= selectionBounds.maxR; rp++) {
      const rIdx = filteredRowIndices[rp];
      if (rIdx === undefined || !rows[rIdx]) continue;
      const copy = [...rows[rIdx]!];
      const idIdx = headers.findIndex((h) => h === "ID" || h === "_id");
      if (idIdx >= 0) copy[idIdx] = crypto.randomUUID();
      rowsToClone.push(copy);
    }
    if (rowsToClone.length === 0) return;
    setRows((prev) => [...prev, ...rowsToClone]);
    setSortTriggerVersion((v) => v + 1);
    setDirty(true);
    setStatusMsg(`Duplicated ${rowsToClone.length} row(s) at bottom of table.`);
  };

  const handleDeleteRow = (rowIndex: number) => {
    pushUndoSnapshot(rows);
    setRows((prev) => prev.filter((_, idx) => idx !== rowIndex));
    setDirty(true);
  };

  const handleScaffoldPackageTier = () => {
    const tier = newTierName.trim();
    if (!tier || activeFile !== "servicePackages.csv") return;
    pushUndoSnapshot(rows);
    const detailTypes = ["Full", "Interior", "Exterior"];
    const vehicles = [
      { sub: "Sedan", mult: 1.0 },
      { sub: "Truck", mult: 1.15 },
      { sub: "Sm. SUV", mult: 1.15 },
      { sub: "Lg. SUV", mult: 1.3 },
    ];
    const colIdx = (name: string) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
    const tierSortCol = colIdx("tierSort");
    const maxExistingTierSort =
      tierSortCol >= 0
        ? rows.reduce((mx, r) => Math.max(mx, Number(r[tierSortCol]) || 0), 0)
        : uniqueLevels.length;
    const nextTierSortVal = String(maxExistingTierSort + 1);
    const baseSort = rows.length + 40;
    const created: string[][] = [];
    let n = 0;
    for (const dt of detailTypes) {
      for (const veh of vehicles) {
        n++;
        const row = headers.map(() => "");
        const setCol = (name: string, val: string) => {
          const ci = colIdx(name);
          if (ci >= 0) row[ci] = val;
        };
        const basePrice = dt === "Full" ? 449 : 299;
        const finalPrice = Math.round((basePrice * veh.mult) / 10) * 10 - 1;
        setCol("ID", crypto.randomUUID());
        setCol("Created Date", new Date().toISOString());
        setCol("Updated Date", new Date().toISOString());
        setCol("title", dt === "Full" ? `Full ${tier} Detail` : `${tier} ${dt} Detail`);
        setCol("packageLevel", tier);
        setCol("tierSort", nextTierSortVal);
        setCol("detailType", dt);
        setCol("subCategory", veh.sub);
        setCol("Category", "Auto");
        setCol("subTitle", newTierSubtitle.trim() || "Signature Package");
        setCol("price", String(finalPrice));
        setCol("salePrice", "0");
        setCol("duration", dt === "Full" ? "5" : "3");
        setCol("biWeeklyPercent", "15");
        setCol("monthlyPercent", "10");
        setCol("quarterlyPercent", "5");
        setCol("sort", String(baseSort + n));
        setCol("description", `${tier} ${dt} precision detailing package tailored for ${veh.sub}.`);
        created.push(row);
      }
    }
    setRows((prev) => [...prev, ...created]);
    setNewTierName("");
    setSortTriggerVersion((v) => v + 1);
    setDirty(true);
    setStatusMsg(`Added 12 matrix rows (tierSort=${nextTierSortVal}) for "${tier}"! Click Save & Sync to publish.`);
  };

  const handleSaveAndSync = async () => {
    setSaving(true);
    setStatusMsg("Saving clean RFC-4180 CSV -> Syncing Supabase -> Pushing GitHub 4-Way Mirror...");
    try {
      const res = await fetch("/__ecmd_cms_api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: activeFile, headers, rows, sync4Way: true }),
      });
      const data = await res.json();
      if (data?.ok) {
        setDirty(false);
        broadcastEcmdCmsUpdate(activeFile);
        setStatusMsg(
          `Saved ${data.savedRows} rows to public/data/wix-cms-exports/${activeFile} + synced Supabase & triggered 4-Way GitHub push!`
        );
        loadCatalogList();
      } else {
        setStatusMsg("Save failed: " + (data?.error || "Unknown error"));
      }
    } catch (err: unknown) {
      setStatusMsg("Save error: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setSaving(false);
    }
  };

  const filteredCatalog = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (c) => getFriendlyCsvTitle(c.file).toLowerCase().includes(q) || c.file.toLowerCase().includes(q)
    );
  }, [catalog, sidebarSearch]);

  const getColWidth = (colName: string): number => {
    if (colWidths[colName]) return colWidths[colName]!;
    if (/^(id|_id|owner)$/i.test(colName)) return 110;
    if (/^(sort|tiersort|price|saleprice|duration)$/i.test(colName)) return 88;
    if (/description|overview0|intro|notice/i.test(colName)) return 245;
    if (/title|image|video/i.test(colName)) return 185;
    return 135;
  };

  // Precompute sticky left offsets for frozen columns (# column is 46px wide)
  const ROW_NUM_WIDTH = 46;
  const stickyLeftOffsets = useMemo(() => {
    const offsets: number[] = [];
    let acc = ROW_NUM_WIDTH;
    for (let i = 0; i < visibleColNames.length; i++) {
      offsets.push(acc);
      acc += getColWidth(visibleColNames[i]!);
    }
    return offsets;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleColNames, colWidths]);

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#060D14",
        color: "#F8FAFC",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "18px 22px",
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          paddingBottom: 14,
          borderBottom: "1px solid #1E293B",
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#14B8A6" }}>
            ECMD CARBON 4 · EXCEL-GRADE LIVE CATALOG &amp; CSV STUDIO
          </div>
          <h1 style={{ margin: "3px 0 0", fontSize: 21, fontWeight: 800 }}>
            {getFriendlyCsvTitle(activeFile)}{" "}
            <span style={{ fontSize: 13, fontWeight: 500, color: "#64748B", fontFamily: "ui-monospace, monospace" }}>
              ({activeFile})
            </span>
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            title="Undo (Ctrl+Z)"
            style={{
              background: "#0F172A",
              color: undoStack.length > 0 ? "#E2E8F0" : "#475569",
              border: "1px solid #334155",
              borderRadius: 8,
              padding: "7px 10px",
              fontSize: 12,
              fontWeight: 600,
              cursor: undoStack.length > 0 ? "pointer" : "not-allowed",
            }}
          >
            ↶ Undo ({undoStack.length})
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="Redo (Ctrl+Y)"
            style={{
              background: "#0F172A",
              color: redoStack.length > 0 ? "#E2E8F0" : "#475569",
              border: "1px solid #334155",
              borderRadius: 8,
              padding: "7px 10px",
              fontSize: 12,
              fontWeight: 600,
              cursor: redoStack.length > 0 ? "pointer" : "not-allowed",
            }}
          >
            ↷ Redo
          </button>
          <a
            href="/workflow"
            style={{ color: "#CBD5E1", textDecoration: "none", padding: "7px 11px", borderRadius: 8, border: "1px solid #334155", fontSize: 12.5 }}
          >
            Workflow
          </a>
          <a
            href="/errors"
            style={{ color: "#CBD5E1", textDecoration: "none", padding: "7px 11px", borderRadius: 8, border: "1px solid #334155", fontSize: 12.5 }}
          >
            Errors &amp; Issues
          </a>
          <a
            href="/"
            style={{ color: "#54E9EA", textDecoration: "none", padding: "7px 11px", borderRadius: 8, border: "1px solid #14B8A6", fontSize: 12.5 }}
          >
            Live Site (/) ↗
          </a>
          <button
            type="button"
            onClick={handleSaveAndSync}
            disabled={saving}
            style={{
              background: dirty ? "#10B981" : "#0F766E",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              padding: "8px 15px",
              fontWeight: 700,
              fontSize: 13,
              cursor: saving ? "wait" : "pointer",
            }}
          >
            {saving ? "Syncing 4-Way..." : dirty ? "💾 Save & Sync All 4 Locations *" : "✓ Saved & Synced"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            marginTop: 10,
            padding: "8px 13px",
            borderRadius: 8,
            background: "rgba(20, 184, 166, 0.12)",
            border: "1px solid rgba(20, 184, 166, 0.38)",
            fontSize: 12.5,
            color: "#5EEAD4",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span>{statusMsg}</span>
          {selectionBounds && (
            <span style={{ fontSize: 11.5, color: "#94A3B8" }}>
              Selected: <strong style={{ color: "#F8FAFC" }}>{selectionBounds.cellCount} cell(s)</strong> · Drag to select · Ctrl+C / Ctrl+V · Ctrl+D (Fill Down) · Del · Double-click to edit
            </span>
          )}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "256px minmax(0, 1fr)", gap: 16, marginTop: 14 }}>
        {/* Left Sidebar: Plain-English Titles + Raw Filename in Small Print */}
        <div
          style={{
            background: "#0B1520",
            border: "1px solid #1E293B",
            borderRadius: 12,
            padding: 12,
            alignSelf: "start",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.04em" }}>
              COLLECTIONS ({filteredCatalog.length})
            </span>
          </div>
          <input
            type="search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Find collection..."
            style={{
              background: "#060D14",
              color: "#F8FAFC",
              border: "1px solid #334155",
              borderRadius: 7,
              padding: "6px 9px",
              fontSize: 12,
              width: "100%",
              boxSizing: "border-box",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: "74vh", overflowY: "auto", paddingRight: 2 }}>
            {filteredCatalog.map((item) => {
              const active = item.file === activeFile;
              const friendly = getFriendlyCsvTitle(item.file);
              return (
                <button
                  key={item.file}
                  type="button"
                  onClick={() => loadFile(item.file)}
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: active ? "1px solid #14B8A6" : "1px solid transparent",
                    background: active ? "rgba(20, 184, 166, 0.16)" : "transparent",
                    color: active ? "#5EEAD4" : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: active ? 700 : 600, lineHeight: 1.25 }}>{friendly}</div>
                  <div
                    style={{
                      fontSize: 10.5,
                      color: active ? "#99F6E4" : "#64748B",
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      marginTop: 2,
                      wordBreak: "break-all",
                    }}
                  >
                    {item.file}
                  </div>
                  <div style={{ fontSize: 10.5, color: "#64748B", marginTop: 2 }}>
                    {item.rowCount} rows · {item.colCount} cols
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Excel Studio Panel */}
        <div style={{ background: "#0B1520", border: "1px solid #1E293B", borderRadius: 12, padding: 14, overflow: "hidden" }}>
          {/* Excel Toolbar */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap", position: "relative" }}>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any cell..."
                style={{
                  background: "#060D14",
                  color: "#F8FAFC",
                  border: "1px solid #334155",
                  borderRadius: 8,
                  padding: "6px 11px",
                  fontSize: 12.5,
                  minWidth: 175,
                }}
              />

              {uniqueLevels.length > 0 && (
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  style={{
                    background: "#060D14",
                    color: "#F8FAFC",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    padding: "6px 9px",
                    fontSize: 12,
                  }}
                >
                  <option value="ALL">All Tiers ({uniqueLevels.length})</option>
                  {uniqueLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              )}

              {/* Multi-Column Priority Sort Button & Popup */}
              <div style={{ position: "relative" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <button
                  type="button"
                  data-ecmd-cms-sort-toggle="true"
                  onClick={() => {
                    setSortEnabled((prev) => !prev);
                    setSortTriggerVersion((v) => v + 1);
                  }}
                  title={
                    sortEnabled
                      ? "Sort is ACTIVE — click to pause sorting (keeps your saved sort rules)"
                      : "Sort is PAUSED — click to re-apply your saved sort rules"
                  }
                  style={{
                    background: sortEnabled ? "rgba(16, 185, 129, 0.16)" : "rgba(245, 158, 11, 0.14)",
                    color: sortEnabled ? "#6EE7B7" : "#FCD34D",
                    border: sortEnabled ? "1px solid #10B981" : "1px solid #F59E0B",
                    borderRadius: 8,
                    padding: "6px 9px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {sortEnabled ? "⇅ Sort: ON" : "⏸ Sort: OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSortPopupOpen((o) => !o);
                    setColumnsPopupOpen(false);
                  }}
                  style={{
                    background: sortRules.length > 0 ? "rgba(20, 184, 166, 0.16)" : "#060D14",
                    color: sortRules.length > 0 ? "#5EEAD4" : "#E2E8F0",
                    border: sortRules.length > 0 ? "1px solid #14B8A6" : "1px solid #334155",
                    borderRadius: 8,
                    padding: "6px 11px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Priority ({sortRules.length}) ▾
                </button>
                </div>

                {sortPopupOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 6px)",
                      left: 0,
                      width: 370,
                      background: "#0F172A",
                      border: "1px solid #334155",
                      borderRadius: 10,
                      padding: 12,
                      zIndex: 60,
                      boxShadow: "0 20px 45px rgba(0,0,0,0.65)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#5EEAD4" }}>
                        Multi-Column Sort Priority
                      </span>
                      <button
                        type="button"
                        onClick={() => setSortPopupOpen(false)}
                        style={{ background: "transparent", border: "none", color: "#94A3B8", cursor: "pointer", fontSize: 13 }}
                      >
                        ✕
                      </button>
                    </div>
                    <div style={{ fontSize: 11, color: "#94A3B8" }}>
                      Rows sort by Priority #1 first, then break ties using #2, #3, etc. (Tip: Shift+Click column headers!)
                    </div>

                    {sortRules.length === 0 ? (
                      <div style={{ fontSize: 11.5, color: "#64748B", padding: "8px 0" }}>
                        Using raw CSV file order. Add a sort level below:
                      </div>
                    ) : (
                      sortRules.map((rule, idx) => (
                        <div
                          key={rule.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            background: "#060D14",
                            padding: "6px 8px",
                            borderRadius: 7,
                            border: "1px solid #1E293B",
                          }}
                        >
                          <span style={{ fontSize: 11, fontWeight: 700, color: "#14B8A6", minWidth: 22 }}>
                            #{idx + 1}
                          </span>
                          <select
                            value={rule.colName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSortRules((prev) => prev.map((r, i) => (i === idx ? { ...r, colName: val } : r)));
                              setSortTriggerVersion((v) => v + 1);
                            }}
                            style={{
                              flex: 1,
                              minWidth: 0,
                              background: "#0F172A",
                              color: "#F8FAFC",
                              border: "1px solid #334155",
                              borderRadius: 5,
                              padding: "4px 6px",
                              fontSize: 11.5,
                            }}
                          >
                            {headers.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setSortRules((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, dir: r.dir === "asc" ? "desc" : "asc" } : r))
                              );
                              setSortTriggerVersion((v) => v + 1);
                            }}
                            style={{
                              background: "#1E293B",
                              color: "#F8FAFC",
                              border: "none",
                              borderRadius: 5,
                              padding: "4px 7px",
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            {rule.dir === "asc" ? "↑ Asc" : "↓ Desc"}
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            title="Raise priority"
                            onClick={() => {
                              if (idx === 0) return;
                              setSortRules((prev) => {
                                const cp = [...prev];
                                const tmp = cp[idx - 1]!;
                                cp[idx - 1] = cp[idx]!;
                                cp[idx] = tmp;
                                return cp;
                              });
                              setSortTriggerVersion((v) => v + 1);
                            }}
                            style={{ background: "transparent", border: "none", color: idx === 0 ? "#334155" : "#CBD5E1", cursor: "pointer", padding: "2px 4px" }}
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={idx === sortRules.length - 1}
                            title="Lower priority"
                            onClick={() => {
                              if (idx >= sortRules.length - 1) return;
                              setSortRules((prev) => {
                                const cp = [...prev];
                                const tmp = cp[idx + 1]!;
                                cp[idx + 1] = cp[idx]!;
                                cp[idx] = tmp;
                                return cp;
                              });
                              setSortTriggerVersion((v) => v + 1);
                            }}
                            style={{ background: "transparent", border: "none", color: idx >= sortRules.length - 1 ? "#334155" : "#CBD5E1", cursor: "pointer", padding: "2px 4px" }}
                          >
                            ▼
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSortRules((prev) => prev.filter((_, i) => i !== idx));
                              setSortTriggerVersion((v) => v + 1);
                            }}
                            style={{ background: "transparent", border: "none", color: "#FCA5A5", cursor: "pointer", padding: "2px 4px" }}
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", gap: 6, marginTop: 4 }}>
                      <button
                        type="button"
                        onClick={() => {
                          const unused = headers.find((h) => !sortRules.some((r) => r.colName === h)) || headers[0];
                          if (!unused) return;
                          setSortRules((prev) => [...prev, { id: `sr_${Date.now()}`, colName: unused, dir: "asc" }]);
                          setSortTriggerVersion((v) => v + 1);
                        }}
                        style={{
                          background: "#1E293B",
                          color: "#5EEAD4",
                          border: "1px solid #334155",
                          borderRadius: 6,
                          padding: "5px 9px",
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        + Add Sort Column
                      </button>
                      <div style={{ display: "flex", gap: 6 }}>
                        {sortRules.length > 0 && (
                          <button
                            type="button"
                            onClick={handleCommitSortToCsvOrder}
                            style={{
                              background: "rgba(16, 185, 129, 0.18)",
                              color: "#6EE7B7",
                              border: "1px solid #10B981",
                              borderRadius: 6,
                              padding: "5px 9px",
                              fontSize: 11.5,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Write Order to CSV
                          </button>
                        )}
                        {sortRules.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSortRules([]);
                              setSortTriggerVersion((v) => v + 1);
                            }}
                            style={{
                              background: "transparent",
                              color: "#94A3B8",
                              border: "1px solid #334155",
                              borderRadius: 6,
                              padding: "5px 8px",
                              fontSize: 11.5,
                              cursor: "pointer",
                            }}
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Show / Hide & Reorder Columns Popup */}
              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  onClick={() => {
                    setColumnsPopupOpen((o) => !o);
                    setSortPopupOpen(false);
                  }}
                  style={{
                    background: hiddenCols.size > 0 ? "rgba(56, 189, 248, 0.15)" : "#060D14",
                    color: hiddenCols.size > 0 ? "#7DD3FC" : "#E2E8F0",
                    border: hiddenCols.size > 0 ? "1px solid #38BDF8" : "1px solid #334155",
                    borderRadius: 8,
                    padding: "6px 11px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  ⊞ Columns ({visibleColNames.length}/{headers.length}) ▾
                </button>

                {columnsPopupOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 6px)",
                      left: 0,
                      width: 340,
                      background: "#0F172A",
                      border: "1px solid #334155",
                      borderRadius: 10,
                      padding: 12,
                      zIndex: 60,
                      boxShadow: "0 20px 45px rgba(0,0,0,0.65)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#7DD3FC" }}>
                        Show / Hide &amp; Freeze Columns
                      </span>
                      <button
                        type="button"
                        onClick={() => setColumnsPopupOpen(false)}
                        style={{ background: "transparent", border: "none", color: "#94A3B8", cursor: "pointer", fontSize: 13 }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, fontSize: 11.5, color: "#CBD5E1" }}>
                      <span>Freeze Left Columns:</span>
                      <select
                        value={frozenCount}
                        onChange={(e) => {
                          const nf = Number(e.target.value);
                          setFrozenCount(nf);
                          persistLayout(activeFile, colOrder, hiddenCols, colWidths, nf);
                        }}
                        style={{ background: "#060D14", color: "#5EEAD4", border: "1px solid #334155", borderRadius: 5, padding: "3px 7px", fontSize: 11.5 }}
                      >
                        <option value={0}>None (0)</option>
                        <option value={1}>1 Column</option>
                        <option value={2}>2 Columns</option>
                        <option value={3}>3 Columns</option>
                      </select>
                    </div>

                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => {
                          const empty = new Set<string>();
                          setHiddenCols(empty);
                          persistLayout(activeFile, colOrder, empty, colWidths, frozenCount);
                        }}
                        style={{ background: "#1E293B", color: "#E2E8F0", border: "1px solid #334155", borderRadius: 5, padding: "4px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                      >
                        Show All
                      </button>
                      <button
                        type="button"
                        onClick={hideEmptyColumns}
                        style={{ background: "#1E293B", color: "#5EEAD4", border: "1px solid #334155", borderRadius: 5, padding: "4px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                      >
                        Hide Empty Cols
                      </button>
                      <button
                        type="button"
                        onClick={resetColumnsLayout}
                        style={{ background: "transparent", color: "#94A3B8", border: "1px solid #334155", borderRadius: 5, padding: "4px 8px", fontSize: 11, cursor: "pointer" }}
                      >
                        Reset Layout
                      </button>
                    </div>

                    <input
                      type="search"
                      value={colSearch}
                      onChange={(e) => setColSearch(e.target.value)}
                      placeholder="Filter column names..."
                      style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "5px 8px", fontSize: 11.5 }}
                    />

                    <div style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 3, paddingRight: 2 }}>
                      {(colOrder.length === headers.length ? colOrder : headers)
                        .filter((h) => !colSearch.trim() || h.toLowerCase().includes(colSearch.trim().toLowerCase()))
                        .map((h) => {
                          const visible = !hiddenCols.has(h);
                          return (
                            <div
                              key={h}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "4px 7px",
                                borderRadius: 6,
                                background: visible ? "rgba(15, 23, 42, 0.9)" : "rgba(6, 13, 20, 0.5)",
                                border: "1px solid #1E293B",
                              }}
                            >
                              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: visible ? "#F8FAFC" : "#64748B", cursor: "pointer", flex: 1 }}>
                                <input
                                  type="checkbox"
                                  checked={visible}
                                  onChange={() => toggleColumnHidden(h)}
                                  style={{ accentColor: "#14B8A6" }}
                                />
                                <span>{h}</span>
                              </label>
                              <div style={{ display: "flex", gap: 3 }}>
                                <button
                                  type="button"
                                  title="Move column left"
                                  onClick={() => nudgeColumn(h, -1)}
                                  style={{ background: "#1E293B", border: "none", color: "#CBD5E1", borderRadius: 4, padding: "2px 5px", fontSize: 10, cursor: "pointer" }}
                                >
                                  ◀
                                </button>
                                <button
                                  type="button"
                                  title="Move column right"
                                  onClick={() => nudgeColumn(h, 1)}
                                  style={{ background: "#1E293B", border: "none", color: "#CBD5E1", borderRadius: 4, padding: "2px 5px", fontSize: 10, cursor: "pointer" }}
                                >
                                  ▶
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              {/* Strip HTML / Word Code Display Toggle */}
              <button
                type="button"
                onClick={() => setStripCodeView((s) => !s)}
                title="Strips <p>, <strong>, <ul>, &nbsp; tags for clean reading while keeping raw HTML codes intact in the CSV"
                style={{
                  background: stripCodeView ? "rgba(16, 185, 129, 0.15)" : "#060D14",
                  color: stripCodeView ? "#6EE7B7" : "#94A3B8",
                  border: stripCodeView ? "1px solid #10B981" : "1px solid #334155",
                  borderRadius: 8,
                  padding: "6px 10px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {stripCodeView ? "✨ Clean Text View: ON" : "</> Raw Code View"}
              </button>

              <button
                type="button"
                onClick={handleAddEmptyRow}
                style={{
                  background: "#1E293B",
                  color: "#F8FAFC",
                  border: "1px solid #475569",
                  borderRadius: 8,
                  padding: "6px 11px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                + Row
              </button>

              {selectionBounds && (
                <>
                  <button
                    type="button"
                    onClick={() => void copySelectedCellsToClipboard(false)}
                    style={{
                      background: "#0F172A",
                      color: "#5EEAD4",
                      border: "1px solid #14B8A6",
                      borderRadius: 8,
                      padding: "6px 10px",
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    📋 Copy ({selectionBounds.cellCount})
                  </button>
                  {selectionBounds.maxR > selectionBounds.minR && (
                    <button
                      type="button"
                      onClick={fillDownSelection}
                      title="Copy top selected row value(s) down into selected rows below (Ctrl+D)"
                      style={{
                        background: "#0F172A",
                        color: "#7DD3FC",
                        border: "1px solid #38BDF8",
                        borderRadius: 8,
                        padding: "6px 10px",
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      ↓ Fill Down
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDuplicateSelectedRows}
                    style={{
                      background: "#0F172A",
                      color: "#CBD5E1",
                      border: "1px solid #475569",
                      borderRadius: 8,
                      padding: "6px 10px",
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    ⧉ Duplicate Row(s)
                  </button>
                </>
              )}
            </div>

            {activeFile === "servicePackages.csv" && (
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  alignItems: "center",
                  flexWrap: "wrap",
                  background: "rgba(15, 23, 42, 0.8)",
                  padding: "5px 9px",
                  borderRadius: 8,
                  border: "1px solid #1E293B",
                }}
              >
                <input
                  type="text"
                  value={newTierName}
                  onChange={(e) => setNewTierName(e.target.value)}
                  placeholder="New Tier (e.g. Showroom)"
                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "4px 8px", fontSize: 12, width: 155 }}
                />
                <input
                  type="text"
                  value={newTierSubtitle}
                  onChange={(e) => setNewTierSubtitle(e.target.value)}
                  placeholder="Subtitle"
                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "4px 8px", fontSize: 12, width: 125 }}
                />
                <button
                  type="button"
                  onClick={handleScaffoldPackageTier}
                  disabled={!newTierName.trim()}
                  style={{
                    background: "#0D9488",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: 6,
                    padding: "5px 10px",
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: newTierName.trim() ? "pointer" : "not-allowed",
                    opacity: newTierName.trim() ? 1 : 0.5,
                  }}
                >
                  + Add 12-Row Tier
                </button>
              </div>
            )}
          </div>

          {/* Excel Range Grid */}
          <div
            ref={gridContainerRef}
            tabIndex={0}
            onKeyDown={handleGridKeyDown}
            onPaste={handleGridPaste}
            style={{
              overflow: "auto",
              maxHeight: "72vh",
              border: "1px solid #1E293B",
              borderRadius: 8,
              outline: "none",
              userSelect: isDraggingCells ? "none" : "auto",
            }}
          >
            <table style={{ borderCollapse: "separate", borderSpacing: 0, width: "max-content", minWidth: "100%", fontSize: 12 }}>
              <thead>
                <tr>
                  {/* Sticky Corner # Header */}
                  <th
                    onClick={() => {
                      setSortRules([]);
                      setSortTriggerVersion((v) => v + 1);
                    }}
                    title="Click to restore CSV row # order"
                    style={{
                      width: ROW_NUM_WIDTH,
                      minWidth: ROW_NUM_WIDTH,
                      maxWidth: ROW_NUM_WIDTH,
                      position: "sticky",
                      top: 0,
                      left: 0,
                      zIndex: 12,
                      background: "#0F172A",
                      padding: "8px 6px",
                      borderBottom: "1px solid #334155",
                      borderRight: "1px solid #1E293B",
                      color: "#94A3B8",
                      textAlign: "center",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                  >
                    #
                  </th>

                  {visibleColNames.map((h, vCol) => {
                    const w = getColWidth(h);
                    const sortIdx = sortRules.findIndex((r) => r.colName === h);
                    const activeRule = sortIdx >= 0 ? sortRules[sortIdx] : undefined;
                    const isFrozen = vCol < frozenCount;
                    const leftPx = isFrozen ? stickyLeftOffsets[vCol] : undefined;

                    return (
                      <th
                        key={h}
                        draggable
                        onDragStart={() => {
                          justDraggedColRef.current = true;
                          setDragColName(h);
                        }}
                        onDragEnd={() => {
                          setDragColName(null);
                          setTimeout(() => {
                            justDraggedColRef.current = false;
                          }, 80);
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragColName && dragColName !== h) moveColumnOrder(dragColName, h);
                          setDragColName(null);
                        }}
                        title={`Drag header to reorder "${h}" (does NOT sort)`}
                        style={{
                          width: w,
                          minWidth: w,
                          maxWidth: w,
                          position: "sticky",
                          top: 0,
                          left: leftPx,
                          zIndex: isFrozen ? 11 : 6,
                          padding: "7px 10px 7px 8px",
                          background: activeRule && sortEnabled ? "#112830" : "#0F172A",
                          borderBottom: activeRule && sortEnabled ? "2px solid #14B8A6" : "1px solid #334155",
                          borderRight: isFrozen && vCol === frozenCount - 1 ? "2px solid #14B8A6" : "1px solid #1E293B",
                          color: activeRule && sortEnabled ? "#FFFFFF" : "#5EEAD4",
                          textAlign: "left",
                          whiteSpace: "nowrap",
                          cursor: "grab",
                          userSelect: "none",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4, overflow: "hidden" }}>
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                            ⠿ {h}
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
                            <button
                              type="button"
                              title={
                                sortEnabled
                                  ? `Sort by "${h}" (Shift+Click to add Multi-Sort priority)`
                                  : `Sort is currently OFF (turn Sort ON to sort by "${h}")`
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (justDraggedColRef.current || !sortEnabled) return;
                                handleHeaderSortClick(h, e.shiftKey);
                              }}
                              style={{
                                fontSize: 10.5,
                                background: activeRule ? (sortEnabled ? "#14B8A6" : "#334155") : "rgba(30, 41, 59, 0.75)",
                                color: activeRule ? (sortEnabled ? "#042F2E" : "#94A3B8") : "#64748B",
                                border: "none",
                                borderRadius: 4,
                                padding: "1px 5px",
                                fontWeight: 800,
                                cursor: sortEnabled ? "pointer" : "not-allowed",
                                opacity: sortEnabled ? 1 : 0.55,
                              }}
                            >
                              {activeRule
                                ? `${sortRules.length > 1 ? sortIdx + 1 : ""}${activeRule.dir === "asc" ? "↑" : "↓"}`
                                : "⇅"}
                            </button>
                            <button
                              type="button"
                              title={`Hide column "${h}"`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleColumnHidden(h);
                              }}
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "#64748B",
                                fontSize: 10,
                                cursor: "pointer",
                                padding: "0 2px",
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        {/* Drag-to-Resize Column Width Handle */}
                        <div
                          onMouseDown={(e) => startColWidthResize(h, w, e)}
                          onClick={(e) => e.stopPropagation()}
                          title="Drag to resize column width"
                          style={{
                            position: "absolute",
                            top: 0,
                            right: 0,
                            width: 6,
                            height: "100%",
                            cursor: "col-resize",
                          }}
                        />
                      </th>
                    );
                  })}

                  <th
                    style={{
                      position: "sticky",
                      top: 0,
                      zIndex: 6,
                      background: "#0F172A",
                      padding: "8px 10px",
                      borderBottom: "1px solid #334155",
                      color: "#94A3B8",
                    }}
                  >
                    Del
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredRowIndices.map((rIdx, rPos) => {
                  const row = rows[rIdx] || [];
                  return (
                    <tr key={rIdx}>
                      {/* Sticky Row # — click to select entire row! */}
                      <td
                        onClick={() => {
                          setSelStart({ rPos, vCol: 0 });
                          setSelEnd({ rPos, vCol: Math.max(0, visibleColIndices.length - 1) });
                          gridContainerRef.current?.focus();
                        }}
                        title="Click to select entire row"
                        style={{
                          position: "sticky",
                          left: 0,
                          zIndex: 5,
                          background: "#0B1520",
                          padding: "5px 6px",
                          borderBottom: "1px solid #1E293B",
                          borderRight: "1px solid #1E293B",
                          color: "#64748B",
                          textAlign: "center",
                          fontSize: 11,
                          cursor: "pointer",
                          userSelect: "none",
                        }}
                      >
                        {rIdx + 1}
                      </td>

                      {visibleColIndices.map((cIdx, vCol) => {
                        const colName = visibleColNames[vCol]!;
                        const w = getColWidth(colName);
                        const rawVal = row[cIdx] ?? "";
                        const hasHtml = hasHtmlOrEntityCode(rawVal);
                        const displayVal = stripCodeView ? stripHtmlForDisplay(rawVal) : rawVal;
                        const imgUrl = resolveImagePreviewUrl(rawVal);
                        const isOverflowing = displayVal.length > Math.floor(w / 6.5) || displayVal.includes("\n") || Boolean(imgUrl) || hasHtml;
                        const selected = isCellSelected(rPos, vCol);
                        const isEditing = editingCell?.rIdx === rIdx && editingCell?.cIdx === cIdx;
                        const isFrozen = vCol < frozenCount;
                        const leftPx = isFrozen ? stickyLeftOffsets[vCol] : undefined;

                        return (
                          <td
                            key={cIdx}
                            onMouseDown={(e) => {
                              if (e.button !== 0) return;
                              if (isEditing) return;
                              setEditingCell(null);
                              if (e.shiftKey && selStart) {
                                setSelEnd({ rPos, vCol });
                              } else {
                                setSelStart({ rPos, vCol });
                                setSelEnd({ rPos, vCol });
                                setIsDraggingCells(true);
                              }
                              gridContainerRef.current?.focus();
                            }}
                            onMouseEnter={() => {
                              if (isDraggingCells) {
                                setSelEnd({ rPos, vCol });
                              }
                            }}
                            onDoubleClick={() => {
                              if (isOverflowing || hasHtml || imgUrl) {
                                openCellInspector(rIdx, cIdx);
                              } else {
                                setEditingCell({ rIdx, cIdx });
                                setEditingDraft(rawVal);
                              }
                            }}
                            style={{
                              width: w,
                              minWidth: w,
                              maxWidth: w,
                              position: isFrozen ? "sticky" : "relative",
                              left: leftPx,
                              zIndex: isFrozen ? 4 : 1,
                              padding: 0,
                              borderBottom: selected ? "1px solid rgba(20, 184, 166, 0.65)" : "1px solid #1E293B",
                              borderRight:
                                isFrozen && vCol === frozenCount - 1
                                  ? "2px solid #14B8A6"
                                  : selected
                                    ? "1px solid rgba(20, 184, 166, 0.55)"
                                    : "1px solid #162231",
                              background: selected
                                ? "rgba(20, 184, 166, 0.20)"
                                : isFrozen
                                  ? "#09121C"
                                  : "#060D14",
                              cursor: "cell",
                            }}
                          >
                            {isEditing ? (
                              <input
                                autoFocus
                                type="text"
                                value={editingDraft}
                                onChange={(e) => setEditingDraft(e.target.value)}
                                onBlur={() => {
                                  updateCell(rIdx, cIdx, editingDraft);
                                  setEditingCell(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    updateCell(rIdx, cIdx, editingDraft);
                                    setEditingCell(null);
                                    gridContainerRef.current?.focus();
                                  } else if (e.key === "Escape") {
                                    setEditingCell(null);
                                    gridContainerRef.current?.focus();
                                  }
                                }}
                                style={{
                                  width: "100%",
                                  boxSizing: "border-box",
                                  background: "#0F172A",
                                  color: "#FFFFFF",
                                  border: "2px solid #14B8A6",
                                  padding: "6px 8px",
                                  fontSize: 12,
                                  outline: "none",
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 5,
                                  padding: "5px 7px",
                                  minHeight: 29,
                                  boxSizing: "border-box",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 6,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    flex: 1,
                                    color: rawVal ? "#F8FAFC" : "#475569",
                                  }}
                                >
                                  {imgUrl && (
                                    <img
                                      src={imgUrl}
                                      alt=""
                                      style={{
                                        width: 22,
                                        height: 22,
                                        objectFit: "cover",
                                        borderRadius: 4,
                                        border: "1px solid #334155",
                                        flexShrink: 0,
                                      }}
                                    />
                                  )}
                                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {displayVal.replace(/\n+/g, " ↵ ")}
                                  </span>
                                </div>

                                {(isOverflowing || rawVal.length > 18) && (
                                  <button
                                    type="button"
                                    title={
                                      imgUrl
                                        ? "Click to preview full image & URL"
                                        : hasHtml
                                          ? "Click to read/edit full formatted text (HTML code preserved)"
                                          : "Click to open full text popup"
                                    }
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openCellInspector(rIdx, cIdx);
                                    }}
                                    style={{
                                      background: hasHtml ? "rgba(16, 185, 129, 0.16)" : "rgba(30, 41, 59, 0.9)",
                                      color: hasHtml ? "#6EE7B7" : "#94A3B8",
                                      border: "1px solid #334155",
                                      borderRadius: 4,
                                      padding: "1px 5px",
                                      fontSize: 10,
                                      cursor: "pointer",
                                      flexShrink: 0,
                                    }}
                                  >
                                    {imgUrl ? "🖼" : "⤢"}
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        );
                      })}

                      <td style={{ padding: "4px 8px", borderBottom: "1px solid #1E293B", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(rIdx)}
                          title="Delete row"
                          style={{
                            background: "transparent",
                            border: "1px solid #7F1D1D",
                            color: "#FCA5A5",
                            borderRadius: 5,
                            padding: "2px 6px",
                            cursor: "pointer",
                            fontSize: 10.5,
                          }}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Scrollable Cell Text & Image Inspector Popup */}
      {inspectorCell && (() => {
        const { rIdx, cIdx } = inspectorCell;
        const colName = headers[cIdx] || "Column";
        const rowTitle =
          rows[rIdx]?.[headers.findIndex((h) => /^title$/i.test(h))] ||
          `Row #${rIdx + 1}`;
        const origRaw = rows[rIdx]?.[cIdx] ?? "";
        const hasHtml = hasHtmlOrEntityCode(origRaw);
        const imgUrl = resolveImagePreviewUrl(inspectorDraft || origRaw);

        return (
          <div
            onClick={() => setInspectorCell(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(2, 6, 23, 0.76)",
              backdropFilter: "blur(3px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "min(720px, 94vw)",
                maxHeight: "86vh",
                background: "#0B1520",
                border: "1px solid #14B8A6",
                borderRadius: 14,
                boxShadow: "0 25px 70px rgba(0,0,0,0.75)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  background: "#0F172A",
                  borderBottom: "1px solid #1E293B",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#14B8A6", textTransform: "uppercase" }}>
                    {rowTitle} · Column: {colName}
                  </div>
                  <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>
                    {hasHtml
                      ? "HTML/Word tags stripped for clean reading — raw HTML stays preserved unless edited"
                      : "Full scrollable cell inspector & editor"}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  {hasHtml && (
                    <div style={{ display: "flex", background: "#060D14", borderRadius: 7, padding: 2, border: "1px solid #334155" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setInspectorMode("clean");
                          setInspectorDraft(stripHtmlForDisplay(origRaw));
                        }}
                        style={{
                          background: inspectorMode === "clean" ? "#14B8A6" : "transparent",
                          color: inspectorMode === "clean" ? "#042F2E" : "#CBD5E1",
                          border: "none",
                          borderRadius: 5,
                          padding: "4px 9px",
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        ✨ Clean Text
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInspectorMode("raw");
                          setInspectorDraft(origRaw);
                        }}
                        style={{
                          background: inspectorMode === "raw" ? "#14B8A6" : "transparent",
                          color: inspectorMode === "raw" ? "#042F2E" : "#CBD5E1",
                          border: "none",
                          borderRadius: 5,
                          padding: "4px 9px",
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        &lt;/&gt; Raw HTML Code
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectorCell(null)}
                    style={{
                      background: "#1E293B",
                      color: "#F8FAFC",
                      border: "1px solid #334155",
                      borderRadius: 7,
                      padding: "4px 10px",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Scrollable Body */}
              <div style={{ padding: 16, overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                {imgUrl && (
                  <div
                    style={{
                      background: "#060D14",
                      border: "1px solid #1E293B",
                      borderRadius: 10,
                      padding: 12,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={colName}
                      style={{ maxWidth: "100%", maxHeight: 340, objectFit: "contain", borderRadius: 8 }}
                    />
                    <span style={{ fontSize: 11, color: "#64748B", fontFamily: "ui-monospace, monospace", wordBreak: "break-all" }}>
                      {imgUrl}
                    </span>
                  </div>
                )}

                <textarea
                  value={inspectorDraft}
                  onChange={(e) => setInspectorDraft(e.target.value)}
                  rows={imgUrl ? 4 : 12}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    background: "#060D14",
                    color: "#F8FAFC",
                    border: "1px solid #334155",
                    borderRadius: 9,
                    padding: "11px 13px",
                    fontSize: 13.5,
                    lineHeight: 1.55,
                    fontFamily: inspectorMode === "raw" ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "Inter, system-ui, sans-serif",
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>

              <div
                style={{
                  padding: "10px 16px",
                  background: "#0F172A",
                  borderTop: "1px solid #1E293B",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(inspectorDraft);
                    setStatusMsg("Copied cell text to clipboard.");
                  }}
                  style={{
                    background: "#1E293B",
                    color: "#CBD5E1",
                    border: "1px solid #334155",
                    borderRadius: 7,
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  📋 Copy Text
                </button>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setInspectorCell(null)}
                    style={{
                      background: "transparent",
                      color: "#94A3B8",
                      border: "1px solid #334155",
                      borderRadius: 7,
                      padding: "6px 13px",
                      fontSize: 12.5,
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveInspectorChanges}
                    style={{
                      background: "#10B981",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: 7,
                      padding: "6px 16px",
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Apply to Cell
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
