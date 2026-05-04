import { useState, useCallback } from 'react';
import { AlertCircle } from 'lucide-react';
import ApplicationSummaryCard, { SECTION_IDS, buildSectionData } from './ApplicationSummaryCard';

const ApplicationSummaryForm = ({ profileSummary, feePayments, config = {}, isLoading = false, error = '', defaultOpen = true }) => {

    const visibleSections = SECTION_IDS.filter(
        id => (config.sections?.[id]?.show ?? true) !== false,
    );

    const [openMap, setOpenMap] = useState(
        () => Object.fromEntries(visibleSections.map(id => [id, defaultOpen]))
    );

    const toggleSection = useCallback(id => setOpenMap(prev => ({ ...prev, [id]: !prev[id] })), []);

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
                    data={buildSectionData(id, profileSummary, feePayments)}
                    isOpen={openMap[id] ?? true}
                    onToggle={() => toggleSection(id)}
                />
            ))}

        </div>
    );
};

export default ApplicationSummaryForm;