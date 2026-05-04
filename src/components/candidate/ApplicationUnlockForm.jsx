import { useState, useCallback } from 'react';
import { AlertCircle, Info, Send } from 'lucide-react';
import ApplicationSummaryCard, { SECTION_IDS, buildSectionData } from './ApplicationSummaryCard';

const DeclarationBlock = ({ candidateName, canEdit, declChecked, onDeclChange, isSubmitting, onSubmit }) => (
    <div className="bg-white border-2 border-indigo-300 rounded-md p-3 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xl shrink-0">
                📜
            </div>
            <div>
                <p className="text-[14px] md:text-[16px] font-black text-indigo-900">Declaration by Candidate</p>
                <p className="text-[12px] md:text-[14px] text-slate-400 mt-0.5">Read carefully and accept before submitting</p>
            </div>
        </div>

        <div className="flex items-start gap-3 p-4 mb-2 bg-amber-50 border border-amber-200 rounded-lg">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <ul className="text-[12px] md:text-[14px] text-amber-700 space-y-1.5 list-disc list-inside">
                <li>
                    Unlocking your application will allow you to{' '}
                    <strong>edit submitted details</strong>.
                </li>
                <li>
                    You will need to verify your registered mobile number via{' '}
                    <strong>OTP</strong> to proceed.
                </li>
                <li>
                    Any changes made after unlocking{' '}
                    <strong>must be re-submitted</strong> before the deadline.
                </li>
            </ul>
        </div>

        <label
            htmlFor="decl-check"
            className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all mb-4 ${declChecked
                ? 'bg-indigo-50 border-indigo-400'
                : 'bg-slate-50 border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/40'
                }`}
        >
            {canEdit && (
                <>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${declChecked ? 'bg-indigo-600 border-indigo-600' : 'border-slate-400 bg-white'
                        }`}>
                        {declChecked && (
                            <svg viewBox="0 0 12 10" className="w-3 h-3" fill="none">
                                <path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                    </div>
                    <input
                        id="decl-check"
                        type="checkbox"
                        className="sr-only"
                        checked={declChecked}
                        onChange={e => onDeclChange(e.target.checked)}
                    />
                </>
            )}
            <span className="text-[14px] md:text-[16px] font-semibold text-indigo-900 leading-relaxed text-justify">
                I have reviewed my application summary and wish to{' '}
                <span className="text-blue-600 font-semibold">
                    unlock this application
                </span>{' '}
                for editing. I understand that all changes must be re-submitted before
                the deadline.
            </span>
        </label>

        {canEdit && (
            <button
                type="button"
                disabled={!declChecked || isSubmitting}
                onClick={() => declChecked && !isSubmitting && onSubmit()}
                className={`w-full py-4 rounded-xl text-sm md:text-base font-black flex items-center justify-center gap-2 transition-all ${declChecked && !isSubmitting
                    ? 'bg-linear-to-r from-indigo-600 to-violet-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
            >
                {isSubmitting
                    ? <><span className="animate-spin inline-block">⏳</span> Submitting…</>
                    : declChecked
                        ? <><Send className="w-4 h-4" /> Unlock Profile</>
                        : <>🔒 Accept Declaration to Unlock Profile</>
                }
            </button>
        )}
    </div>
);

const ApplicationUnlockForm = ({
    profileSummary,
    documents,
    feePayments,
    config = {},
    isLoading = false,
    error = '',
    canEdit,
    defaultOpen = false,
    isSubmitting = false,
    onSubmit,
}) => {
    const visibleSections = SECTION_IDS.filter(
        id => (config.sections?.[id]?.show ?? true) !== false,
    );

    const [openMap, setOpenMap] = useState(
        () => Object.fromEntries(visibleSections.map(id => [id, defaultOpen]))
    );

    const [declChecked, setDeclChecked] = useState(false);

    const toggleSection = useCallback(id => setOpenMap(prev => ({ ...prev, [id]: !prev[id] })), []);

    const candidateName = profileSummary?.candidateName || 'Candidate';

    if (isLoading) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-4 animate-pulse">
                <div className="h-32 bg-white rounded-2xl border border-slate-200" />
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-14 bg-white rounded-2xl border border-slate-200" />
                ))}
            </div>
        );
    }

    return (
        <div className="max-w-full mx-auto px-4 py-4 space-y-4">

            {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <p className="text-sm font-semibold text-rose-700">{error}</p>
                </div>
            )}

            {visibleSections.map(id => (
                <ApplicationSummaryCard
                    key={id}
                    sectionId={id}
                    data={buildSectionData(id, profileSummary, documents, feePayments)}
                    isOpen={openMap[id] ?? true}
                    onToggle={() => toggleSection(id)}
                />
            ))}

            <DeclarationBlock
                candidateName={candidateName}
                canEdit={canEdit}
                declChecked={declChecked}
                onDeclChange={setDeclChecked}
                isSubmitting={isSubmitting}
                onSubmit={onSubmit}
            />

        </div>
    );
};

export default ApplicationUnlockForm;