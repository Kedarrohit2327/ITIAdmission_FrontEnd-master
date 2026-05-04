import { useState } from 'react';
import {
    User, CheckCircle2, AlertCircle,
    Lock, Send, ListOrdered, Building2, Wrench, MapPin,
    ClipboardCheck, ShieldAlert,
} from 'lucide-react';
import { Fld, G2, G3 } from '../base/SummaryPrimitives';

const CLR = {
    blue: 'from-blue-600 to-indigo-700',
    cyan: 'from-cyan-600 to-blue-700',
    violet: 'from-violet-600 to-purple-700',
    slate: 'from-slate-600 to-gray-800',
    indigo: 'from-indigo-600 to-violet-700',
};

const InfoCard = ({ icon: Icon, title, color = 'slate', badge, children }) => {
    const grad = CLR[color] ?? CLR.slate;
    return (
        <div className="bg-white border border-slate-200 rounded-md shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
            {/* ── Header ── */}
            <div className={`bg-linear-to-r ${grad} flex items-center gap-3 px-3 py-2 select-none`}>
                <div className="w-7 md:w-9 h-7 md:h-9 rounded-[10px] bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 md:w-4.5 h-3.5 md:h-4.5 text-white" />
                </div>
                <p className="flex-1 text-[13px] md:text-[16px] font-black text-white leading-tight min-w-0 truncate">
                    {title}
                </p>
                {badge && (
                    <span className="shrink-0 text-[11px] font-bold text-white/80 bg-white/15 border border-white/20 rounded-full px-3 py-0.5">
                        {badge}
                    </span>
                )}
            </div>

            {/* ── Body ── */}
            <div className="px-4 py-3 border-t border-slate-100">
                {children}
            </div>
        </div>
    );
};

