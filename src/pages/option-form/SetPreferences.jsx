import { AlertCircle, ListOrdered } from 'lucide-react';
import FormCard from '../../components/base/FormCard';
import EntityGuard from '../../components/base/EntityGuard';
import SetPreferencesForm from '../../components/option-form/SetPreferencesForm';
import useSetPreferences from '../../api/hooks/option-form/useSetPreferences';

const SetPreferences = ({
    applicationId,
    applicationIdDisplay,
    candidateName,
    userLoginId,
    userTypeId,
    dashboardUrl,
    pageCode,
    onSaved,
}) => {
    const {
        preferenceList,
        canEdit,
        isLoading,
        pageError,
        isDeleting,
        deleteError,
        isSaving,
        saveError,
        autoSaveStatus,
        handleReorder,
        handleDeletePreference,
        handleSave,
    } = useSetPreferences({ applicationId, userLoginId, userTypeId, pageCode, dashboardUrl });

    return (
        <EntityGuard requiredEntityType={['candidate']}>
            <form onSubmit={(e) => { e.preventDefault(); handleSave(onSaved); }}>
                <FormCard
                    title="Set Preferences"
                    subtitle="Review your selected options below. Drag rows to reorder preferences, or remove options you no longer want."
                    stepLabel={preferenceList.length > 0 ? (
                        <span style={{ fontSize: 18, fontWeight: 500 }}>
                            Total Preferences: <strong style={{ fontSize: 20, fontWeight: 900 }}>{preferenceList.length}</strong>
                        </span>
                    ) : undefined}
                    icon={ListOrdered}
                    isLoading={isLoading}
                    loadingText="Loading preferences..."
                    saveLabel="Save &amp; Continue"
                    isSaving={isSaving}
                    saveDisabled={isLoading || isDeleting || isSaving || preferenceList.length === 0 || !canEdit}
                    showHint
                >
                    {isLoading && (
                        <div className="space-y-3 animate-pulse">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-10 bg-gray-100 rounded-lg" />
                            ))}
                        </div>
                    )}

                    {pageError && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                {pageError}
                            </p>
                        </div>
                    )}

                    {saveError && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                {saveError}
                            </p>
                        </div>
                    )}

                    {!isLoading && (
                        <SetPreferencesForm
                            preferenceList={preferenceList}
                            onDelete={handleDeletePreference}
                            onReorder={handleReorder}
                            isDeleting={isDeleting}
                            deleteError={deleteError}
                            autoSaveStatus={autoSaveStatus}
                            disabled={isLoading || isDeleting || isSaving || !canEdit}
                        />
                    )}
                </FormCard>
            </form>
        </EntityGuard>
    );
};

export default SetPreferences;