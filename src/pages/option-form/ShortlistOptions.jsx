import { AlertCircle, Bold, BookMarked } from 'lucide-react';
import FormCard from '../../components/base/FormCard';
import EntityGuard from '../../components/base/EntityGuard';
import DataTable from '../../components/base/DataTable';
import ShortlistOptionsForm from '../../components/option-form/ShortlistOptionsForm';
import useShortlistOptions from '../../api/hooks/option-form/useShortlistOptions';

const ShortlistOptions = ({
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
        formData,
        instituteList,
        preferencedOptionsCount,
        canEdit,
        isLoading,
        pageError,
        isSearching,
        searchError,
        isSaving,
        saveError,
        hasSearched,
        canSearch,
        handleChange,
        handleReset,
        handleSearch,
        handleAddPreference,
        handleRemovePreference,
        handleSave,
    } = useShortlistOptions({ applicationId, userLoginId, userTypeId, pageCode, dashboardUrl });

    const getDistinctOptions = (data, key) =>
        [...new Set(data.map((row) => row[key]).filter(Boolean))]
            .sort()
            .map((val) => ({ label: val, value: val }));

    const columns = [
        {
            key: 'instituteName',
            label: 'Institute Name',
            width: "40%",
            headerAlign: "center",
            bodyAlign: "left",
            headerStyle: { fontSize: 13, fontWeight: 700 },
            bodyStyle: { fontSize: 14, fontWeight: 500 },
            sortable: true,
            searchable: true,
        },
        {
            key: 'trade',
            label: 'Trade',
            width: "25%",
            headerAlign: "center",
            bodyAlign: "left",
            headerStyle: { fontSize: 13, fontWeight: 700 },
            bodyStyle: { fontSize: 14, fontWeight: 500 },
            sortable: true,
            searchable: true,
            searchType: 'select',
            searchOptions: getDistinctOptions(instituteList, "trade"),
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
            width: "20%",
            headerAlign: "center",
            bodyAlign: "left",
            headerStyle: { fontSize: 13, fontWeight: 700 },
            bodyStyle: { fontSize: 14, fontWeight: 500 },
            sortable: true,
            searchable: true,
            searchType: 'select',
            searchOptions: getDistinctOptions(instituteList, "district"),
        },
        {
            key: 'instituteId',
            label: 'Action',
            width: "15%",
            sortable: false,
            searchable: false,
            align: 'center',
            render: (_val, row) =>
                row.isPreferenceGiven === 0 ? (
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddPreference(row.instituteId, row.tradeId, row.isImc);
                        }}
                        style={{
                            padding: '4px 12px', fontSize: 14, fontWeight: 500,
                            borderRadius: 6, cursor: 'pointer',
                            border: '1px solid #16a34a',
                            background: '#f0fdf4', color: '#16a34a',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        + Add to Preference List
                    </button>
                ) : (
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemovePreference(row.instituteId, row.tradeId, row.isImc);
                        }}
                        style={{
                            padding: '4px 12px', fontSize: 14, fontWeight: 500,
                            borderRadius: 6, cursor: 'pointer',
                            border: '1px solid #dc2626',
                            background: '#fef2f2', color: '#dc2626',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        - Remove from Preference List
                    </button>
                ),
        },
    ];

    return (
        <EntityGuard requiredEntityType={['candidate']}>
            <form onSubmit={(e) => { e.preventDefault(); handleSave(onSaved); }}>
                <FormCard
                    title="Option Selection"
                    subtitle="Search and select institutes or trades to add to your preference list."
                    stepLabel={preferencedOptionsCount > 0 ? (
                        <span style={{ fontSize: 18, fontWeight: 500 }}>
                            Total Options Added: <strong style={{ fontSize: 20, fontWeight: 900 }}>{preferencedOptionsCount}</strong>
                        </span>
                    ) : undefined}
                    icon={BookMarked}
                    isLoading={isLoading}
                    loadingText="Loading data..."
                    saveLabel="Save &amp; Continue"
                    isSaving={isSaving}
                    saveDisabled={isLoading || isSearching || isSaving || preferencedOptionsCount === 0 || !canEdit}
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

                    <ShortlistOptionsForm
                        formData={formData}
                        onChange={handleChange}
                        onReset={handleReset}
                        onSearch={handleSearch}
                        canSearch={canSearch}
                        isSearching={isSearching}
                        searchError={searchError}
                        disabled={isLoading || isSearching || isSaving || !canEdit}
                    />

                    {hasSearched && (
                        <div className="px-4 py-4 md:py-5 space-y-8">
                            <DataTable
                                columns={columns}
                                data={instituteList}
                                loading={isSearching}
                                striped
                                hoverable
                                defaultPageSize={Infinity}
                                pageSizeOptions={[10, 25, 50]}
                                showAllOption={true}
                                emptyText="No institutes found for the selected criteria."
                                exportable={false}
                                stickyHeader={true}
                            />
                        </div>
                    )}
                </FormCard>
            </form>
        </EntityGuard >
    );
};

export default ShortlistOptions;