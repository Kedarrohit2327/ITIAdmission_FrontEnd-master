import { useState, useEffect, useCallback } from 'react';
import * as LucideIcons from 'lucide-react';
import { Menu, X, ChevronRight, CheckCircle, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useUI } from '../../hooks/UIProvider';

const DESKTOP_BP = 768;

const useIsDesktop = () => {
    const [v, setV] = useState(
        () => typeof window !== 'undefined' && window.innerWidth >= DESKTOP_BP
    );
    useEffect(() => {
        const fn = () => setV(window.innerWidth >= DESKTOP_BP);
        window.addEventListener('resize', fn);
        return () => window.removeEventListener('resize', fn);
    }, []);
    return v;
};

// ── Skeleton ──────────────────────────────────────────────────────────────────
const Skeleton = ({ collapsed = false }) => (
    <div className={collapsed ? 'p-2 flex flex-col gap-1.25' : 'p-3 flex flex-col gap-1.25'}>
        {[...Array(9)].map((_, i) => (
            <div
                key={i}
                className={[
                    'rounded-md bg-[#1a6bb5]/[0.12] animate-[alf-sk_1.5s_ease-in-out_infinite]',
                    collapsed ? 'h-5.5' : 'h-7.5',
                ].join(' ')}
                style={{ opacity: 1 - i * 0.08, animationDelay: `${i * 0.08}s` }}
            />
        ))}
    </div>
);

// ── SidebarItem ───────────────────────────────────────────────────────────────
const SidebarItem = ({ step, idx, collapsed = false, status, onClickStep }) => {
    const isActive = status === 'active';
    const isDone = status === 'done';
    const isLocked = status === 'locked';
    const StepIcon = step.icon ? (LucideIcons[step.icon] ?? null) : null;

    // Collapsed: only badge (number / ✓), centered
    if (collapsed) {
        return (
            <button
                type="button"
                onClick={onClickStep}
                title={step.label}
                className={[
                    'w-full flex items-center justify-center py-2.25 border-none outline-none transition-[background] duration-140 relative',
                    idx === 0 ? 'border-t-0' : 'border-t border-t-[#1a6bb5]/[0.12]',
                    isActive
                        ? 'bg-[#1a6bb5]/[0.13]'
                        : isLocked
                            ? 'opacity-50 cursor-not-allowed bg-transparent'
                            : 'bg-transparent cursor-pointer hover:bg-[#1a6bb5]/[0.07]',
                ].join(' ')}
                style={{ fontFamily: 'inherit' }}
            >
                <span className={[
                    'absolute left-0 top-1 bottom-1 w-0.75 rounded-r-[3px] transition-[background] duration-140',
                    isActive ? 'bg-[#e8a020]' : isDone ? 'bg-[#22c55e]' : 'bg-transparent',
                ].join(' ')} />

                <span className={[
                    'w-5.5 h-5.5 rounded-full flex items-center justify-center text-[12px] font-extrabold transition-[background,box-shadow] duration-140',
                    isActive
                        ? 'bg-[#e8a020] text-white shadow-[0_0_0_3px_rgba(232,160,32,0.18)]'
                        : isDone
                            ? 'bg-[#22c55e] text-white shadow-[0_0_0_3px_rgba(34,197,94,0.18)]'
                            : 'bg-[#1a6bb5]/[0.15] text-[#1a4a8a]/80',
                ].join(' ')}>
                    {isDone ? '✓' : idx + 1}
                </span>
            </button>
        );
    }

    // Expanded: full row
    return (
        <button
            type="button"
            onClick={onClickStep}
            title={step.description || step.label}
            className={[
                'w-full flex items-center gap-2.25 py-2.25 pr-3 border-none outline-none text-left text-[14px] transition-[background,color] duration-140 relative',
                idx === 0 ? 'border-t-0' : 'border-t border-t-[#1a6bb5]/[0.12]',
                isActive
                    ? 'bg-[#1a6bb5]/[0.13] text-[#0d2a5e] font-bold'
                    : isDone
                        ? 'text-[#16a34a] font-semibold bg-transparent'
                        : isLocked
                            ? 'text-[#1a4a8a]/30 font-normal bg-transparent opacity-50 cursor-not-allowed'
                            : 'text-[#1a4a8a]/70 font-normal bg-transparent cursor-pointer hover:bg-[#1a6bb5]/[0.07]',
            ].join(' ')}
            style={{ fontFamily: 'inherit' }}
        >
            <span className={[
                'w-0.75 self-stretch shrink-0 rounded-r-[3px] transition-[background] duration-140',
                isActive ? 'bg-[#e8a020]' : isDone ? 'bg-[#22c55e]' : 'bg-transparent',
            ].join(' ')} />

            <span className={[
                'w-5.5 h-5.5 rounded-full shrink-0 flex items-center justify-center text-[12px] font-extrabold transition-[background,box-shadow] duration-140',
                isActive
                    ? 'bg-[#e8a020] text-white shadow-[0_0_0_3px_rgba(232,160,32,0.18)]'
                    : isDone
                        ? 'bg-[#22c55e] text-white shadow-[0_0_0_3px_rgba(34,197,94,0.18)]'
                        : 'bg-[#1a6bb5]/[0.15] text-[#1a4a8a]/80',
            ].join(' ')}>
                {isDone ? '✓' : idx + 1}
            </span>

            <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">
                {step.label}
            </span>

            {isActive && (
                <ChevronRight className="w-4 h-4 shrink-0 text-[#e8a020] mr-0.5" />
            )}
        </button>
    );
};

