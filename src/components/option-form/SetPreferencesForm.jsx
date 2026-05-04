import { useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Trash2, GripVertical, CheckCircle2, WifiOff } from 'lucide-react';
import DataTable from '../../components/base/DataTable';

// ─── Full-screen saving overlay (portal to document.body) ────────────────────
const FullScreenLoader = ({ visible }) => {
    if (!visible) return null;
    return createPortal(
        <>
            <style>{`
                @keyframes fsl-spin {
                    to { transform: rotate(360deg); }
                }
                @keyframes fsl-fade-in {
                    from { opacity: 0; }
                    to   { opacity: 1; }
                }
                @keyframes fsl-scale-in {
                    from { opacity: 0; transform: scale(0.88); }
                    to   { opacity: 1; transform: scale(1); }
                }
                .fsl-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 9999;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(15, 23, 42, 0.55);
                    backdrop-filter: blur(3px);
                    -webkit-backdrop-filter: blur(3px);
                    animation: fsl-fade-in 0.18s ease;
                }
                .fsl-card {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 18px;
                    padding: 36px 48px;
                    background: #ffffff;
                    border-radius: 16px;
                    box-shadow: 0 24px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.10);
                    animation: fsl-scale-in 0.22s cubic-bezier(0.34,1.56,0.64,1);
                    min-width: 220px;
                    text-align: center;
                }
                .fsl-ring-wrap {
                    position: relative;
                    width: 60px;
                    height: 60px;
                }
                .fsl-ring-bg {
                    position: absolute;
                    inset: 0;
                    border-radius: 50%;
                    border: 4px solid #e0e7ff;
                }
                .fsl-ring-spin {
                    position: absolute;
                    inset: 0;
                    border-radius: 50%;
                    border: 4px solid transparent;
                    border-top-color: #6366f1;
                    border-right-color: #6366f1;
                    animation: fsl-spin 0.75s linear infinite;
                }
                .fsl-dot {
                    position: absolute;
                    inset: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .fsl-dot-inner {
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    background: #6366f1;
                    opacity: 0.25;
                    animation: fsl-spin 1.5s ease-in-out infinite alternate;
                }
                .fsl-title {
                    font-family: poppins, sans-serif;
                    font-size: 15px;
                    font-weight: 700;
                    color: #1e293b;
                    letter-spacing: -0.01em;
                }
                .fsl-sub {
                    font-family: poppins, sans-serif;
                    font-size: 12px;
                    color: #94a3b8;
                    font-weight: 400;
                    margin-top: -10px;
                }
            `}</style>
            <div className="fsl-backdrop" aria-live="assertive" aria-label="Saving preferences">
                <div className="fsl-card" role="status">
                    <div className="fsl-ring-wrap">
                        <div className="fsl-ring-bg" />
                        <div className="fsl-ring-spin" />
                        <div className="fsl-dot">
                            <div className="fsl-dot-inner" />
                        </div>
                    </div>
                    <div>
                        <div className="fsl-title">Saving your order…</div>
                        <div className="fsl-sub">Please wait a moment</div>
                    </div>
                </div>
            </div>
        </>,
        document.body
    );
};

// ─── Preference order badge ───────────────────────────────────────────────────
const OrderBadge = ({ order }) => (
    <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 40, height: 40, borderRadius: '50%',
        fontSize: 18, fontWeight: 800,
        color: '#1d4ed8', background: '#eff6ff', border: '1.5px solid #1d4ed840',
        flexShrink: 0,
    }}>
        {order}
    </span>
);

// ─── Inline status badge (saved / error only — saving uses full-screen) ───────
const StatusBadge = ({ status }) => {
    if (status === 'idle' || status === 'saving') return null;
    const cfg = {
        saved: { icon: <CheckCircle2 style={{ width: 13, height: 13 }} />, label: 'Order saved', color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0' },
        error: { icon: <WifiOff style={{ width: 13, height: 13 }} />, label: 'Auto-save failed — use Save & Continue', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
    }[status];
    if (!cfg) return null;
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 10px', borderRadius: 99,
            fontSize: 12, fontWeight: 600,
            color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
            transition: 'all 0.2s',
        }}>
            {cfg.icon}
            {cfg.label}
        </span>
    );
};

