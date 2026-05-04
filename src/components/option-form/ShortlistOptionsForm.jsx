import { AlertCircle, Search, RotateCcw } from 'lucide-react';
import InputToggle from '../base/InputToggle';
import InputSelectDynamic from '../base/InputSelectDynamic';

const SEARCH_BY_OPTIONS = [
    { value: 'I', label: 'Institute Wise', color: 'blue' },
    { value: 'T', label: 'Trade Wise', color: 'violet' },
];

const ShortlistOptionsForm = ({
    formData,
    onChange,
    onReset,
    onSearch,
    canSearch,
    isSearching,
    searchError,
    disabled = false,
}) => {
    const isInstitute = formData.searchBy === 'I';
    const isTrade = formData.searchBy === 'T';
    const hasSearchBy = !!formData.searchBy;

    return (
        <div className="px-4 py-4 md:py-5 space-y-8">
            {searchError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        {searchError}
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 gap-x-8 gap-y-5">
                <InputToggle
                    label="Search By"
                    name="searchBy"
                    value={formData.searchBy}
                    onChange={onChange('searchBy')}
                    options={SEARCH_BY_OPTIONS}
                    disabled={disabled}
                    required
                />
            </div>

            {hasSearchBy && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-5 mt-5">
                    <InputSelectDynamic
                        label="Institute Type"
                        name="instituteManagementTypeId"
                        placeholder="Select Institute Type"
                        value={formData.instituteManagementTypeId}
                        onChange={onChange('instituteManagementTypeId')}
                        disabled={disabled}
                        required
                        searchable
                        clearable

                        tableName="viewInstituteManagementTypeListForAdmission"
                        valueField="InstituteManagementTypeId"
                        textField="InstituteManagementType"
                        orderBy="InstituteManagementTypeId"
                    />

                    <InputSelectDynamic
                        label="District"
                        name="districtId"
                        placeholder="Select District"
                        value={formData.districtId}
                        onChange={onChange('districtId')}
                        disabled={disabled || !formData.instituteManagementTypeId}
                        required
                        searchable
                        clearable

                        tableName="viewDistrictListForAdmission"
                        valueField="DistrictId"
                        textField="District"
                        filterField="InstituteManagementTypeId"
                        filterValue={formData.instituteManagementTypeId}
                        orderBy="District"
                    />

                    <InputSelectDynamic
                        label="Taluka"
                        name="talukaId"
                        placeholder="Select Taluka"
                        value={formData.talukaId}
                        onChange={onChange('talukaId')}
                        disabled={disabled || !formData.districtId}
                        required
                        searchable
                        clearable

                        tableName="viewTalukaListForAdmission"
                        valueField="TalukaId"
                        textField="Taluka"
                        filterField="InstituteManagementTypeId,DistrictId"
                        filterValue={[formData.instituteManagementTypeId, formData.districtId].filter(Boolean).join(",")}
                        orderBy="Taluka"
                    />
                </div>
            )}

            {hasSearchBy && isTrade && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-5 mt-5">
                    <InputSelectDynamic
                        label="Trade"
                        name="tradeId"
                        placeholder="Select Trade"
                        value={formData.tradeId}
                        onChange={onChange('tradeId')}
                        disabled={disabled || !formData.talukaId}
                        required
                        searchable
                        clearable

                        tableName="viewTradeListForAdmission"
                        valueField="TradeId"
                        textField="Trade"
                        filterField="InstituteManagementTypeId,DistrictId,TalukaId"
                        filterValue={[formData.instituteManagementTypeId, formData.districtId, formData.talukaId].filter(Boolean).join(",")}
                        orderBy="Trade"
                    />
                </div>
            )}

            {hasSearchBy && isInstitute && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-5 mt-5">
                    <InputSelectDynamic
                        label="Institute"
                        name="instituteId"
                        placeholder="Select Institute"
                        value={formData.instituteId}
                        onChange={onChange('instituteId')}
                        disabled={disabled || !formData.talukaId}
                        required
                        searchable
                        clearable

                        tableName="viewInstituteListForAdmission"
                        valueField="InstituteId"
                        textField="InstituteName"
                        filterField="InstituteManagementTypeId,DistrictId,TalukaId"
                        filterValue={[formData.instituteManagementTypeId, formData.districtId, formData.talukaId].filter(Boolean).join(",")}
                        orderBy="InstituteName"
                    />
                </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-1">
                <button
                    type="button"
                    onClick={onReset}
                    disabled={disabled || isSearching}
                    className="
                            inline-flex items-center gap-2
                            px-4 py-2 rounded-lg text-sm font-semibold
                            border border-gray-300 bg-white text-gray-600
                            hover:border-gray-400 hover:text-gray-800
                            disabled:opacity-50 disabled:cursor-not-allowed
                            transition-colors duration-150
                        "
                >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                </button>

                <button
                    type="button"
                    onClick={onSearch}
                    disabled={!canSearch || disabled || isSearching}
                    className="
                            inline-flex items-center gap-2
                            px-5 py-2 rounded-lg text-sm font-semibold
                            bg-blue-600 text-white border border-blue-600
                            hover:bg-blue-700
                            disabled:opacity-50 disabled:cursor-not-allowed
                            transition-colors duration-150
                        "
                >
                    {isSearching ? (
                        <>
                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <circle cx="12" cy="12" r="10" opacity=".2" />
                                <path d="M12 2a10 10 0 0110 10" strokeLinecap="round" />
                            </svg>
                            Searching…
                        </>
                    ) : (
                        <>
                            <Search className="w-4 h-4" />
                            Search
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default ShortlistOptionsForm;