import { useEffect, useState } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import Button from './Button';

/**
 * AlertBox — generalized alert / notification dialog
 *
 * ── Existing props (unchanged) ───────────────────────────────────────────────
 * @param {boolean}  show             Controls visibility
 * @param {function} onClose          Callback when alert is closed
 * @param {string}   title            Alert title
 * @param {string}   message          Alert message (plain text, shown in body)
 * @param {string}   type             'success' | 'error' | 'warning' | 'info'
 * @param {boolean}  autoClose        Auto-close after duration
 * @param {number}   duration         Auto-close duration in ms (default: 3000)
 * @param {boolean}  showCloseButton  Show × button in header (default: true)
 * @param {string}   className        Extra classes on the dialog card
 *
 * ── New props ─────────────────────────────────────────────────────────────────
 * @param {string}          subtitle        Small subtitle line below title in header
 * @param {React.ReactNode} children        Rich body content (replaces plain message)
 * @param {string}          actionText      Label for the primary action button (default: 'Got it')
 * @param {function}        onAction        Custom callback for primary button (defaults to onClose)
 * @param {boolean}         actionFullWidth Make the action button full width
 * @param {string}          size            'sm' | 'md' | 'lg' | 'xl'  (default: 'md')
 * @param {boolean}         closeOnBackdrop Click backdrop to close (default: true)
 * @param {React.ElementType} customIcon   Override default type icon
 * @param {boolean}          showIcon     Show animated icon in body (default: false)
 * @param {boolean}          showHeader   Show the header section (default: true)
 * @param {boolean}          showFooter   Show the footer / action button section (default: true)
 */