// ─── Main form ────────────────────────────────────────────────────────────────
const SetPreferencesForm = ({
    preferenceList,
    onDelete,
    onReorder,
    isDeleting,
    deleteError,
    autoSaveStatus = 'idle',   // 'idle' | 'saving' | 'saved' | 'error'
    disabled = false,
}) => {
    const dragFromIdx = useRef(-1);
    const [draggingIndex, setDraggingIndex] = useState(-1);
    const [dragOverIndex, setDragOverIndex] = useState(-1);

    // ── Drag callbacks ────────────────────────────────────────────────────────
    const handleRowDragStart = useCallback((_row, absIdx) => {
        dragFromIdx.current = absIdx;
        setDraggingIndex(absIdx);
    }, []);

    const handleRowDragEnter = useCallback((_row, absIdx) => {
        if (absIdx !== dragFromIdx.current) setDragOverIndex(absIdx);
    }, []);

    const handleRowDragOver = useCallback(() => { }, []);

    const handleRowDrop = useCallback((_row, toIdx) => {
        const fromIdx = dragFromIdx.current;
        if (fromIdx === -1 || fromIdx === toIdx) return;

        const updated = [...preferenceList];
        const [moved] = updated.splice(fromIdx, 1);
        updated.splice(toIdx, 0, moved);

        onReorder(updated.map((item, i) => ({ ...item, preferenceNo: i + 1 })));
    }, [preferenceList, onReorder]);

    const handleRowDragEnd = useCallback(() => {
        dragFromIdx.current = -1;
        setDraggingIndex(-1);
        setDragOverIndex(-1);
    }, []);

    const getDistinctOptions = (data, key) =>
        [...new Set(data.map((row) => row[key]).filter(Boolean))]
            .sort()
            .map((val) => ({ label: val, value: val }));

    // ── Columns ───────────────────────────────────────────────────────────────
    const columns = [
        {
            key: 'preferenceNo',
            label: 'Preference',
            width: '5%',
            sortable: false,
            searchable: false,
            headerAlign: 'center',
            bodyAlign: 'center',
            headerStyle: { fontSize: 13, fontWeight: 700 },
            render: (val) => (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                    <OrderBadge order={val} />
                </div>
            ),
        },
        {
            key: 'instituteName',
            label: 'Institute Name',
            width: '45%',
            headerAlign: 'center',
            bodyAlign: 'left',
            headerStyle: { fontSize: 13, fontWeight: 700 },
            bodyStyle: { fontSize: 14, fontWeight: 500 },
            sortable: true,
            searchable: true,
        },
        {
            key: 'trade',
            label: 'Trade',
            width: '25%',
            headerAlign: 'center',
            bodyAlign: 'left',
            headerStyle: { fontSize: 13, fontWeight: 700 },
            bodyStyle: { fontSize: 14, fontWeight: 500 },
            sortable: true,
            searchable: true,
            searchType: 'select',
            searchOptions: getDistinctOptions(preferenceList, "trade"),
            render: (val, row) => (
                <span>
                    {val}
                    {row.imcNote && (
                        <span style={{ color: "#dc2626", marginLeft: 6 }}>
                            {row.imcNote}
                        </span>
                    )}
                </span>
            ),
        },
        {
            key: 'district',
            label: 'District',
            width: '15%',
            headerAlign: 'center',
            bodyAlign: 'left',
            headerStyle: { fontSize: 13, fontWeight: 700 },
            bodyStyle: { fontSize: 14, fontWeight: 500 },
            sortable: true,
            searchable: true,
            searchType: 'select',
            searchOptions: getDistinctOptions(preferenceList, "district"),
        },
        {
            key: 'instituteId',
            label: 'Action',
            width: '10%',
            sortable: false,
            searchable: false,
            headerAlign: 'center',
            bodyAlign: 'center',
            headerStyle: { fontSize: 13, fontWeight: 700 },
            render: (_val, row) => (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onDelete(row.instituteId, row.tradeId, row.isImc); }}
                        disabled={disabled || isDeleting}
                        draggable={false}
                        onDragStart={(e) => e.stopPropagation()}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 4,
                            padding: '4px 10px', fontSize: 13, fontWeight: 500,
                            borderRadius: 6, cursor: 'pointer',
                            border: '1px solid #dc2626',
                            background: '#fef2f2', color: '#dc2626',
                            whiteSpace: 'nowrap',
                            opacity: disabled || isDeleting ? 0.5 : 1,
                            transition: 'opacity 0.15s',
                        }}
                    >
                        <Trash2 style={{ width: 13, height: 13 }} />
                        Remove
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            {/* Full-screen overlay — only while saving */}
            <FullScreenLoader visible={autoSaveStatus === 'saving'} />

            <div className="px-4 py-4 md:py-5 space-y-4">
                {deleteError && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            {deleteError}
                        </p>
                    </div>
                )}

                {/* Drag hint + inline status badge (saved / error) */}
                {preferenceList.length > 1 && (
                    <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        flexWrap: 'wrap', gap: 8,
                        padding: '8px 12px', borderRadius: 8,
                        background: '#f5f3ff', border: '1px solid #ede9fe',
                    }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6d28d9', fontWeight: 500 }}>
                            <GripVertical style={{ width: 14, height: 14, flexShrink: 0 }} />
                            To reorder your Preferences, hold left key on mouse and drag the option up or down.
                        </span>
                        <StatusBadge status={autoSaveStatus} />
                    </div>
                )}

                <DataTable
                    columns={columns}
                    data={preferenceList}
                    loading={false}
                    striped
                    hoverable
                    defaultPageSize={Infinity}
                    showAllOption
                    pageSizeOptions={[10, 25, 50]}
                    emptyText="No preferences added yet. Go to Option Selection to add institutes."
                    exportable={false}
                    stickyHeader
                    onRowDragStart={handleRowDragStart}
                    onRowDragEnter={handleRowDragEnter}
                    onRowDragOver={handleRowDragOver}
                    onRowDrop={handleRowDrop}
                    onRowDragEnd={handleRowDragEnd}
                    draggingIndex={draggingIndex}
                    dragOverIndex={dragOverIndex}
                />
            </div>
        </>
    );
};

export default SetPreferencesForm;