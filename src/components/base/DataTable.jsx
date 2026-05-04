/**
 * DataTable.jsx — Full-featured jQuery DataTable replacement in React + Tailwind
 *
 * Props:
 *   columns        Array<{ key, label, sortable?, searchable?, searchType?, searchOptions?, width?, render? }>
 *   data           Array<Object>
 *   title          string — optional table title
 *   pageSizeOptions number[] — default [10, 25, 50, 100]
 *   defaultPageSize number — default 10
 *   exportable      boolean | string[] — true shows all buttons; pass an array to pick which ones:
 *                   ['csv', 'excel', 'pdf', 'print', 'copy'] (any subset in any order)
 *   striped         boolean — alternate row striping
 *   hoverable       boolean — row hover highlight
 *   onRowClick      (row, index) => void
 *   onRowSelect     (selectedRows) => void
 *   selectable      boolean — show row checkboxes
 *   stickyHeader    boolean — freeze header on scroll
 *   emptyText       string — message when no data
 *   loading         boolean — show loading spinner
 *   className       string — extra wrapper class
 */

import { useState, useMemo, useCallback, useRef, useEffect } from "react";

/* ─────────────────────────────────────────────
   Icons (inline SVG, no external dep)
───────────────────────────────────────────── */
const Icon = ({ name, size = 14 }) => {
  const icons = {
    sort: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
        <path d="M4 5h8l-4-4zM4 11h8l-4 4z" opacity=".4" />
      </svg>
    ),
    sortAsc: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
        <path d="M4 5h8l-4-4z" />
        <path d="M4 11h8l-4 4z" opacity=".3" />
      </svg>
    ),
    sortDesc: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
        <path d="M4 5h8l-4-4z" opacity=".3" />
        <path d="M4 11h8l-4 4z" />
      </svg>
    ),
    search: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9" cy="9" r="6" /><path d="M15 15l3 3" />
      </svg>
    ),
    csv: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
        <path d="M4 2h8l5 5v11a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" opacity=".15" />
        <path d="M12 2l5 5h-5V2z" />
        <text x="4" y="17" fontSize="6" fontWeight="bold">CSV</text>
      </svg>
    ),
    excel: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
        <path d="M4 2h8l5 5v11a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" opacity=".15" />
        <path d="M12 2l5 5h-5V2z" />
        <text x="3" y="17" fontSize="5.5" fontWeight="bold">XLS</text>
      </svg>
    ),
    pdf: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
        <path d="M4 2h8l5 5v11a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" opacity=".15" />
        <path d="M12 2l5 5h-5V2z" />
        <text x="3" y="17" fontSize="5.5" fontWeight="bold">PDF</text>
      </svg>
    ),
    print: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
        <path d="M5 4h10v4H5zM3 8h14a1 1 0 011 1v5a1 1 0 01-1 1h-2v2H5v-2H3a1 1 0 01-1-1V9a1 1 0 011-1z" opacity=".8" />
        <rect x="6" y="13" width="8" height="4" rx="0.5" />
      </svg>
    ),
    copy: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
        <rect x="6" y="6" width="11" height="13" rx="1.5" opacity=".3" />
        <rect x="3" y="3" width="11" height="13" rx="1.5" />
      </svg>
    ),
    chevronLeft: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10 4L6 8l4 4" />
      </svg>
    ),
    chevronRight: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 4l4 4-4 4" />
      </svg>
    ),
    chevronFirst: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 4v8M8 4l-4 4 4 4" />
      </svg>
    ),
    chevronLast: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 4v8M8 4l4 4-4 4" />
      </svg>
    ),
    filter: (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
        <path d="M2 4h16l-6 8v5l-4-2V12L2 4z" />
      </svg>
    ),
    spinner: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="10" opacity=".2" />
        <path d="M12 2a10 10 0 0110 10" strokeLinecap="round" />
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="M3 8l4 4 6-7" />
      </svg>
    ),
    minus: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="M3 8h10" />
      </svg>
    ),
  };
  return icons[name] || null;
};