const AlertBox = ({
    // ── existing ──
    show = false,
    onClose,
    title,
    message,
    type = 'info',
    autoClose = false,
    duration = 3000,
    showCloseButton = true,
    className = '',
    // ── new ──
    subtitle,
    children,
    actionText = 'Got it',
    onAction,
    actionFullWidth = false,
    size = 'md',
    closeOnBackdrop = true,
    customIcon,
    showIcon = false,
    showHeader = true,
    showFooter = true,
}) => {
    const [isClosing, setIsClosing] = useState(false);
    const [progress, setProgress] = useState(100);

    // ── Auto-close timer ──────────────────────────────────────────────────────
    useEffect(() => {
        if (show && autoClose && duration > 0) {
            const startTime = Date.now();
            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
                setProgress(remaining);
                if (remaining === 0) {
                    clearInterval(interval);
                    handleClose();
                }
            }, 50);
            return () => clearInterval(interval);
        }
    }, [show, autoClose, duration]);

    // ── Reset when shown ──────────────────────────────────────────────────────
    useEffect(() => {
        if (show) {
            setIsClosing(false);
            setProgress(100);
        }
    }, [show]);

    // ── Prevent body scroll ───────────────────────────────────────────────────
    useEffect(() => {
        if (show) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [show]);

    // ── Escape key ────────────────────────────────────────────────────────────
    useEffect(() => {
        const handleEscape = (e) => { if (e.key === 'Escape' && show) handleClose(); };
        if (show) document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [show]);

    const handleClose = () => {
        if (isClosing) return;
        setIsClosing(true);
        setTimeout(() => { if (onClose) onClose(); }, 300);
    };

    const handleAction = () => {
        if (onAction) onAction();
        else handleClose();
    };

    if (!show && !isClosing) return null;

    // ── Type config ───────────────────────────────────────────────────────────
    const config = {
        success: {
            icon: CheckCircle,
            bgGradient: 'from-emerald-500 to-teal-600',
            iconColor: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
            btnGradient: 'from-emerald-500 to-teal-600',
        },
        error: {
            icon: AlertCircle,
            bgGradient: 'from-red-500 to-rose-600',
            headerBg: 'bg-red-50 border-b border-red-100',
            iconColor: 'text-red-600',
            iconBg: 'bg-red-100',
            titleColor: 'text-red-700',
            subtitleColor: 'text-red-400',
            closeColor: 'text-red-400 hover:text-red-600 hover:bg-red-100',
            bgColor: 'bg-red-50',
            btnClass: 'bg-red-600 hover:bg-red-700 text-white',
        },
        warning: {
            icon: AlertTriangle,
            bgGradient: 'from-amber-500 to-orange-600',
            iconColor: 'text-amber-600',
            bgColor: 'bg-amber-50',
            btnGradient: 'from-amber-500 to-orange-600',
        },
        info: {
            icon: Info,
            bgGradient: 'from-blue-500 to-indigo-600',
            iconColor: 'text-blue-600',
            bgColor: 'bg-blue-50',
            btnGradient: 'from-blue-500 to-indigo-600',
        },
    };

    const { icon: DefaultIcon, bgGradient, headerBg, iconColor, iconBg, titleColor, subtitleColor, closeColor, bgColor, btnGradient, btnClass } = config[type] ?? config.info;
    const Icon = customIcon || DefaultIcon;

    const sizeClasses = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl' };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-9998 transition-opacity duration-300 ${isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                onClick={closeOnBackdrop ? handleClose : undefined}
            />

            {/* Dialog */}
            <div className="fixed inset-0 flex items-center justify-center p-4 z-9999 pointer-events-none">
                <div
                    className={`relative w-full ${sizeClasses[size] ?? sizeClasses.md} max-h-[90vh] bg-white rounded-2xl shadow-2xl pointer-events-auto flex flex-col transform transition-all duration-300 ${isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'} ${className}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* ── Header ── */}
                    {showHeader && (() => {
                        const isErrorType = type === 'error';
                        const headerClass = isErrorType
                            ? `${headerBg ?? 'bg-red-50 border-b border-red-100'} rounded-t-2xl shrink-0`
                            : `relative rounded-t-2xl bg-gradient-to-r ${bgGradient} overflow-hidden shrink-0`;
                        const titleClass = isErrorType ? `text-base font-bold ${titleColor ?? 'text-red-700'} leading-tight truncate` : 'text-base font-bold text-white leading-tight truncate';
                        const subtitleClass = isErrorType ? `text-xs ${subtitleColor ?? 'text-red-400'} mt-0.5 truncate` : 'text-xs text-white/70 mt-0.5 truncate';
                        const iconBgClass = isErrorType ? (iconBg ?? 'bg-red-100') : bgColor;
                        const closeBtnClass = isErrorType
                            ? `shrink-0 w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${closeColor ?? 'text-red-400 hover:text-red-600 hover:bg-red-100'}`
                            : 'shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/15 transition-colors';
                        return (
                            <div className={headerClass}>
                                {!isErrorType && autoClose && (
                                    <div
                                        className="absolute bottom-0 left-0 h-1 bg-white/40 transition-all duration-100 ease-linear origin-left"
                                        style={{ width: `${progress}%` }}
                                    />
                                )}
                                <div className="flex items-center justify-between gap-3 px-4 py-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl ${iconBgClass} flex items-center justify-center shrink-0`}>
                                            <Icon className={`w-5 h-5 ${iconColor}`} />
                                        </div>
                                        <div className="min-w-0">
                                            {title && <h3 className={titleClass}>{title}</h3>}
                                            {subtitle && <p className={subtitleClass}>{subtitle}</p>}
                                        </div>
                                    </div>
                                    {showCloseButton && (
                                        <button type="button" onClick={handleClose} className={closeBtnClass} aria-label="Close">
                                            <X className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })()}

                    {/* ── Body (scrollable) ── */}
                    <div className="px-6 py-5 overflow-y-auto flex-1">
                        {/* Animated icon ring — configurable via showIcon */}
                        {showIcon && (
                            <div className="flex justify-center mb-4">
                                <div className="relative">
                                    <div className={`absolute inset-0 rounded-full ${bgColor} animate-ping opacity-75`} />
                                    <div className={`relative w-12 h-12 md:w-14 md:h-14 rounded-full ${bgColor} ring-4 ring-current/20 flex items-center justify-center`}>
                                        <Icon className={`w-7 h-7 md:w-8 md:h-8 ${iconColor}`} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Rich children content */}
                        {children}

                        {/* Plain message fallback */}
                        {!children && message && (
                            <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
                        )}
                    </div>

                    {/* ── Footer ── */}
                    {showFooter && !autoClose && (
                        <div className={`px-6 pb-5 shrink-0 ${(children || message) ? 'border-t border-gray-100 pt-4' : ''}`}>
                            <button
                                type="button"
                                onClick={handleAction}
                                className={`${actionFullWidth ? 'w-full' : 'ml-auto flex'} px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity ${type === 'error' ? (btnClass ?? 'bg-red-600 hover:bg-red-700 text-white') : `bg-linear-to-r ${btnGradient} hover:opacity-90 text-white`}`}
                            >
                                {actionText}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default AlertBox;