const PreferenceRow = ({ item, index }) => (
    <div className={`flex items-start gap-3 px-4 py-3 border-b border-slate-100 last:border-b-0 ${index % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'}`}>
        {/* Order badge */}
        <div className="w-9 h-9 rounded-full shrink-0 bg-blue-50 border border-blue-200 flex items-center justify-center text-[15px] font-black text-blue-700">
            {item.preferenceNo}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-[13px] md:text-[14px] font-bold text-slate-800">
                    {item.instituteName}
                </span>
                {item.instituteType && (
                    <span className="text-[10px] font-bold text-violet-700 bg-violet-50 border border-violet-200 rounded-full px-2 py-0.5 tracking-wide">
                        {item.instituteType}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-4 mt-1 flex-wrap">
                <span className="flex items-center gap-1 text-[12px] text-slate-500">
                    <Wrench className="w-3 h-3" />
                    {item.trade}
                    {item.imcNote && (
                        <span className="text-red-600 font-bold ml-1">{item.imcNote}</span>
                    )}
                </span>
                <span className="flex items-center gap-1 text-[12px] text-slate-400">
                    <MapPin className="w-3 h-3" />
                    {item.district}
                </span>
            </div>
        </div>
    </div>
);

const DeclarationAndLock = ({ candidateName, canEdit, isLocking, onLock }) => {
    const [accepted, setAccepted] = useState(false);

    return (
        <div className="bg-white border-2 border-indigo-300 rounded-md shadow-sm overflow-hidden">
            {/* Header — identical structure to InfoCard */}
            <div className="bg-linear-to-r from-indigo-600 to-violet-700 flex items-center gap-3 px-3 py-2 select-none">
                <div className="w-7 md:w-9 h-7 md:h-9 rounded-[10px] bg-white/20 border border-white/30 flex items-center justify-center shrink-0 text-base md:text-lg">
                    📜
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-[13px] md:text-[16px] font-black text-white leading-tight truncate">
                        Declaration by Applicant
                    </p>
                    <p className="hidden md:block text-[11px] text-white/70 font-medium leading-tight mt-0.5">
                        Read carefully and accept before locking your options
                    </p>
                </div>
            </div>

            {/* Body */}
            <div className="px-4 py-3 border-t border-slate-100 space-y-3">
                {/* Declaration text */}
                <div className="text-xs leading-relaxed text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 text-justify">
                    I, <strong className="text-slate-800">{candidateName || 'the applicant'}</strong>, hereby
                    declare that all the information and preferences submitted in this option form
                    are <strong className="text-slate-800">true, complete and correct</strong> to the best
                    of my knowledge and belief. I understand that in the event of any information
                    being found <strong className="text-slate-800">false or incorrect</strong>, my
                    candidature / admission is liable to be{' '}
                    <strong className="text-slate-800">cancelled / terminated</strong> without any notice.
                    <br /><br />
                    I further declare that the preference order submitted reflects my genuine choices,
                    and I agree to abide by all rules and regulations as prescribed by the competent
                    authority regarding allotment based on these preferences.
                </div>

                {/* Checkbox */}
                {canEdit && (
                    <label className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all
                        ${accepted
                            ? 'bg-indigo-50 border-indigo-400'
                            : 'bg-slate-50 border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/40'
                        }`}
                    >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all
                            ${accepted ? 'bg-indigo-600 border-indigo-600' : 'border-slate-400 bg-white'}`}>
                            {accepted && (
                                <svg viewBox="0 0 12 10" className="w-3 h-3" fill="none">
                                    <path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </div>
                        <input
                            type="checkbox"
                            className="sr-only"
                            checked={accepted}
                            onChange={e => setAccepted(e.target.checked)}
                        />
                        <span className="text-xs font-semibold text-indigo-900 leading-relaxed text-justify">
                            I have read and understood the above declaration. I accept full responsibility
                            for the accuracy of all preferences submitted and agree to all applicable
                            terms and conditions. I understand that once locked, changes may not be possible.
                        </span>
                    </label>
                )}

                {/* Lock button */}
                {canEdit && (
                    <button
                        type="button"
                        disabled={!accepted || isLocking}
                        onClick={() => accepted && !isLocking && onLock()}
                        className={`w-full py-4 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all
                            ${accepted && !isLocking
                                ? 'bg-linear-to-r from-indigo-600 to-violet-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        {isLocking
                            ? <><span className="animate-spin inline-block">⏳</span> Locking…</>
                            : accepted
                                ? <><Send className="w-4 h-4" /> Lock &amp; Confirm Option Form</>
                                : <><Lock className="w-4 h-4" /> Accept Declaration to Lock</>
                        }
                    </button>
                )}
            </div>
        </div>
    );
};

const EligibilityBanner = ({ isEligible, errMsg }) => {
    if (isEligible) return (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span className="text-[13px] font-bold text-green-700">
                You are eligible for this option form round.
            </span>
        </div>
    );

    return (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="text-[13px] font-bold text-red-700">
                {errMsg || 'You are not eligible for this option form round.'}
            </span>
        </div>
    );
};

const OptionFormSummaryForm = ({
    formData,
    canEdit,
    isLoading,
    error,
    isLocking,
    lockError,
    onLock,
}) => {
    const { optionFormStatus, personalDetails, preferencedOptions } = formData;

    return (
        <div className="px-4 py-4 md:py-5 space-y-4">

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        {error}
                    </p>
                </div>
            )}

            {lockError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        {lockError}
                    </p>
                </div>
            )}

            {!isLoading && !optionFormStatus.isEligible && (
                <EligibilityBanner
                    isEligible={optionFormStatus.isEligible}
                    errMsg={optionFormStatus.errMsg}
                />
            )}

            <InfoCard icon={User} title="Personal Details" color="blue">
                <G3>
                    <Fld label="Application ID" value={personalDetails.applicationIdDisplay} fullRow />
                    <Fld label="Full Name" value={personalDetails.candidateName} />
                    <Fld label="Gender" value={personalDetails.gender} />
                    <Fld label="Date of Birth" value={personalDetails.dob} />
                    <Fld label="Father's Name" value={personalDetails.fatherName} />
                    <Fld label="Mother's Name" value={personalDetails.motherName} />
                </G3>
            </InfoCard>

            <InfoCard
                icon={ListOrdered}
                title="Preferenced Options"
                color="violet"
                badge={preferencedOptions.length > 0
                    ? `${preferencedOptions.length} option${preferencedOptions.length !== 1 ? 's' : ''}`
                    : undefined
                }
            >
                {preferencedOptions.length === 0 ? (
                    <p className="text-center text-[13px] text-slate-400 italic py-6">
                        No preferences have been added yet.
                    </p>
                ) : (
                    /* Negative margin pulls rows flush to the card edges, same as body padding */
                    <div className="-mx-4 -my-3">
                        {preferencedOptions.map((item, idx) => (
                            <PreferenceRow
                                key={`${item.applicationId}-${item.preferenceNo}-${idx}`}
                                item={item}
                                index={idx}
                            />
                        ))}
                    </div>
                )}
            </InfoCard>

            <DeclarationAndLock
                candidateName={personalDetails.candidateName}
                canEdit={canEdit}
                isLocking={isLocking}
                onLock={onLock}
            />
        </div>
    );
};

export default OptionFormSummaryForm;