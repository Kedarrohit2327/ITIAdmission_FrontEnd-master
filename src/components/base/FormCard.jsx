// SIZE prop
//  size   maxWidth   use-case
//  ─────  ────────   ────────────────────────────────────────
//  'sm'   480 px     Dialogs, quick forms
//  'md'   640 px     Narrow single-column forms
//  'lg'   860 px     Two-column forms
//  'xl'   1080 px    Wide multi-column forms
//  'full' 100%       Full content-area width  (default)

// THEME prop
//  All keys are optional; unset keys fall back to amber/charcoal defaults.
//  Theme colors are applied via inline style (dynamic — cannot be Tailwind).

// PROPS
//  title        string           Card heading                     (required)
//  subtitle     string           Small line under title           (optional)
//  stepLabel    string           e.g. "STEP 2 / 19"              (optional)
//  icon         LucideComponent  Icon in header badge             (optional)
//  logo         string           Image src (replaces icon)        (optional)
//  isLoading    bool             Pulses "Loading…" in header      (default false)
//  loadingText  string           Text while loading               (default "Loading…")
//  onBack       function         Shows Back button; omit to hide  (optional)
//  backLabel    string           Back button label                (default "Back")
//  saveLabel    string           Save button label                (default "Save & Continue")
//  isSaving     bool             Spinner on save button           (default false)
//  saveDisabled bool             Disable save button              (default false)
//  showHint     bool             Show "* required" hint           (default true)
//  size         string           'sm'|'md'|'lg'|'xl'|'full'      (default 'full')
//  theme        object           Color overrides (see above)      (optional)
//  extraAction  object           Optional secondary footer button (optional)
//               { label, onClick, disabled, variant }
//               variant: 'warning' | 'default'
//  className    string           Extra classes on wrapper         (optional)
//  style        object           Extra styles on wrapper          (optional)
//  children     ReactNode        Form body content                (required)

