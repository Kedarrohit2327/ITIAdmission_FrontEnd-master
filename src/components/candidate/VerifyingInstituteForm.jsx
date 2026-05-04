import { AlertCircle, School } from 'lucide-react';
import InputSelectDynamic from '../../components/base/InputSelectDynamic';
import SectionHeader from '../../components/base/SectionHeader';
import Validator from '../../utils/validator';

const VerifyingInstituteForm = ({
    formData,
    onChange,
    onValidationChange,
    forceShowErrors,
    isSubmitting,
    isLoading,
    canEdit = true,
    error,
}) => {
    const disabled = isSubmitting || isLoading || !canEdit;

    return (
        <div className="px-4 py-4 md:py-5 space-y-8">

            {isLoading && (
                <div className="space-y-3 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 bg-gray-100 rounded-lg" />
                    ))}
                </div>
            )}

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
                    <div>
                        <SectionHeader icon={School} title="Verifying Institute" color="blue" />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                            <InputSelectDynamic
                                label="District"
                                name="districtId"
                                placeholder="Select District"
                                value={formData.districtId}
                                onChange={onChange('districtId')}
                                validators={[
                                    Validator.isRequired('Please select district.'),
                                ]}
                                onValidationChange={onValidationChange}
                                forceShowError={forceShowErrors}
                                disabled={disabled}
                                required
                                searchable
                                clearable

                                tableName="Master_District"
                                valueField="DistrictId"
                                textField="District"
                                filterField="StateId"
                                filterValue={27}
                                orderBy="District"
                            />

                            <InputSelectDynamic
                                label="Taluka"
                                name="talukaId"
                                placeholder="Select Taluka"
                                value={formData.talukaId}
                                onChange={onChange('talukaId')}
                                validators={[
                                    Validator.isRequired('Please select taluka.'),
                                ]}
                                onValidationChange={onValidationChange}
                                forceShowError={forceShowErrors}
                                disabled={disabled || !formData.districtId}
                                required
                                searchable
                                clearable

                                tableName="Master_Taluka"
                                valueField="TalukaId"
                                textField="Taluka"
                                filterField="DistrictId"
                                filterValue={formData.districtId}
                                orderBy="Taluka"
                            />

                            <div className="col-span-2">
                                <InputSelectDynamic
                                    label="Institute"
                                    name="instituteId"
                                    placeholder="Select Institute"
                                    value={formData.instituteId}
                                    onChange={onChange('instituteId')}
                                    validators={[
                                        Validator.isRequired('Please select institute.'),
                                    ]}
                                    onValidationChange={onValidationChange}
                                    forceShowError={forceShowErrors}
                                    disabled={disabled || !formData.talukaId}
                                    required
                                    searchable
                                    clearable

                                    tableName="Master_Institute"
                                    valueField="InstituteId"
                                    textField="InstituteDisplayName"
                                    filterField="TalukaId"
                                    filterValue={formData.talukaId}
                                    orderBy="InstituteDisplayName"
                                />
                            </div>

                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default VerifyingInstituteForm;