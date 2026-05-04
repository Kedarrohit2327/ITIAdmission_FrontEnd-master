import { User, AlertCircle, Loader2, CreditCard, ReceiptIndianRupee } from 'lucide-react';
import SectionHeader from '../../components/base/SectionHeader';
import PaymentProviderCard from '../../components/base/PaymentProviderCard';

const fmt = (n) =>
    `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const G2 = ({ children }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">{children}</div>
);

const Fld = ({ label, value, mono, fullRow }) => (
    <div className={fullRow ? 'col-span-1 md:col-span-3' : ''}>
        <p className="text-[12px] md:text-[14px] font-black text-slate-500 mb-0.5 leading-none">
            {label}
        </p>
        <p className={`text-[14px] md:text-[16px] uppercase wrap-break-word
            ${mono ? 'font-mono font-semibold' : 'font-semibold'}
            ${!value ? 'text-slate-400 italic font-normal text-xs' : 'text-slate-700'}`}>
            {value || '—'}
        </p>
    </div>
);

const PayApplicationFeeForm = ({
    candidateInfo = {},
    feeItems = [],
    fees = {},
    providers = [],
    selectedProvider,
    onSelectProvider,
    agreed,
    onToggleAgreed,
    providerError,
    isProcessing,
    isCreatingOrder,
    isVerifying,
    isLoading,
    error,
    isFeeZero,
}) => {
    const disabled = isProcessing || isLoading;

    return (
        <div className="px-4 py-4 md:py-5 space-y-8">

            {/* Loading skeleton */}
            {isLoading && (
                <div className="space-y-3 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 bg-gray-100 rounded-lg" />
                    ))}
                </div>
            )}

            {/* Processing banner */}
            {isProcessing && (
                <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
                    <p className="text-sm text-blue-700 font-medium">
                        {isCreatingOrder
                            ? 'Creating secure payment order…'
                            : isVerifying
                                ? 'Verifying your payment with the server…'
                                : 'Processing…'}
                    </p>
                </div>
            )}

            {/* Error banner */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        {error}
                    </p>
                </div>
            )}

            {!isLoading && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                        {/* ── Fee Breakdown + Gateway ── */}
                        <div className="space-y-5">
                            <div>
                                <SectionHeader icon={ReceiptIndianRupee} title="Fee Breakdown" color="violet" />
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">

                                    {feeItems.map((item, idx) => (
                                        <div
                                            key={item.key}
                                            className={[
                                                'flex items-center justify-between px-5 py-4',
                                                idx < feeItems.length - 1 ? 'border-b border-gray-100' : '',
                                            ].join(' ')}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-[14px] md:text-[16px] font-bold shrink-0 ${item.bgClass ?? 'bg-blue-50'} ${item.colorClass ?? 'text-blue-600'}`}
                                                >
                                                    ₹
                                                </span>
                                                <div>
                                                    <p className="text-[14px] md:text-[16px] font-semibold text-gray-800">{item.label}</p>
                                                </div>
                                            </div>
                                            <p className={`text-[14px] md:text-[16px] font-bold tabular-nums ${item.colorClass ?? 'text-blue-600'}`}>
                                                {fmt(item.remainingFee)}
                                            </p>
                                        </div>
                                    ))}

                                    {/* Grand total */}
                                    <div className="flex items-center justify-between px-5 py-4 bg-gray-900 text-white">
                                        <div>
                                            <p className="text-[14px] md:text-[16px] font-semibold uppercase tracking-wider font-black">
                                                Total Payable
                                            </p>
                                            <p className="text-[12px] md:text-[14px] font-black mt-0.5">
                                                Non-refundable
                                            </p>
                                        </div>
                                        <p className="text-2xl font-black tabular-nums tracking-tight">
                                            {fmt(fees.total ?? 0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Candidate Details ── */}
                        <div>
                            <SectionHeader icon={User} title="Candidate Details" color="amber" />
                            <div className="px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl">
                                <G2>
                                    <Fld label="Application ID" value={candidateInfo.applicationIdDisplay} />
                                    <Fld label="Candidate Name" value={candidateInfo.candidateName} />
                                    <Fld label="School Location" value={candidateInfo.schoolLocation} />
                                    <Fld label="Category" value={candidateInfo.category} />
                                    <Fld label="Is Belong to NCL" value={candidateInfo.isBelongToNcl} />
                                </G2>
                            </div>
                        </div>
                    </div>

                    {/* ── Gateway Selection ── */}
                    {!isFeeZero && (
                        <div>
                            <SectionHeader icon={CreditCard} title="Select Payment Gateway" color="blue" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                                {providers.map((p) => (
                                    <PaymentProviderCard
                                        key={p.id}
                                        provider={p}
                                        selected={selectedProvider}
                                        onSelect={(id) => onSelectProvider(id)}
                                        disabled={disabled}
                                    />
                                ))}
                            </div>

                            {providerError && (
                                <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                    {providerError}
                                </p>
                            )}
                        </div>
                    )}

                    {/* ── Important notice ── */}
                    {!isFeeZero && (
                        <div className="flex items-start gap-2.5 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                            <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                                <li>Application fee is <strong>non-refundable</strong> once payment is completed.</li>
                                <li>You will be redirected to the selected payment gateway to complete the transaction.</li>
                                <li>Do <strong>not</strong> close or refresh the browser during payment.</li>
                                <li>If payment fails, no amount will be deducted. Any accidental deduction is refunded within 5–7 business days.</li>
                            </ul>
                        </div>
                    )}

                    {/* ── Terms checkbox ── */}
                    {!isFeeZero && (
                        <label className="flex items-start gap-3 cursor-pointer">
                            <div
                                onClick={() => !disabled && onToggleAgreed()}
                                className={[
                                    'mt-0.5 w-6 h-6 rounded border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer',
                                    agreed ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white',
                                    disabled ? 'opacity-60 cursor-not-allowed' : '',
                                ].join(' ')}
                            >
                                {agreed && (
                                    <svg width="10" height="10" viewBox="0 0 10 8" fill="none">
                                        <path d="M1 4l3 3L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                )}
                            </div>
                            <span className="text-sm text-gray-600 leading-relaxed">
                                I have verified my fee details and agree to the{' '}
                                <span className="text-blue-600 font-semibold">Terms &amp; Conditions</span>.
                                I understand that the fees are non-refundable.
                            </span>
                        </label>
                    )}
                </>
            )}
        </div>
    );
};

export default PayApplicationFeeForm;