import { useState, useEffect } from 'react';
import { ShieldCheck, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { useUI } from '../../hooks/UIProvider';

// ─── Breakpoint hook ──────────────────────────────────────────────────────────
const useIsMobile = (bp = 640) => {
    const [mobile, setMobile] = useState(
        () => typeof window !== 'undefined' && window.innerWidth < bp
    );
    useEffect(() => {
        const fn = () => setMobile(window.innerWidth < bp);
        window.addEventListener('resize', fn);
        return () => window.removeEventListener('resize', fn);
    }, [bp]);
    return mobile;
};

// ─── Size map → Tailwind max-width classes ────────────────────────────────────
const SIZE_CLASS = {
    sm: 'max-w-[480px] mx-auto',
    md: 'max-w-[640px] mx-auto',
    lg: 'max-w-[860px] mx-auto',
    xl: 'max-w-[1080px] mx-auto',
    full: 'max-w-full',
};

// ─── Default theme ────────────────────────────────────────────────────────────
const DEFAULT_THEME = {
    headerFrom: '#1d4ed8',
    headerMid: '#3730a3',
    headerTo: '#4f46e5',
    footerBg: '#f0f2f5',
    footerBorder: '#3730a3',
    saveBtnFrom: '#1d4ed8',
    saveBtnTo: '#4f46e5',
    saveBtnColor: '#ffffff',
    accentStar: '#ef4444',
};

// ─── Spinner ──────────────────────────────────────────────────────────────────
const Spinner = ({ color = '#fff' }) => (
    <span
        className="w-3.5 h-3.5 rounded-full border-2 border-white/30 inline-block shrink-0 animate-[fc-spin_0.7s_linear_infinite]"
        style={{ borderTopColor: color }}
    />
);

// ─── FormCard ─────────────────────────────────────────────────────────────────
const FormCard = ({
    title,
    subtitle = '',
    stepLabel = '',
    icon: Icon = null,
    logo = '',
    isLoading = false,
    loadingText,
    onBack = null,
    backLabel,
    saveLabel,
    isSaving = false,
    saveDisabled = false,
    showHint = true,
    showFooter = true,
    showSave = true,
    size = 'full',
    theme = {},
    extraAction = null,
    className = '',
    style = {},
    children,
}) => {
    const { t } = useUI();

    // ── Translated defaults (only used when caller doesn't pass a value) ───────
    const resolvedTitle = title ?? t('FormCard_Default_Title');
    const resolvedLoadingText = loadingText ?? t('FormCard_Default_LoadingText');
    const resolvedBackLabel = backLabel ?? t('FormCard_Default_BackLabel');
    const resolvedSaveLabel = saveLabel ?? t('FormCard_Default_SaveLabel');

    const isMobile = useIsMobile(640);
    const T = { ...DEFAULT_THEME, ...theme };
    const isDisabled = isSaving || saveDisabled;

    const headerGradient = T.headerMid
        ? `linear-gradient(120deg, ${T.headerFrom} 0%, ${T.headerMid} 45%, ${T.headerTo} 100%)`
        : `linear-gradient(120deg, ${T.headerFrom} 0%, ${T.headerTo} 100%)`;

    const saveBtnBg = `linear-gradient(135deg, ${T.saveBtnFrom} 0%, ${T.saveBtnTo} 100%)`;

    return (
        <>
            <style>{`
                @keyframes fc-spin  { to { transform: rotate(360deg) } }
                @keyframes fc-pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
            `}</style>

            {/* Outer centering wrapper */}
            <div className={size !== 'full' ? 'w-full flex items-start justify-center p-1' : 'p-1'}>
                <div className={`w-full ${SIZE_CLASS[size] ?? 'max-w-full'}`}>

                    {/* Card shell */}
                    <div
                        className={`rounded-[10px] overflow-hidden border border-[#e4e1d9] shadow-[0_2px_12px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.05)] flex flex-col ${className}`}
                        style={style}
                    >
                        {/* Header */}
                        <div
                            className={`flex items-center relative overflow-hidden shrink-0 ${isMobile ? 'px-3 py-2.5 gap-2' : 'px-4 py-2.75 gap-2.5'}`}
                            style={{ background: headerGradient }}
                        >
                            {/* Decorative ring — desktop only */}
                            {!isMobile && (
                                <div className="absolute -right-7 -top-7 w-25 h-25 rounded-full border-16 border-white/8 pointer-events-none" />
                            )}

                            {/* Logo or Icon badge */}
                            {(logo || Icon) && (
                                <div
                                    className={`flex items-center justify-center shrink-0 overflow-hidden border border-white/[0.28] shadow-[0_2px_6px_rgba(0,0,0,0.15)] ${isMobile ? 'w-8 h-8 rounded-lg' : 'w-9.5 h-9.5 rounded-[9px]'
                                        } ${logo ? 'bg-white p-0.5' : 'bg-white/18 p-0'}`}
                                >
                                    {logo
                                        ? <img
                                            src={logo}
                                            alt=""
                                            className="w-full h-full object-contain"
                                            onError={(e) => { e.target.style.display = 'none'; }}
                                        />
                                        : <Icon className={isMobile ? 'w-4 h-4 text-white' : 'w-4.5 h-4.5 text-white'} />
                                    }
                                </div>
                            )}

                            {/* Title + subtitle */}
                            <div className="flex-1 min-w-0">
                                <div className={`font-bold text-white tracking-[-0.02em] leading-[1.2] [text-shadow:0_1px_3px_rgba(0,0,0,0.18)] overflow-hidden text-ellipsis whitespace-nowrap py-0.5 ${isMobile ? 'text-[15px]' : 'text-[18px]'}`}>
                                    {isLoading ? resolvedLoadingText : resolvedTitle}
                                </div>
                                {subtitle && !isLoading && (
                                    <div className={`mt-0.5 leading-[1.3] text-white/72 ${isMobile
                                        ? 'text-[12px] whitespace-normal overflow-visible'
                                        : 'text-[13px] whitespace-nowrap overflow-hidden text-ellipsis'
                                        }`}>
                                        {subtitle}
                                    </div>
                                )}
                            </div>

                            {/* Step pill — desktop only */}
                            {stepLabel && !isMobile && (
                                <div className="shrink-0 px-2.5 py-0.75 rounded-full bg-white/20 border border-white/32 text-[13px] font-extrabold text-white tracking-[0.06em] whitespace-nowrap">
                                    {stepLabel}
                                </div>
                            )}

                            {/* Loading pulse — desktop only */}
                            {isLoading && !isMobile && (
                                <span className="text-[10px] text-white/70 italic shrink-0 whitespace-nowrap animate-[fc-pulse_1.4s_ease-in-out_infinite]">
                                    {resolvedLoadingText}
                                </span>
                            )}
                        </div>

                        {/* Body */}
                        <div className="bg-white">
                            {children}
                        </div>

                        {/* Footer */}
                        {showFooter && (
                            <div
                                className={`shrink-0 border-t-[3px] flex ${isMobile
                                    ? 'flex-col-reverse items-stretch gap-2 px-3 py-2.5'
                                    : 'flex-row items-center justify-between gap-3 px-4 py-2.75'
                                    }`}
                                style={{ background: T.footerBg, borderTopColor: T.footerBorder }}
                            >
                                {/* Left: Back button + hint */}
                                <div className={`flex items-center gap-2 ${isMobile && onBack ? 'w-full' : 'w-auto'}`}>

                                    {/* Back button */}
                                    {onBack && (
                                        <button
                                            type="button"
                                            onClick={onBack}
                                            disabled={isSaving}
                                            className={`inline-flex items-center justify-center gap-1.25 rounded-[7px] border border-black/18 bg-black/8 text-black/75 font-semibold transition-[background,color] duration-150 whitespace-nowrap hover:bg-black/[0.14] hover:text-black ${isSaving ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                                                } ${isMobile ? 'w-full py-1.25 text-[14px]' : 'py-1.75 px-3.5 text-[16px]'}`}
                                            style={{ fontFamily: 'inherit' }}
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                            {resolvedBackLabel}
                                        </button>
                                    )}

                                    {/* Required hint — desktop only */}
                                    {showHint && !isMobile && (
                                        <div className="flex items-center gap-1.25">
                                            <ShieldCheck className="w-5 h-5 text-green-400 shrink-0" />
                                            <span className="text-[15px] text-black/75 whitespace-nowrap">
                                                {t('FormCard_HintText')}{' '}
                                                <span className="font-bold" style={{ color: T.accentStar }}>*</span>
                                                {' '}{t('FormCard_HintRequired')}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Right: extraAction + Save */}
                                <div className={`flex items-center gap-2 ${isMobile ? 'w-full flex-col-reverse' : ''}`}>

                                    {/* Extra action button (e.g. "Skip this step") */}
                                    {extraAction && (
                                        <button
                                            type="button"
                                            onClick={extraAction.onClick}
                                            disabled={extraAction.disabled || isSaving}
                                            className={`inline-flex items-center justify-center gap-1.25 rounded-[7px] border font-semibold tracking-[-0.01em] transition-[background,color,opacity] duration-150 whitespace-nowrap ${extraAction.disabled || isSaving
                                                ? 'opacity-40 cursor-not-allowed'
                                                : 'cursor-pointer'
                                                } ${isMobile ? 'w-full py-1.25 text-[14px]' : 'py-1.75 px-3.5 text-[16px]'} ${extraAction.variant === 'warning'
                                                    ? 'border-red-400/60 bg-red-400/15 text-red-600 hover:bg-red-400/25 hover:text-red-700'
                                                    : 'border-red/18 bg-red/8 text-red/75 hover:bg-red/[0.14] hover:text-red'
                                                }`}
                                            style={{ fontFamily: 'inherit' }}
                                        >
                                            {extraAction.label}
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    )}

                                    {/* Save button */}
                                    {showSave && (
                                        <button
                                            type="submit"
                                            disabled={isDisabled}
                                            className={`inline-flex items-center justify-center gap-1.75 rounded-lg border-none font-bold tracking-[-0.01em] transition-all duration-160 ease-in-out whitespace-nowrap ${isDisabled
                                                ? 'bg-white/25 text-white/40 cursor-not-allowed shadow-none'
                                                : 'cursor-pointer shadow-[0_3px_12px_rgba(0,0,0,0.25)] hover:-translate-y-px hover:shadow-[0_5px_18px_rgba(0,0,0,0.35)]'
                                                } ${isMobile ? 'w-full py-2.25 text-[14px]' : 'py-2 px-5 text-[16px]'}`}
                                            style={{
                                                background: isDisabled ? 'rgba(128,128,128,0.25)' : saveBtnBg,
                                                color: isDisabled ? 'rgba(255,255,255,0.40)' : T.saveBtnColor,
                                                textShadow: isDisabled ? 'none' : '0 1px 2px rgba(0,0,0,0.20)',
                                                fontFamily: 'inherit',
                                            }}
                                        >
                                            {isSaving ? (
                                                <>
                                                    <Spinner color={T.saveBtnColor} />
                                                    {t('FormCard_Saving')}
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-5 h-5" />
                                                    {resolvedSaveLabel}
                                                    <ChevronRight className="w-5 h-5" />
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default FormCard;