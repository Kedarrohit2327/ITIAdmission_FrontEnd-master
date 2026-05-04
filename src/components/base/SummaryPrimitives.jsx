import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useUI } from '../../hooks/UIProvider';

export const Fld = ({ label, value, mono, fullRow }) => (
    <div className={fullRow ? 'col-span-1 md:col-span-3' : ''}>
        <p className="text-[12px] md:text-[14px] font-black tracking-widest text-slate-500 mb-0.5 leading-none">
            {label}
        </p>
        <p className={`text-[14px] md:text-[16px] uppercase leading-snug wrap-break-word
            ${mono ? 'font-mono font-semibold' : 'font-semibold'}
            ${!value ? 'text-slate-400 italic font-normal text-xs' : 'text-slate-700'}`}>
            {value || '—'}
        </p>
    </div>
);

export const G2 = ({ children, className = '' }) => (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 ${className}`}>{children}</div>
);

export const G3 = ({ children, className = '' }) => (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4 ${className}`}>{children}</div>
);

export const G4 = ({ children, className = '' }) => (
    <div className={`grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-4 ${className}`}>{children}</div>
);

export const Div = () => <div className="border-t border-slate-400 my-2" />;

export const Sub = ({ children, isFirst }) => (
    <>
        <div className={`flex items-center gap-2 mb-4 pb-1 border-b-2 border-slate-200 ${isFirst ? '' : 'mt-6'}`}>
            <div className="flex flex-col">
                <span className="text-[15px] md:text-[18px] font-semibold text-slate-900">{children}</span>
            </div>
            <div className="flex-1 h-0.25 rounded-full bg-slate-800 opacity-20" />
        </div>
    </>
);

export const WarnStrip = ({ msg }) => (
    <div className="flex items-center gap-2.5 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl mb-3">
        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
        <p className="text-xs font-semibold text-amber-700">
            {msg
                ? msg
                : <span>This section is incomplete. Click <strong>Edit Section</strong> to fill required fields.</span>
            }
        </p>
    </div>
);

export const YNBadge = ({ label, value }) => {
    const isY = value === 'Y' || value === 'YES' || value === 'Yes' || value === 'yes' || value === 'true' || value === true || value === 1;
    const isN = value === 'N' || value === 'NO' || value === 'No' || value === 'no' || value === 'false' || value === false || value === 0;
    if (value === '' || value == null) return null;
    return (
        <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-0.5 leading-none">{label}</p>
            <span className={`inline-block px-2 py-0.5 rounded-full text-[14px] font-bold border
                ${isY ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : isN ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                {isY ? '✓ Yes' : isN ? '✗ No' : value}
            </span>
        </div>
    );
};

export const Pill = ({ complete }) => {
    const { t } = useUI();

    return complete ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] md:text-[11px] font-black bg-emerald-400/20 text-emerald-100 border border-emerald-400/40 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-2.5 h-2.5" />
            {t('ApplicationSummary_Pill_Complete')}
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] md:text-[11px] font-black bg-amber-400/20 text-amber-100 border border-amber-400/40 whitespace-nowrap shrink-0">
            <Clock className="w-2.5 h-2.5" />
            {t('ApplicationSummary_Pill_Pending')}
        </span>
    );
};