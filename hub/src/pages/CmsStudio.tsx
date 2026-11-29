import React, { useEffect, useMemo, useState } from "react";
import { broadcastEcmdCmsUpdate } from "../lib/ecmdServicePackagesCsvLoader";

interface CsvCatalogItem {
  file: string;
  rowCount: number;
  colCount: number;
  updatedAt: string;
}

const PRIORITY_FILES = [
  "servicePackages.csv",
  "What_s+Included+(Auto).csv",
  "Vehicle+Categories.csv",
  "Site+Buttons.csv",
  "Discounts.csv",
  "Promo+Codes.csv",
];

function smartCompareCells(aRaw: string, bRaw: string): number {
  const a = (aRaw ?? "").trim();
  const b = (bRaw ?? "").trim();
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

export default function CmsStudio() {
  const [catalog, setCatalog] = useState<CsvCatalogItem[]>([]);
  const [activeFile, setActiveFile] = useState<string>("servicePackages.csv");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<string>("__ROW_ORDER__");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [sortTriggerVersion, setSortTriggerVersion] = useState<number>(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [newTierName, setNewTierName] = useState<string>("");
  const [newTierSubtitle, setNewTierSubtitle] = useState<string>("Concierge Finish");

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
          return a.file.localeCompare(b.file);
        });
        setCatalog(sorted);
      }
    } catch {
      setStatusMsg("Failed to connect to /__ecmd_cms_api dev middleware.");
    }
  };

  const loadFile = async (filename: string) => {
    setStatusMsg("Loading " + filename + "...");
    try {
      const res = await fetch(`/__ecmd_cms_api?file=${encodeURIComponent(filename)}`);
      const data = await res.json();
      if (data?.ok) {
        const nextHeaders: string[] = data.headers || [];
        setActiveFile(filename);
        setHeaders(nextHeaders);
        setRows(data.rows || []);
        setDirty(false);
        setLevelFilter("ALL");
        // Default smart sort: tierSort if present, else sort/Sort if present, else original CSV order
        const hasTierSort = nextHeaders.find((h) => h.toLowerCase() === "tiersort");
        const hasSort = nextHeaders.find((h) => h.toLowerCase() === "sort" || h.toLowerCase() === "sort_order");
        if (hasTierSort) {
          setSortField(hasTierSort);
          setSortDir("asc");
        } else if (hasSort) {
          setSortField(hasSort);
          setSortDir("asc");
        } else {
          setSortField("__ROW_ORDER__");
          setSortDir("asc");
        }
        setSortTriggerVersion((v) => v + 1);
        setStatusMsg(`Loaded ${filename} (${(data.rows || []).length} rows)`);
      } else {
        setStatusMsg(data?.error || "Error loading CSV");
      }
    } catch {
      setStatusMsg("Network error loading " + filename);
    }
  };

  useEffect(() => {
    loadCatalogList();
    loadFile("servicePackages.csv");
  }, []);

  const levelColIdx = useMemo(
    () => headers.findIndex((h) => h.toLowerCase() === "packagelevel" || h.toLowerCase() === "package level"),
    [headers]
  );

  const secondarySortColIdx = useMemo(
    () => headers.findIndex((h) => h.toLowerCase() === "sort" || h.toLowerCase() === "sort_order"),
    [headers]
  );

  const uniqueLevels = useMemo(() => {
    if (levelColIdx < 0) return [];
    const set = new Set<string>();
    rows.forEach((r) => {
      const v = (r[levelColIdx] || "").trim();
      if (v) set.add(v);
    });
    return Array.from(set);
  }, [rows, levelColIdx]);

  // Compute sorted row index order ONLY when file loads, rows are added/deleted, or user changes sort controls
  // so editing a cell value mid-typing never causes the active input row to jump away!
  const orderedIndices = useMemo(() => {
    const base = rows.map((_, idx) => idx);
    if (sortField === "__ROW_ORDER__") {
      return sortDir === "asc" ? base : [...base].reverse();
    }
    const colIdx = headers.indexOf(sortField);
    if (colIdx < 0) return base;
    const dirMult = sortDir === "asc" ? 1 : -1;
    return [...base].sort((idxA, idxB) => {
      const rowA = rows[idxA] || [];
      const rowB = rows[idxB] || [];
      const primary = smartCompareCells(rowA[colIdx] ?? "", rowB[colIdx] ?? "");
      if (primary !== 0) return primary * dirMult;
      if (secondarySortColIdx >= 0 && secondarySortColIdx !== colIdx) {
        const sec = smartCompareCells(rowA[secondarySortColIdx] ?? "", rowB[secondarySortColIdx] ?? "");
        if (sec !== 0) return sec;
      }
      return idxA - idxB;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length, headers, sortField, sortDir, sortTriggerVersion, secondarySortColIdx]);

  const filteredRowIndices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderedIndices.filter((rIdx) => {
      const r = rows[rIdx] || [];
      if (levelFilter !== "ALL" && levelColIdx >= 0) {
        if ((r[levelColIdx] || "").trim() !== levelFilter) return false;
      }
      if (!q) return true;
      return r.some((cell) => (cell || "").toLowerCase().includes(q));
    });
  }, [orderedIndices, rows, search, levelFilter, levelColIdx]);

  const handleHeaderSortClick = (colName: string) => {
    if (sortField === colName) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(colName);
      setSortDir("asc");
    }
    setSortTriggerVersion((v) => v + 1);
  };

  const handleCommitSortToCsvOrder = () => {
    if (sortField === "__ROW_ORDER__" && sortDir === "asc") return;
    setRows((prev) => orderedIndices.map((idx) => prev[idx]!));
    setSortField("__ROW_ORDER__");
    setSortDir("asc");
    setSortTriggerVersion((v) => v + 1);
    setDirty(true);
    setStatusMsg(`Reordered ${rows.length} CSV rows to match current sort. Click Save & Sync to persist.`);
  };

  const updateCell = (rowIndex: number, colIndex: number, val: string) => {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== rowIndex) return r;
        const copy = [...r];
        while (copy.length < headers.length) copy.push("");
        copy[colIndex] = val;
        return copy;
      })
    );
    setDirty(true);
  };

  const handleAddEmptyRow = () => {
    const blank = headers.map((h) => {
      if (h === "ID") return crypto.randomUUID();
      if (h === "Created Date" || h === "Updated Date") return new Date().toISOString();
      if (h === "Category") return "Auto";
      return "";
    });
    setRows((prev) => [blank, ...prev]);
    setDirty(true);
  };

  const handleDeleteRow = (rowIndex: number) => {
    setRows((prev) => prev.filter((_, idx) => idx !== rowIndex));
    setDirty(true);
  };

  const handleScaffoldPackageTier = () => {
    const tier = newTierName.trim();
    if (!tier || activeFile !== "servicePackages.csv") return;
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
        setStatusMsg(`Saved ${data.savedRows} rows to public/data/wix-cms-exports/${activeFile} + synced Supabase & triggered 4-Way GitHub push!`);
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

  return (
    <div style={{ minHeight: "100dvh", background: "#060D14", color: "#F8FAFC", fontFamily: "Inter, system-ui, sans-serif", padding: "20px 24px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, paddingBottom: 16, borderBottom: "1px solid #1E293B" }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#14B8A6" }}>
            ECMD CARBON 4 · SINGLE-SOURCE LIVE CATALOG & CSV STUDIO
          </div>
          <h1 style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 800 }}>
            Live Catalog & CSV Manager (`/cms`)
          </h1>
          <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>
            Single canonical folder: <code>public/data/wix-cms-exports/</code> · Auto-syncs Supabase + Plasmic + GitHub Mirror
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <a href="/workflow" style={{ color: "#CBD5E1", textDecoration: "none", padding: "7px 12px", borderRadius: 8, border: "1px solid #334155", fontSize: 13 }}>Workflow & Boot-Up</a>
          <a href="/errors" style={{ color: "#CBD5E1", textDecoration: "none", padding: "7px 12px", borderRadius: 8, border: "1px solid #334155", fontSize: 13 }}>Errors & Issues</a>
          <a href="/" style={{ color: "#54E9EA", textDecoration: "none", padding: "7px 12px", borderRadius: 8, border: "1px solid #14B8A6", fontSize: 13 }}>Live Site (/) ↗</a>
          <button
            type="button"
            onClick={handleSaveAndSync}
            disabled={saving}
            style={{
              background: dirty ? "#10B981" : "#0F766E",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              padding: "9px 16px",
              fontWeight: 700,
              fontSize: 13,
              cursor: saving ? "wait" : "pointer",
            }}
          >
            {saving ? "Syncing 4-Way..." : dirty ? "💾 Save & Sync All 4 Locations *" : "✓ Saved & Synced (Re-Sync)"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 8, background: "rgba(20, 184, 166, 0.12)", border: "1px solid rgba(20, 184, 166, 0.4)", fontSize: 13, color: "#5EEAD4" }}>
          {statusMsg}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "250px minmax(0, 1fr)", gap: 18, marginTop: 18 }}>
        <div style={{ background: "#0B1520", border: "1px solid #1E293B", borderRadius: 12, padding: 12, alignSelf: "start" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#94A3B8", marginBottom: 8 }}>
            CSV COLLECTIONS ({catalog.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: "74vh", overflowY: "auto" }}>
            {catalog.map((item) => {
              const active = item.file === activeFile;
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
                    color: active ? "#5EEAD4" : "#CBD5E1",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  <div style={{ fontWeight: active ? 700 : 500, wordBreak: "break-word" }}>{item.file}</div>
                  <div style={{ fontSize: 11, color: "#64748B" }}>{item.rowCount} rows · {item.colCount} cols</div>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ background: "#0B1520", border: "1px solid #1E293B", borderRadius: 12, padding: 16, overflow: "hidden" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter rows..."
                style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "7px 12px", fontSize: 13, minWidth: 185 }}
              />

              {/* Universal Column Sort Dropdown (available for EVERY CSV collection!) */}
              <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#060D14", border: "1px solid #334155", borderRadius: 8, padding: "2px 6px" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#94A3B8", paddingLeft: 4 }}>Sort by:</span>
                <select
                  value={sortField}
                  onChange={(e) => {
                    setSortField(e.target.value);
                    setSortTriggerVersion((v) => v + 1);
                  }}
                  style={{ background: "#060D14", color: "#5EEAD4", border: "none", padding: "5px 6px", fontSize: 12, fontWeight: 600, outline: "none", cursor: "pointer" }}
                >
                  <option value="__ROW_ORDER__">CSV File Order (#)</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    setSortTriggerVersion((v) => v + 1);
                  }}
                  title="Toggle Ascending / Descending"
                  style={{ background: "#1E293B", color: "#F8FAFC", border: "none", borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                >
                  {sortDir === "asc" ? "↑ Asc" : "↓ Desc"}
                </button>
                <button
                  type="button"
                  onClick={() => setSortTriggerVersion((v) => v + 1)}
                  title="Re-sort after editing values"
                  style={{ background: "transparent", color: "#94A3B8", border: "none", padding: "4px 6px", fontSize: 12, cursor: "pointer" }}
                >
                  ↻
                </button>
              </div>

              {sortField !== "__ROW_ORDER__" && (
                <button
                  type="button"
                  onClick={handleCommitSortToCsvOrder}
                  title="Write this sorted order permanently into the CSV row sequence"
                  style={{ background: "rgba(20, 184, 166, 0.14)", color: "#5EEAD4", border: "1px solid rgba(20, 184, 166, 0.4)", borderRadius: 8, padding: "7px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                >
                  ⇅ Apply Order to CSV
                </button>
              )}

              {uniqueLevels.length > 0 && (
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "7px 10px", fontSize: 12 }}
                >
                  <option value="ALL">All Levels ({uniqueLevels.length})</option>
                  {uniqueLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={handleAddEmptyRow}
                style={{ background: "#1E293B", color: "#F8FAFC", border: "1px solid #475569", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                + Add Single Row
              </button>
            </div>

            {activeFile === "servicePackages.csv" && (
              <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", background: "rgba(15, 23, 42, 0.8)", padding: "6px 10px", borderRadius: 8, border: "1px solid #1E293B" }}>
                <input
                  type="text"
                  value={newTierName}
                  onChange={(e) => setNewTierName(e.target.value)}
                  placeholder="New 4th Tier (e.g. Showroom)"
                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "5px 9px", fontSize: 12, width: 175 }}
                />
                <input
                  type="text"
                  value={newTierSubtitle}
                  onChange={(e) => setNewTierSubtitle(e.target.value)}
                  placeholder="Subtitle"
                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "5px 9px", fontSize: 12, width: 145 }}
                />
                <button
                  type="button"
                  onClick={handleScaffoldPackageTier}
                  disabled={!newTierName.trim()}
                  style={{ background: "#0D9488", color: "#FFFFFF", border: "none", borderRadius: 6, padding: "6px 11px", fontSize: 12, fontWeight: 700, cursor: newTierName.trim() ? "pointer" : "not-allowed", opacity: newTierName.trim() ? 1 : 0.5 }}
                >
                  + Add Full Package Tier (12 Rows)
                </button>
              </div>
            )}
          </div>

          <div style={{ overflowX: "auto", maxHeight: "70vh", border: "1px solid #1E293B", borderRadius: 8 }}>
            <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#0F172A", position: "sticky", top: 0, zIndex: 2 }}>
                  <th
                    onClick={() => {
                      setSortField("__ROW_ORDER__");
                      setSortDir((d) => (sortField === "__ROW_ORDER__" && d === "asc" ? "desc" : "asc"));
                      setSortTriggerVersion((v) => v + 1);
                    }}
                    style={{ padding: "8px 10px", borderBottom: "1px solid #334155", color: sortField === "__ROW_ORDER__" ? "#5EEAD4" : "#94A3B8", textAlign: "left", cursor: "pointer", userSelect: "none" }}
                    title="Click to sort by CSV row #"
                  >
                    # {sortField === "__ROW_ORDER__" ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </th>
                  {headers.map((h) => {
                    const isSorted = sortField === h;
                    return (
                      <th
                        key={h}
                        onClick={() => handleHeaderSortClick(h)}
                        title={`Click to sort by ${h}`}
                        style={{
                          padding: "8px 10px",
                          borderBottom: isSorted ? "2px solid #14B8A6" : "1px solid #334155",
                          color: isSorted ? "#FFFFFF" : "#5EEAD4",
                          background: isSorted ? "rgba(20, 184, 166, 0.14)" : "transparent",
                          textAlign: "left",
                          whiteSpace: "nowrap",
                          cursor: "pointer",
                          userSelect: "none",
                        }}
                      >
                        {h} {isSorted ? (sortDir === "asc" ? "↑" : "↓") : ""}
                      </th>
                    );
                  })}
                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155", color: "#94A3B8" }}>Del</th>
                </tr>
              </thead>
              <tbody>
                {filteredRowIndices.map((rIdx) => {
                  const row = rows[rIdx] || [];
                  return (
                    <tr key={rIdx} style={{ borderBottom: "1px solid #1E293B" }}>
                      <td style={{ padding: "6px 10px", color: "#64748B" }}>{rIdx + 1}</td>
                      {headers.map((h, cIdx) => {
                        const val = row[cIdx] ?? "";
                        const isWide = /description|overview|intro|image|title/i.test(h);
                        return (
                          <td key={cIdx} style={{ padding: "4px 6px" }}>
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                              style={{
                                width: isWide ? 240 : 105,
                                background: "#060D14",
                                color: "#F8FAFC",
                                border: "1px solid #1E293B",
                                borderRadius: 5,
                                padding: "5px 7px",
                                fontSize: 12,
                              }}
                            />
                          </td>
                        );
                      })}
                      <td style={{ padding: "4px 8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(rIdx)}
                          title="Delete row"
                          style={{ background: "transparent", border: "1px solid #7F1D1D", color: "#FCA5A5", borderRadius: 5, padding: "3px 7px", cursor: "pointer", fontSize: 11 }}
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
    </div>
  );
}