// ── SidebarFooterText ─────────────────────────────────────────────────────────
// Extracted to keep footer text logic in one place, using t() for all strings.
const SidebarFooterText = ({ isLoading, steps, completedSteps }) => {
    const { t } = useUI();
    const remaining = (steps.length - 1) - completedSteps.size;

    if (isLoading) return t('Layout_Footer_Loading');
    if (remaining > 0) return t('Layout_Footer_Remaining', { count: remaining });
    return t('Layout_Footer_AllDone');
};

// ── SidebarProgressLabel ──────────────────────────────────────────────────────
const SidebarProgressLabel = ({ isLoading, completedSteps, steps }) => {
    const { t } = useUI();
    if (isLoading) return '—';
    return t('Layout_Progress_Label', { completed: completedSteps.size, total: steps.length });
};

// ── SidebarPanel (mobile — always expanded) ───────────────────────────────────
const SidebarPanel = ({ steps, isLoading, error, progress, candidateName, completedSteps, getStatus, onClickStep }) => (
    <div className="w-59.5 h-full flex flex-col bg-[#ffffff] border-r border-[#b3d4f5] overflow-hidden">
        <div className="shrink-0 bg-linear-to-br from-[#c8e4ff] to-[#ddeeff] border-b border-[#a8ccee]/60">
            <div className="px-3 pt-2.5 pb-3">
                {candidateName && (
                    <div className="text-[12px] font-bold text-[#0d2a5e] mb-2.25 overflow-hidden text-ellipsis whitespace-nowrap">
                        {candidateName}
                    </div>
                )}
                <div className="h-1.25 bg-[#1a6bb5]/[0.18] rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full bg-linear-to-r from-[#e8a020] to-[#f5c540] shadow-[0_0_8px_rgba(232,160,32,0.55)] transition-[width] duration-600 ease-in-out"
                        style={{ width: isLoading ? '0%' : `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between mt-1.25">
                    <span className="text-[12px] text-[#1a4a8a]/70">
                        <SidebarProgressLabel isLoading={isLoading} completedSteps={completedSteps} steps={steps} />
                    </span>
                    <span className="text-[12px] font-extrabold text-[#c47a10]">
                        {isLoading ? '…' : `${progress}%`}
                    </span>
                </div>
            </div>
        </div>

        <div className="alf-steps flex-1 overflow-y-auto overflow-x-hidden">
            {isLoading
                ? <Skeleton />
                : error
                    ? <div className="px-4 py-3.5 text-[11px] text-red-500 leading-relaxed">{error}</div>
                    : steps.map((step, idx) => (
                        <SidebarItem
                            key={step.pageCode || step.linkId || idx}
                            step={step}
                            idx={idx}
                            collapsed={false}
                            status={getStatus(step, idx)}
                            onClickStep={() => onClickStep(step, idx)}
                        />
                    ))
            }
        </div>

        <div className="shrink-0 px-3.5 py-2 bg-[#b3d4f5]/[0.45] border-t border-[#a8ccee]/60 flex items-center gap-1.75">
            <CheckCircle className="w-4 h-4 text-[#16a34a] shrink-0" />
            <span className="text-[12px] text-[#1a4a8a]/70">
                <SidebarFooterText isLoading={isLoading} steps={steps} completedSteps={completedSteps} />
            </span>
        </div>
    </div>
);

// ── DesktopSidebar ────────────────────────────────────────────────────────────
const DesktopSidebar = ({ steps, isLoading, error, progress, candidateName, completedSteps, expanded, onExpand, onCollapse, getStatus, onClickStep }) => {
    const { t } = useUI();

    return (
        <div className="h-full flex flex-col bg-[#ffffff] border-r border-[#b3d4f5] overflow-hidden">

            {/* Header */}
            <div className="shrink-0 bg-linear-to-br from-[#c8e4ff] to-[#ddeeff] border-b border-[#a8ccee]/60">
                {expanded ? (
                    <div className="px-3 pt-2.5 pb-3">
                        {/* Top row: name + collapse button */}
                        <div className="flex items-center gap-2 mb-2.25">
                            {candidateName && (
                                <div className="text-[13px] font-bold text-[#0d2a5e] overflow-hidden text-ellipsis whitespace-nowrap flex-1 min-w-0">
                                    {candidateName}
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={onCollapse}
                                title={t('Layout_Sidebar_Collapse')}
                                className="shrink-0 flex items-center justify-center w-6 h-6 rounded-[5px] bg-[#1a6bb5]/[0.12] hover:bg-[#1a6bb5]/[0.25] text-[#1a4a8a]/60 hover:text-[#0d2a5e] transition-[background,color] duration-140 border-none cursor-pointer ml-auto"
                            >
                                <PanelLeftClose className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Progress bar */}
                        <div className="h-1.25 bg-[#1a6bb5]/[0.18] rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full bg-linear-to-r from-[#e8a020] to-[#f5c540] shadow-[0_0_8px_rgba(232,160,32,0.55)] transition-[width] duration-600 ease-in-out"
                                style={{ width: isLoading ? '0%' : `${progress}%` }}
                            />
                        </div>
                        <div className="flex justify-between mt-1.25">
                            <span className="text-[13px] text-[#1a4a8a]/70">
                                <SidebarProgressLabel isLoading={isLoading} completedSteps={completedSteps} steps={steps} />
                            </span>
                            <span className="text-[13px] font-extrabold text-[#c47a10]">
                                {isLoading ? '…' : `${progress}%`}
                            </span>
                        </div>
                    </div>
                ) : (
                    /* Collapsed header: just the expand button */
                    <div className="flex items-center justify-center py-2.5">
                        <button
                            type="button"
                            onClick={onExpand}
                            title={t('Layout_Sidebar_Expand')}
                            className="flex items-center justify-center w-6 h-6 rounded-[5px] bg-[#1a6bb5]/[0.12] hover:bg-[#1a6bb5]/[0.25] text-[#1a4a8a]/60 hover:text-[#0d2a5e] transition-[background,color] duration-140 border-none cursor-pointer"
                        >
                            <PanelLeftOpen className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>

            {/* Steps list */}
            <div className="alf-steps flex-1 overflow-y-auto overflow-x-hidden">
                {isLoading
                    ? <Skeleton collapsed={!expanded} />
                    : error && expanded
                        ? <div className="px-4 py-3.5 text-[11px] text-red-500 leading-relaxed">{error}</div>
                        : steps.map((step, idx) => (
                            <SidebarItem
                                key={step.pageCode || step.linkId || idx}
                                step={step}
                                idx={idx}
                                collapsed={!expanded}
                                status={getStatus(step, idx)}
                                onClickStep={() => onClickStep(step, idx)}
                            />
                        ))
                }
            </div>

            {/* Footer */}
            <div className={[
                'shrink-0 bg-[#b3d4f5]/[0.45] border-t border-[#a8ccee]/60 flex items-center',
                expanded ? 'px-3.5 py-2 gap-1.75' : 'justify-center py-2',
            ].join(' ')}>
                <CheckCircle className="w-4 h-4 text-[#16a34a] shrink-0" />
                {expanded && (
                    <span className="text-[13px] text-[#1a4a8a]/70 whitespace-nowrap overflow-hidden text-ellipsis">
                        <SidebarFooterText isLoading={isLoading} steps={steps} completedSteps={completedSteps} />
                    </span>
                )}
            </div>
        </div>
    );
};

// ── CandidateApplicationFormLayout ────────────────────────────────────────────
const CandidateApplicationFormLayout = ({
    steps = [],
    currentStep = '',
    completedSteps = new Set(),
    onStepClick,
    children,
    candidateName = '',
    progress = 0,
    isLoading = false,
    error = '',
}) => {
    const { t } = useUI();
    const isDesktop = useIsDesktop();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [sidebarExpanded, setSidebarExpanded] = useState(() => {
        try {
            const saved = localStorage.getItem('alf-sidebar-expanded');
            return saved !== null ? saved === 'true' : false;
        } catch {
            return false;
        }
    });

    const handleSidebarExpand = useCallback(() => {
        setSidebarExpanded(true);
        try { localStorage.setItem('alf-sidebar-expanded', 'true'); } catch { }
    }, []);

    const handleSidebarCollapse = useCallback(() => {
        setSidebarExpanded(false);
        try { localStorage.setItem('alf-sidebar-expanded', 'false'); } catch { }
    }, []);

    useEffect(() => { if (isDesktop) setDrawerOpen(false); }, [isDesktop]);

    const currentIdx = steps.findIndex((s) => s.pageCode === currentStep);
    const currentLabel = steps[currentIdx]?.label ?? '';

    const getStatus = useCallback((step, idx) => {
        if (step.pageCode === currentStep) return 'active';
        if (completedSteps.has(step.pageCode)) return 'done';

        const maxReachableIdx = steps.reduce((max, s, i) =>
            completedSteps.has(s.pageCode) ? Math.max(max, i + 1) : max, 0
        );

        if (idx > maxReachableIdx) return 'locked';
        return 'accessible';
    }, [currentStep, completedSteps, steps]);

    const handleStepClick = useCallback((step, idx) => {
        if (getStatus(step, idx) === 'locked') return;
        setDrawerOpen(false);
        onStepClick?.(step);
    }, [getStatus, onStepClick]);

    const sharedProps = { steps, isLoading, error, progress, candidateName, completedSteps, getStatus, onClickStep: handleStepClick };

    return (
        <div>
            <style>{`
                @keyframes alf-sk {
                    0%,100% { opacity: 0.85 }
                    50%     { opacity: 0.15 }
                }
                .alf-steps::-webkit-scrollbar        { width: 4px; }
                .alf-steps::-webkit-scrollbar-track  { background: transparent; }
                .alf-steps::-webkit-scrollbar-thumb  { background: rgba(26,107,181,0.25); border-radius: 4px; }
                .alf-steps::-webkit-scrollbar-thumb:hover { background: rgba(26,107,181,0.45); }
            `}</style>

            {/* ══ MOBILE ══ */}
            {!isDesktop && (
                <>
                    <div className="flex items-center gap-2.5 h-13 px-3.5 bg-[#c8e4ff] sticky top-0 z-40 shrink-0 shadow-[0_2px_14px_rgba(26,107,181,0.18)] border-b-2 border-[#e8a020]">
                        <button
                            type="button"
                            onClick={() => setDrawerOpen((v) => !v)}
                            className="border-none rounded-[7px] p-[6px_8px] bg-[#1a6bb5]/[0.15] text-[#0d2a5e] cursor-pointer flex items-center justify-center shrink-0"
                        >
                            {drawerOpen ? <X className="w-4.25 h-4.25" /> : <Menu className="w-4.25 h-4.25" />}
                        </button>

                        <img
                            src="/MSBSVETLogo.jpg"
                            alt=""
                            className="w-7.5 h-7.5 object-contain bg-white rounded-sm p-0.5 shrink-0"
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />

                        <div className="flex-1 min-w-0">
                            <div className="text-[#1a4a8a]/70 text-[11px] font-bold tracking-widest uppercase">
                                {isLoading
                                    ? t('Layout_Mobile_Loading')
                                    : currentIdx >= 0
                                        ? t('Layout_Mobile_StepOf', { current: currentIdx + 1, total: steps.length - 1 })
                                        : t('Layout_Mobile_TotalSteps', { total: steps.length - 1 })}
                            </div>
                            <div className="text-[#0d2a5e] text-[15px] font-bold overflow-hidden text-ellipsis whitespace-nowrap">
                                {isLoading ? t('Layout_Mobile_PleaseWait') : currentLabel}
                            </div>
                        </div>

                        <div className="shrink-0 bg-[rgba(232,160,32,0.18)] border border-[#e8a020] rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-[#c47a10]">
                            {isLoading ? '…' : `${progress}%`}
                        </div>
                    </div>

                    {drawerOpen && (
                        <div
                            onClick={() => setDrawerOpen(false)}
                            className="fixed inset-0 bg-black/52 z-45 backdrop-blur-[2px]"
                        />
                    )}

                    <div
                        className="fixed top-0 left-0 bottom-0 z-50 transition-transform duration-260 ease-in-out"
                        style={{
                            transform: drawerOpen ? 'translateX(0)' : 'translateX(-262px)',
                            boxShadow: drawerOpen ? '10px 0 36px rgba(0,0,0,0.45)' : 'none',
                        }}
                    >
                        <SidebarPanel {...sharedProps} />
                    </div>

                    <main
                        className="p-1 min-h-[calc(100vh-52px)]"
                        style={{ background: 'linear-gradient(160deg, #f2f5ff 0%, #eaf0fb 100%)' }}
                    >
                        {children}
                    </main>
                </>
            )}

            {/* ══ DESKTOP ══ */}
            {isDesktop && (
                <div className="flex items-start">
                    <div
                        className="shrink-0 sticky top-0 h-screen transition-[width] duration-260 ease-in-out"
                        style={{ width: sidebarExpanded ? 300 : 50 }}
                    >
                        <DesktopSidebar
                            {...sharedProps}
                            expanded={sidebarExpanded}
                            onExpand={handleSidebarExpand}
                            onCollapse={handleSidebarCollapse}
                        />
                    </div>

                    <main
                        className="flex-1 min-w-0 p-1"
                        style={{ background: 'linear-gradient(160deg, #f2f5ff 0%, #eaf0fb 100%)' }}
                    >
                        {children}
                    </main>
                </div>
            )}
        </div>
    );
};

export default CandidateApplicationFormLayout;