/* ─────────────────────────────────────────────
   Export utilities
───────────────────────────────────────────── */
const exportToCSV = (data, columns, filename = "export.csv") => {
  const headers = columns.map((c) => `"${c.label}"`).join(",");
  const rows = data.map((row) =>
    columns.map((c) => {
      const val = row[c.key] ?? "";
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(",")
  );
  const csv = [headers, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

const exportToExcel = (data, columns, filename = "export.xls") => {
  const headers = `<tr>${columns.map((c) => `<th>${c.label}</th>`).join("")}</tr>`;
  const rows = data.map(
    (row) => `<tr>${columns.map((c) => `<td>${row[c.key] ?? ""}</td>`).join("")}</tr>`
  ).join("");
  const html = `<table border="1">${headers}${rows}</table>`;
  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

const exportToPDF = (data, columns, title = "Table Export") => {
  const w = window.open("", "_blank");
  const headers = columns.map((c) => `<th style="border:1px solid #ccc;padding:6px 10px;background:#f5f5f5">${c.label}</th>`).join("");
  const rows = data.map(
    (row) => `<tr>${columns.map((c) => `<td style="border:1px solid #ccc;padding:5px 10px">${row[c.key] ?? ""}</td>`).join("")}</tr>`
  ).join("");
  w.document.write(`
    <html><head><title>${title}</title>
    <style>body{font-family:poppins;padding:20px}h2{margin-bottom:12px}
    table{border-collapse:collapse;width:100%}
    @media print{button{display:none}}</style></head>
    <body><h2>${title}</h2>
    <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
    <br/><button onclick="window.print()">Print / Save as PDF</button>
    </body></html>`);
  w.document.close();
};

const copyToClipboard = (data, columns) => {
  const headers = columns.map((c) => c.label).join("\t");
  const rows = data.map((row) => columns.map((c) => row[c.key] ?? "").join("\t")).join("\n");
  navigator.clipboard.writeText(`${headers}\n${rows}`);
};

/* ─────────────────────────────────────────────
   Column search input component
───────────────────────────────────────────── */
const ColumnSearch = ({ col, value, onChange }) => {
  if (!col.searchable) return null;
  if (col.searchType === "select" && col.searchOptions) {
    return (
      <select
        value={value}
        onChange={(e) => onChange(col.key, e.target.value)}
        className="dt-col-search"
        title={`Filter ${col.label}`}
      >
        <option value="">All</option>
        {col.searchOptions.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
      </select>
    );
  }
  return (
    <input
      type={col.searchType === "number" ? "number" : "text"}
      value={value}
      onChange={(e) => onChange(col.key, e.target.value)}
      placeholder={`Search ${col.label}…`}
      className="dt-col-search"
      title={`Search ${col.label}`}
    />
  );
};

/* ─────────────────────────────────────────────
   Main DataTable component
───────────────────────────────────────────── */
export default function DataTable({
  columns = [],
  data = [],
  title = "",
  pageSizeOptions = [10, 25, 50, 100],
  defaultPageSize = 10,
  showAllOption = true,
  exportable = true,
  striped = true,
  hoverable = true,
  onRowClick,
  onRowSelect,
  selectable = false,
  stickyHeader = false,
  emptyText = "No records found",
  loading = false,
  className = "",
  // ── Row drag-and-drop API ─────────────────────────────────────────────────
  // Each callback receives (row, absIdx).
  // dragOverIndex: absIdx of the row currently being dragged over — used for
  // the drop-target highlight class.  Pass from your own state.
  onRowDragStart,
  onRowDragEnter,
  onRowDragOver,
  onRowDrop,
  onRowDragEnd,
  dragOverIndex = -1,     // absIdx of current drop target (-1 = none)
  draggingIndex = -1,     // absIdx of row being dragged   (-1 = none)
}) {
  /* ── State ── */
  const [globalSearch, setGlobalSearch] = useState("");
  const [colSearch, setColSearch] = useState({});
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [selected, setSelected] = useState(new Set());
  const [copied, setCopied] = useState(false);

  const tableRef = useRef(null);

  /* ── Column search handler ── */
  const handleColSearch = useCallback((key, val) => {
    setColSearch((prev) => ({ ...prev, [key]: val }));
    setPage(1);
  }, []);

  /* ── Sorting ── */
  const handleSort = useCallback(
    (key) => {
      if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      else { setSortKey(key); setSortDir("asc"); }
      setPage(1);
    },
    [sortKey]
  );

  /* ── Filter + sort pipeline ── */
  const processedData = useMemo(() => {
    let result = [...data];

    // Global search
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      result = result.filter((row) =>
        columns.some((c) => String(row[c.key] ?? "").toLowerCase().includes(q))
      );
    }

    // Column-level search
    Object.entries(colSearch).forEach(([key, val]) => {
      if (!val) return;
      const q = String(val).toLowerCase();
      result = result.filter((row) =>
        String(row[key] ?? "").toLowerCase().includes(q)
      );
    });

    // Sort
    if (sortKey) {
      result.sort((a, b) => {
        const av = a[sortKey] ?? "";
        const bv = b[sortKey] ?? "";
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv), undefined, { numeric: true });
        return sortDir === "asc" ? cmp : -cmp;
      });
    }

    return result;
  }, [data, columns, globalSearch, colSearch, sortKey, sortDir]);

  /* ── Pagination ── */
  const totalRows = processedData.length;
  const effectivePageSize = pageSize === Infinity ? Math.max(1, totalRows) : pageSize;
  const totalPages = Math.max(1, Math.ceil(totalRows / effectivePageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * effectivePageSize;
  const pageData = processedData.slice(pageStart, pageStart + effectivePageSize);

  useEffect(() => { setPage(1); }, [pageSize]);

  /* ── Selection ── */
  const isAllSelected =
    pageData.length > 0 && pageData.every((_, i) => selected.has(pageStart + i));
  const isPartialSelected =
    !isAllSelected && pageData.some((_, i) => selected.has(pageStart + i));

  const toggleRow = (absIdx) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(absIdx) ? next.delete(absIdx) : next.add(absIdx);
      onRowSelect?.([...next].map((i) => processedData[i]));
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (isAllSelected) pageData.forEach((_, i) => next.delete(pageStart + i));
      else pageData.forEach((_, i) => next.add(pageStart + i));
      onRowSelect?.([...next].map((i) => processedData[i]));
      return next;
    });
  };

  /* ── Pagination window ── */
  const pageWindow = useMemo(() => {
    const delta = 2;
    const range = [];
    for (
      let i = Math.max(1, safePage - delta);
      i <= Math.min(totalPages, safePage + delta);
      i++
    ) range.push(i);
    return range;
  }, [safePage, totalPages]);

  /* ── Copy handler ── */
  const handleCopy = () => {
    copyToClipboard(processedData, columns);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── Export buttons config ── */
  const ALL_EXPORT_BUTTONS = ["csv", "excel", "pdf", "print", "copy"];
  const exportButtons = useMemo(() => {
    if (!exportable) return [];
    if (Array.isArray(exportable)) return exportable.filter((b) => ALL_EXPORT_BUTTONS.includes(b));
    return ALL_EXPORT_BUTTONS; // exportable === true → show all
  }, [exportable]);

  /* ── Entry range text ── */
  const entryStart = totalRows === 0 ? 0 : pageStart + 1;
  const entryEnd = Math.min(pageStart + effectivePageSize, totalRows);

  /* ── Sort icon ── */
  const sortIcon = (key) => {
    if (sortKey !== key) return <Icon name="sort" />;
    return sortDir === "asc" ? <Icon name="sortAsc" /> : <Icon name="sortDesc" />;
  };

  return (
    <>
      <style>{`
        .dt-wrapper {
          font-family: poppins;
          font-size: 14px;
          color: #1e293b;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 1px 6px rgba(0,0,0,.06);
        }
        .dt-header-bar {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          padding: 12px 16px;
        }
        .dt-title {
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 10px;
        }
        .dt-toolbar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        .dt-toolbar-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .dt-toolbar-right { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-left: auto; }

        .dt-pagesize-label { font-size: 13px; color: #64748b; white-space: nowrap; }
        .dt-pagesize-select {
          height: 32px; border: 1px solid #cbd5e1; border-radius: 6px;
          padding: 0 8px; background: #fff; font-size: 13px; color: #334155;
          cursor: pointer; outline: none;
        }
        .dt-pagesize-select:focus { border-color: #6366f1; box-shadow: 0 0 0 2px #6366f120; }

        .dt-btn {
          display: inline-flex; align-items: center; gap: 5px;
          height: 32px; padding: 0 11px; border-radius: 6px;
          border: 1px solid #cbd5e1; background: #fff;
          font-size: 12px; font-weight: 500; color: #475569;
          cursor: pointer; transition: all .15s; white-space: nowrap;
          outline: none; user-select: none;
        }
        .dt-btn:hover { background: #f1f5f9; border-color: #94a3b8; color: #1e293b; }
        .dt-btn:active { transform: scale(.97); }
        .dt-btn.csv  { color: #0369a1; border-color: #bae6fd; background: #f0f9ff; }
        .dt-btn.csv:hover  { background: #e0f2fe; }
        .dt-btn.excel{ color: #15803d; border-color: #bbf7d0; background: #f0fdf4; }
        .dt-btn.excel:hover{ background: #dcfce7; }
        .dt-btn.pdf  { color: #dc2626; border-color: #fecaca; background: #fef2f2; }
        .dt-btn.pdf:hover  { background: #fee2e2; }
        .dt-btn.print{ color: #7c3aed; border-color: #ddd6fe; background: #f5f3ff; }
        .dt-btn.print:hover{ background: #ede9fe; }
        .dt-btn.copy { color: #b45309; border-color: #fde68a; background: #fffbeb; }
        .dt-btn.copy:hover { background: #fef3c7; }

        .dt-global-search-wrap {
          position: relative; display: flex; align-items: center;
        }
        .dt-global-search-wrap .dt-search-icon {
          position: absolute; left: 8px; color: #94a3b8; pointer-events: none;
        }
        .dt-global-search {
          height: 32px; width: 200px; padding: 0 10px 0 30px;
          border: 1px solid #cbd5e1; border-radius: 6px;
          background: #fff; font-size: 13px; color: #334155; outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .dt-global-search:focus { border-color: #6366f1; box-shadow: 0 0 0 2px #6366f120; }

        .dt-table-wrap { overflow-x: auto; }
        .dt-table {
          width: 100%; border-collapse: collapse; min-width: 500px;
        }

        .dt-thead th {
          background: #1e293b;
          color: #e2e8f0;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: .03em;
          text-transform: uppercase;
          padding: 11px 12px;
          border: 1px solid #334155;
          position: relative;
          white-space: nowrap;
          user-select: none;
        }
        .dt-thead.sticky th { position: sticky; top: 0; z-index: 10; }
        .dt-thead th.sortable { cursor: pointer; }
        .dt-thead th.sortable:hover { background: #334155; }
        .dt-th-inner {
          display: flex; align-items: center; justify-content: center;
          position: relative; width: 100%;
        }
        .dt-th-inner span:first-child { flex: 1; text-align: center; }
        .dt-sort-icon {
          opacity: .5; flex-shrink: 0;
          position: absolute; right: 0;
        }
        .dt-sort-icon.active { opacity: 1; color: #a5b4fc; }

        .dt-col-search-row th {
          background: #f8fafc;
          padding: 6px 8px;
          border: 1px solid #e2e8f0;
        }
        .dt-col-search {
          width: 100%; height: 28px; padding: 0 7px;
          border: 1px solid #cbd5e1; border-radius: 5px;
          background: #fff; font-size: 12px; color: #334155; outline: none;
          transition: border-color .15s;
        }
        .dt-col-search:focus { border-color: #6366f1; box-shadow: 0 0 0 2px #6366f120; }

        .dt-tbody tr { border-bottom: 1px solid #e2e8f0; transition: background .12s; }
        .dt-tbody td {
          padding: 10px 12px; border: 1px solid #e2e8f0;
          font-size: 13px; color: #334155; vertical-align: middle;
          word-break: break-word;
        }
        .dt-tbody tr.striped:nth-child(even) { background: #f8fafc; }
        .dt-tbody tr.hoverable:hover { background: #eef2ff !important; }
        .dt-tbody tr.selected { background: #ede9fe !important; }
        .dt-tbody tr.clickable { cursor: pointer; }
        .dt-tbody tr.empty td { text-align: center; color: #94a3b8; padding: 40px 12px; font-size: 14px; }

        /* ── Drag-and-drop rows ── */
        .dt-tbody tr.dt-draggable { cursor: grab; }
        .dt-tbody tr.dt-draggable:active { cursor: grabbing; }
        .dt-tbody tr.dt-dragging { opacity: 0.4; background: #f1f5f9 !important; }
        .dt-tbody tr.dt-drag-over td {
          background: #eef2ff !important;
          border-top: 2px solid #6366f1 !important;
        }

        .dt-checkbox-cell { width: 36px; text-align: center; }
        .dt-checkbox {
          width: 16px; height: 16px; border-radius: 4px; cursor: pointer;
          accent-color: #6366f1;
        }
        .dt-check-custom {
          width: 17px; height: 17px; border: 1.5px solid #94a3b8; border-radius: 4px;
          background: #fff; display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all .12s;
        }
        .dt-check-custom.checked { background: #6366f1; border-color: #6366f1; color: #fff; }
        .dt-check-custom.partial { background: #a5b4fc; border-color: #6366f1; color: #fff; }
        .dt-check-custom:hover { border-color: #6366f1; }

        .dt-footer-bar {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 10px;
          padding: 12px 16px;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .dt-info { font-size: 13px; color: #64748b; }
        .dt-info strong { color: #334155; }

        .dt-pagination { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
        .dt-page-btn {
          min-width: 32px; height: 32px; padding: 0 6px;
          border: 1px solid #e2e8f0; border-radius: 6px;
          background: #fff; font-size: 13px; color: #475569;
          cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
          transition: all .12s; outline: none; user-select: none;
        }
        .dt-page-btn:hover:not(:disabled) { background: #f1f5f9; border-color: #94a3b8; color: #1e293b; }
        .dt-page-btn:disabled { opacity: .4; cursor: not-allowed; }
        .dt-page-btn.active { background: #6366f1; border-color: #6366f1; color: #fff; font-weight: 600; }

        .dt-loading-overlay {
          position: relative; min-height: 120px;
        }
        .dt-spinner {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,.75);
          z-index: 5;
        }
        .dt-spin { animation: dtSpin 1s linear infinite; }
        @keyframes dtSpin { to { transform: rotate(360deg); } }

        .dt-selected-badge {
          font-size: 12px; color: #6366f1; font-weight: 500;
          padding: 3px 8px; background: #eef2ff; border-radius: 99px;
        }

        @media (max-width: 640px) {
          .dt-global-search { width: 140px; }
          .dt-toolbar { gap: 6px; }
          .dt-toolbar-right { margin-left: 0; }
          .dt-footer-bar { flex-direction: column; align-items: flex-start; }
          .dt-btn span { display: none; }
          .dt-btn { padding: 0 8px; }
          .dt-pagesize-label { display: none; }
        }
      `}</style>

      <div className={`dt-wrapper ${className}`} ref={tableRef}>
        {/* ─── Header bar ─── */}
        <div className="dt-header-bar">
          {title && <div className="dt-title">{title}</div>}

          <div className="dt-toolbar">
            {/* Left: page size + selection badge */}
            <div className="dt-toolbar-left">
              <span className="dt-pagesize-label">Show</span>
              <select
                className="dt-pagesize-select"
                value={pageSize === Infinity ? "all" : pageSize}
                onChange={(e) => {
                  const val = e.target.value;
                  setPageSize(val === "all" ? Infinity : Number(val));
                }}
                title="Rows per page"
              >
                {showAllOption && <option value="all">All</option>}
                {pageSizeOptions.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <span className="dt-pagesize-label">entries</span>
              {selectable && selected.size > 0 && (
                <span className="dt-selected-badge">{selected.size} selected</span>
              )}
            </div>

            {/* Right: export buttons + global search */}
            <div className="dt-toolbar-right">
              {exportButtons.length > 0 && (
                <>
                  {exportButtons.map((btn) => {
                    if (btn === "csv") return (
                      <button key="csv" className="dt-btn csv" onClick={() => exportToCSV(processedData, columns, `${title || "export"}.csv`)} title="Export CSV">
                        <Icon name="csv" /><span>CSV</span>
                      </button>
                    );
                    if (btn === "excel") return (
                      <button key="excel" className="dt-btn excel" onClick={() => exportToExcel(processedData, columns, `${title || "export"}.xls`)} title="Export Excel">
                        <Icon name="excel" /><span>Excel</span>
                      </button>
                    );
                    if (btn === "pdf") return (
                      <button key="pdf" className="dt-btn pdf" onClick={() => exportToPDF(processedData, columns, title || "Export")} title="Export PDF">
                        <Icon name="pdf" /><span>PDF</span>
                      </button>
                    );
                    if (btn === "print") return (
                      <button key="print" className="dt-btn print" onClick={() => exportToPDF(processedData, columns, title || "Export")} title="Print">
                        <Icon name="print" /><span>Print</span>
                      </button>
                    );
                    if (btn === "copy") return (
                      <button key="copy" className="dt-btn copy" onClick={handleCopy} title="Copy to clipboard">
                        <Icon name="copy" /><span>{copied ? "Copied!" : "Copy"}</span>
                      </button>
                    );
                    return null;
                  })}
                </>
              )}

              {/* Global search — right side */}
              <div className="dt-global-search-wrap">
                <span className="dt-search-icon"><Icon name="search" size={13} /></span>
                <input
                  type="text"
                  className="dt-global-search"
                  placeholder="Search all columns…"
                  value={globalSearch}
                  onChange={(e) => { setGlobalSearch(e.target.value); setPage(1); }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ─── Table ─── */}
        <div className={`dt-table-wrap ${loading ? "dt-loading-overlay" : ""}`}>
          {loading && (
            <div className="dt-spinner">
              <span className="dt-spin" style={{ color: "#6366f1" }}>
                <Icon name="spinner" size={32} />
              </span>
            </div>
          )}

          <table className="dt-table">
            <thead className={`dt-thead${stickyHeader ? " sticky" : ""}`}>
              {/* Main header row */}
              <tr>
                {selectable && (
                  <th className="dt-checkbox-cell" style={{ border: "1px solid #334155" }}>
                    <div
                      className={`dt-check-custom ${isAllSelected ? "checked" : isPartialSelected ? "partial" : ""}`}
                      onClick={toggleAll}
                      title="Select all on page"
                    >
                      {isAllSelected && <Icon name="check" size={11} />}
                      {isPartialSelected && !isAllSelected && <Icon name="minus" size={11} />}
                    </div>
                  </th>
                )}
                {columns.map((col) => {
                  return (
                    <th
                      key={col.key}
                      className={col.sortable !== false ? "sortable" : ""}
                      style={{ width: col.width || "auto", ...col.headerStyle }}
                      onClick={() => col.sortable !== false && handleSort(col.key)}
                      title={col.sortable !== false ? `Sort by ${col.label}` : ""}
                    >
                      <div className="dt-th-inner">
                        <span>{col.label}</span>
                        {col.sortable !== false && (
                          <span className={`dt-sort-icon ${sortKey === col.key ? "active" : ""}`}>
                            {sortIcon(col.key)}
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>

              {/* Column search row — shown if any column is searchable */}
              {columns.some((c) => c.searchable) && (
                <tr className="dt-col-search-row">
                  {selectable && <th />}
                  {columns.map((col) => (
                    <th key={col.key} style={{ textAlign: col.align || "left" }}>
                      <ColumnSearch
                        col={col}
                        value={colSearch[col.key] || ""}
                        onChange={handleColSearch}
                      />
                    </th>
                  ))}
                </tr>
              )}
            </thead>

            <tbody className="dt-tbody">
              {pageData.length === 0 ? (
                <tr className="empty">
                  <td colSpan={columns.length + (selectable ? 1 : 0)}>
                    {loading ? "Loading…" : emptyText}
                  </td>
                </tr>
              ) : (
                pageData.map((row, localIdx) => {
                  const absIdx = pageStart + localIdx;
                  const isSelected = selected.has(absIdx);
                  const isDraggable = !!onRowDragStart;
                  const isDragging = absIdx === draggingIndex;
                  const isDragOver = absIdx === dragOverIndex;
                  return (
                    <tr
                      key={absIdx}
                      className={[
                        striped ? "striped" : "",
                        hoverable ? "hoverable" : "",
                        isSelected ? "selected" : "",
                        onRowClick ? "clickable" : "",
                        isDraggable ? "dt-draggable" : "",
                        isDragging ? "dt-dragging" : "",
                        isDragOver ? "dt-drag-over" : "",
                      ].filter(Boolean).join(" ")}
                      onClick={() => onRowClick?.(row, absIdx)}
                      draggable={isDraggable}
                      onDragStart={isDraggable ? (e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(absIdx)); onRowDragStart(row, absIdx); } : undefined}
                      onDragEnter={onRowDragEnter ? (e) => { e.preventDefault(); onRowDragEnter(row, absIdx); } : undefined}
                      onDragOver={onRowDragOver ? (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; onRowDragOver(row, absIdx); } : undefined}
                      onDrop={onRowDrop ? (e) => { e.preventDefault(); onRowDrop(row, absIdx); } : undefined}
                      onDragEnd={onRowDragEnd ? () => onRowDragEnd(row, absIdx) : undefined}
                    >
                      {selectable && (
                        <td className="dt-checkbox-cell" onClick={(e) => { e.stopPropagation(); toggleRow(absIdx); }}>
                          <div className={`dt-check-custom ${isSelected ? "checked" : ""}`}>
                            {isSelected && <Icon name="check" size={11} />}
                          </div>
                        </td>
                      )}
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          style={{ textAlign: col.bodyAlign || col.align || "left", width: col.width || "auto", ...col.bodyStyle }}
                        >
                          {col.render ? col.render(row[col.key], row, absIdx) : (row[col.key] ?? "—")}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ─── Footer bar ─── */}
        <div className="dt-footer-bar">
          {/* Info text */}
          <div className="dt-info">
            {totalRows === 0 ? (
              emptyText
            ) : (
              <>
                Showing <strong>{String(entryStart)}</strong>–<strong>{String(entryEnd)}</strong> of{" "}
                <strong>{String(totalRows)}</strong> entries
                {globalSearch || Object.values(colSearch).some(Boolean)
                  ? ` (filtered from ${data.length} total)`
                  : ""}
              </>
            )}
          </div>

          {/* Pagination */}
          <div className="dt-pagination">
            <button className="dt-page-btn" disabled={safePage === 1} onClick={() => setPage(1)} title="First page">
              <Icon name="chevronFirst" />
            </button>
            <button className="dt-page-btn" disabled={safePage === 1} onClick={() => setPage((p) => p - 1)} title="Previous page">
              <Icon name="chevronLeft" />
            </button>

            {pageWindow[0] > 1 && (
              <>
                <button className="dt-page-btn" onClick={() => setPage(1)}>1</button>
                {pageWindow[0] > 2 && <span style={{ padding: "0 4px", color: "#94a3b8" }}>…</span>}
              </>
            )}
            {pageWindow.map((p) => (
              <button
                key={p}
                className={`dt-page-btn ${p === safePage ? "active" : ""}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
            {pageWindow[pageWindow.length - 1] < totalPages && (
              <>
                {pageWindow[pageWindow.length - 1] < totalPages - 1 && (
                  <span style={{ padding: "0 4px", color: "#94a3b8" }}>…</span>
                )}
                <button className="dt-page-btn" onClick={() => setPage(totalPages)}>{totalPages}</button>
              </>
            )}

            <button className="dt-page-btn" disabled={safePage === totalPages} onClick={() => setPage((p) => p + 1)} title="Next page">
              <Icon name="chevronRight" />
            </button>
            <button className="dt-page-btn" disabled={safePage === totalPages} onClick={() => setPage(totalPages)} title="Last page">
              <Icon name="chevronLast" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────
   DEMO — remove this when using as library
   Shows the component with rich sample data
───────────────────────────────────────────── */
export function DataTableDemo() {
  const statuses = ["Active", "Inactive", "Pending", "Suspended"];
  const departments = ["Engineering", "Sales", "Marketing", "HR", "Finance"];

  const sampleData = Array.from({ length: 87 }, (_, i) => ({
    id: i + 1,
    name: ["Alice Johnson", "Bob Smith", "Carol White", "David Lee", "Eva Brown",
      "Frank Miller", "Grace Wilson", "Henry Moore", "Isla Davis", "Jack Taylor"][i % 10],
    email: `user${i + 1}@example.com`,
    department: departments[i % departments.length],
    salary: Math.floor(40000 + Math.random() * 80000),
    status: statuses[i % statuses.length],
    joined: `${2018 + (i % 6)}-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
    score: Math.floor(60 + Math.random() * 40),
  }));

  const columns = [
    { key: "id", label: "#", width: 55, sortable: true, searchable: false },
    { key: "name", label: "Full Name", sortable: true, searchable: true },
    { key: "email", label: "Email", sortable: true, searchable: true },
    {
      key: "department", label: "Department", sortable: true,
      searchable: true, searchType: "select",
      searchOptions: departments.map((d) => ({ label: d, value: d })),
    },
    {
      key: "salary", label: "Salary", sortable: true, searchable: false, align: "right",
      render: (val) => (
        <span style={{ fontVariantNumeric: "tabular-nums" }}>
          ${val.toLocaleString()}
        </span>
      ),
    },
    {
      key: "status", label: "Status", sortable: true,
      searchable: true, searchType: "select",
      searchOptions: statuses.map((s) => ({ label: s, value: s })),
      render: (val) => {
        const colors = { Active: "#15803d", Inactive: "#6b7280", Pending: "#b45309", Suspended: "#dc2626" };
        const bgs = { Active: "#f0fdf4", Inactive: "#f9fafb", Pending: "#fffbeb", Suspended: "#fef2f2" };
        return (
          <span style={{
            display: "inline-block", padding: "2px 10px", borderRadius: 99,
            fontSize: 11, fontWeight: 600, letterSpacing: ".03em",
            color: colors[val], background: bgs[val],
            border: `1px solid ${colors[val]}30`,
          }}>
            {val}
          </span>
        );
      },
    },
    { key: "joined", label: "Joined Date", sortable: true, searchable: true },
    {
      key: "score", label: "Score", sortable: true, searchable: false, align: "center",
      render: (val) => (
        <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
          <div style={{ width: 60, height: 6, background: "#e2e8f0", borderRadius: 99, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 99,
              width: `${val}%`,
              background: val >= 80 ? "#16a34a" : val >= 60 ? "#ca8a04" : "#dc2626",
            }} />
          </div>
          <span style={{ fontSize: 12, color: "#64748b", minWidth: 28 }}>{val}%</span>
        </div>
      ),
    },
    // ── Actions column using render — buttons added directly via columns prop ──
    {
      key: "id",
      label: "Actions",
      sortable: false,
      searchable: false,
      align: "center",
      width: 140,
      render: (_val, row) => (
        <div style={{ display: "flex", gap: 5, justifyContent: "center" }}>
          <button
            onClick={(e) => { e.stopPropagation(); alert(`Edit: ${row.name}`); }}
            style={{
              padding: "3px 10px", fontSize: 11, fontWeight: 600, borderRadius: 5,
              border: "1px solid #6366f1", background: "#eef2ff", color: "#6366f1",
              cursor: "pointer",
            }}
          >Edit</button>
          <button
            onClick={(e) => { e.stopPropagation(); alert(`Delete: ${row.name}`); }}
            style={{
              padding: "3px 10px", fontSize: 11, fontWeight: 600, borderRadius: 5,
              border: "1px solid #ef4444", background: "#fef2f2", color: "#ef4444",
              cursor: "pointer",
            }}
          >Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: "#f1f5f9", minHeight: "100vh" }}>
      <DataTable
        columns={columns}
        data={sampleData}
        title="Employee Directory"
        pageSizeOptions={[10, 25, 50, 100]}
        defaultPageSize={10}
        showAllOption={true}               // ← "All" option at top of page-size select
        exportable={["csv", "excel", "pdf"]} // ← only show these 3 buttons (omit print & copy)
        striped={true}
        hoverable={true}
        selectable={true}
        stickyHeader={false}
        emptyText="No employees found."
        onRowClick={(row) => console.log("Row clicked:", row)}
        onRowSelect={(rows) => console.log("Selected:", rows.length, "rows")}
      />
    </div>
  );
}