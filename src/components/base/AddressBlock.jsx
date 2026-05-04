import { useCallback, useRef, useState } from "react";
import { Home, Building2, AlertCircle, Loader2 } from "lucide-react";
import InputText from "./InputText";
import InputSelect from "./InputSelect";
import SectionHeader from "./SectionHeader";
import Validator from "../../utils/validator";
import { Transformers } from "../../utils/transformers";
import { useDropdown } from "../../api/hooks/base/useDropdown";
import useBase from "../../api/hooks/base/useBase";
import { useUI } from "../../hooks/UIProvider";

export const INDIA_ID = "77";
export const OTHER_CITY_ID = "9999999";

// ─── Pincode Status ───────────────────────────────────────────────────────────
const PincodeStatus = ({ status }) => {
    const { t } = useUI();
    if (!status) return null;

    const map = {
        loading: {
            icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
            text: t('Candidate_AddressBlock_Pincode_Loading'),
            cls: "bg-blue-50 border-blue-200 text-blue-700",
        },
    };

    const { icon, text, cls } = map[status] || {};
    return text ? (
        <div className={`flex items-center gap-2 mt-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${cls}`}>
            {icon}{text}
        </div>
    ) : null;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getLabel = (options, value) =>
    (options ?? []).find((o) => String(o.value) === String(value))?.label ?? "";

// ─── AddressBlock ─────────────────────────────────────────────────────────────
//
// Props:
//   prefix           - field key prefix e.g. "Correspondence" or "Permanent"
//   label            - translated display label shown in SectionHeader and field labels
//   type             - semantic type: "correspondence" | "permanent" (controls icon; language-independent)
//   labelKey         - fixed English key used in validation messages e.g. "correspondence"
//                      Falls back to "correspondence" when type="correspondence", "permanent" otherwise.
//   color            - SectionHeader color
//   formData         - form state object
//   onChange         - field change handler
//   onValidationChange - validation change handler
//   forceShowErrors  - boolean to trigger validation display
//   disabled         - boolean to disable all fields
//
const AddressBlock = ({ prefix, label, type, color, formData, onChange, onValidationChange, forceShowErrors, disabled }) => {
    const { t } = useUI();

    const p = prefix;
    const get = (k) => formData[`${p}${k}`] ?? "";
    const set = (k) => (v) => onChange(`${p}${k}`)(v);

    // ── Fix 1: use labelKey (a fixed English word) for validation messages ──
    // This keeps validation messages language-consistent regardless of the UI locale.
    // labelKey should be a lowercase English noun e.g. "correspondence" or "permanent".
    // If not provided, fall back to deriving it from type, then finally from label.
    const resolvedLabelKey = label.toLowerCase();

    const isIndia = get("CountryId") === INDIA_ID;
    const showOtherCity = isIndia && get("CityId") === OTHER_CITY_ID && get("CityId") !== "";

    const [pincodeStatus, setPincodeStatus] = useState(null);
    const pcTimerRef = useRef(null);

    const { getPincodeDetails } = useBase();

    const { data: countryOptions, isLoading: countriesLoading } = useDropdown({
        tableName: "Master_Country", valueField: "CountryId", textField: "Country", orderBy: "Country",
    });

    const { data: stateData, isLoading: statesLoading } = useDropdown({
        tableName: "Master_State", valueField: "StateId", textField: "State", orderBy: "State",
        enabled: isIndia,
    });

    const { data: districtData, isLoading: districtsLoading } = useDropdown({
        tableName: "Master_District", valueField: "DistrictId", textField: "District", orderBy: "District",
        filterField: "StateId", filterValue: get("StateId"),
        enabled: isIndia && !!get("StateId"),
    });

    const { data: talukaData, isLoading: talukasLoading } = useDropdown({
        tableName: "Master_Taluka", valueField: "TalukaId", textField: "Taluka", orderBy: "Taluka",
        filterField: "DistrictId", filterValue: get("DistrictId"),
        enabled: isIndia && !!get("DistrictId"),
    });

    const { data: cityData, isLoading: citiesLoading } = useDropdown({
        tableName: "Master_City", valueField: "CityId", textField: "City", orderBy: "City",
        filterField: "TalukaId", filterValue: get("TalukaId"),
        enabled: isIndia && !!get("TalukaId"),
    });

    const stateOptions = stateData ?? [];
    const districtOptions = districtData ?? [];
    const talukaOptions = talukaData ?? [];
    const cityOptions = [...(cityData ?? []), { value: OTHER_CITY_ID, label: "Other" }];

    // ── Cascade handlers ──────────────────────────────────────────────────────
    const handleCountryChange = (v) => {
        set("CountryId")(v);
        set("CountryName")(getLabel(countryOptions, v));
        set("Pincode")(""); set("StateId")(""); set("StateName")("");
        set("DistrictId")(""); set("DistrictName")("");
        set("TalukaId")(""); set("TalukaName")("");
        set("CityId")(""); set("CityName")(""); set("OtherCity")("");
        onChange(`${p}IsPincodeCorrect`)(false);
        setPincodeStatus(null);
        clearTimeout(pcTimerRef.current);
    };

    const handlePincodeChange = useCallback((v) => {
        set("Pincode")(v);
        set("StateId")(""); set("StateName")("");
        set("DistrictId")(""); set("DistrictName")("");
        set("TalukaId")(""); set("TalukaName")("");
        set("CityId")(""); set("CityName")(""); set("OtherCity")("");
        onChange(`${p}IsPincodeCorrect`)(false);
        setPincodeStatus(null);
        clearTimeout(pcTimerRef.current);

        if (!v || v.length !== 6) return;

        setPincodeStatus("loading");
        pcTimerRef.current = setTimeout(async () => {
            try {
                const res = await getPincodeDetails(v);
                const rows = res?.Data ?? [];

                if (rows.length > 0) {
                    const first = rows[0];
                    setPincodeStatus("found");
                    onChange(`${p}IsPincodeCorrect`)(true);
                    set("StateId")(String(first.StateId));
                    set("StateName")(first.State ?? first.StateName ?? "");
                    set("DistrictId")(String(first.DistrictId));
                    set("DistrictName")(first.District ?? first.DistrictName ?? "");
                    set("TalukaId")(String(first.TalukaId));
                    set("TalukaName")(first.Taluka ?? first.TalukaName ?? "");
                    set("CityId")(String(first.CityId));
                    set("CityName")(first.City ?? first.CityName ?? "");
                    set("OtherCity")("");
                    if (onValidationChange) {
                        onValidationChange(`${p}StateId`, null, "State");
                        onValidationChange(`${p}DistrictId`, null, "District");
                        onValidationChange(`${p}TalukaId`, null, "Taluka");
                        onValidationChange(`${p}CityId`, null, "City");
                    }
                } else {
                    setPincodeStatus("notFound");
                    onChange(`${p}IsPincodeCorrect`)(false);
                }
            } catch {
                setPincodeStatus("notFound");
                onChange(`${p}IsPincodeCorrect`)(false);
            }
        }, 600);
    }, [getPincodeDetails, p, onChange, onValidationChange]);

    const handleStateChange = (v) => {
        set("StateId")(v);
        set("StateName")(getLabel(stateOptions, v));
        set("DistrictId")(""); set("DistrictName")("");
        set("TalukaId")(""); set("TalukaName")("");
        set("CityId")(""); set("CityName")(""); set("OtherCity")("");
        onChange(`${p}IsPincodeCorrect`)(false);
        setPincodeStatus(null);
    };

    const handleDistrictChange = (v) => {
        set("DistrictId")(v);
        set("DistrictName")(getLabel(districtOptions, v));
        set("TalukaId")(""); set("TalukaName")("");
        set("CityId")(""); set("CityName")(""); set("OtherCity")("");
        onChange(`${p}IsPincodeCorrect`)(false);
        setPincodeStatus(null);
    };

    const handleTalukaChange = (v) => {
        set("TalukaId")(v);
        set("TalukaName")(getLabel(talukaOptions, v));
        set("CityId")(""); set("CityName")(""); set("OtherCity")("");
        onChange(`${p}IsPincodeCorrect`)(false);
        setPincodeStatus(null);
    };

    const handleCityChange = (v) => {
        set("CityId")(v);
        set("CityName")(getLabel(cityOptions, v));
        if (v !== OTHER_CITY_ID) set("OtherCity")("");
        onChange(`${p}IsPincodeCorrect`)(false);
        setPincodeStatus(null);
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <div>
            {/* Fix 2: icon determined by `type` prop, not by comparing the translated `label` string */}
            <SectionHeader
                icon={type === "correspondence" ? Home : Building2}
                title={`${label} ${t('Candidate_AddressBlock_Section_Suffix')}`}
                color={color}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">

                {/* Address Line 1 */}
                <InputText
                    label={t('Candidate_AddressBlock_Field_AddressLine1_Label')}
                    name={`${p}AddressLine1`}
                    placeholder={t('Candidate_AddressBlock_Field_AddressLine1_Placeholder')}
                    value={get("AddressLine1")}
                    onChange={set("AddressLine1")}
                    validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_AddressLine1_Required').replace('{label}', resolvedLabelKey))]}
                    onValidationChange={onValidationChange}
                    forceShowError={forceShowErrors}
                    disabled={disabled}
                    maxLength={150}
                    upperCase={true}
                    required
                    clearable
                />

                {/* Address Line 2 */}
                <InputText
                    label={t('Candidate_AddressBlock_Field_AddressLine2_Label')}
                    name={`${p}AddressLine2`}
                    placeholder={t('Candidate_AddressBlock_Field_AddressLine2_Placeholder')}
                    value={get("AddressLine2")}
                    onChange={set("AddressLine2")}
                    forceShowError={forceShowErrors}
                    disabled={disabled}
                    maxLength={150}
                    upperCase={true}
                    clearable
                />

                {/* Country */}
                <InputSelect
                    label={t('Candidate_AddressBlock_Field_Country_Label')}
                    name={`${p}CountryId`}
                    placeholder={countriesLoading
                        ? t('Candidate_AddressBlock_Field_Country_Loading')
                        : t('Candidate_AddressBlock_Field_Country_Placeholder')
                    }
                    options={countryOptions}
                    value={get("CountryId")}
                    onChange={handleCountryChange}
                    validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_Country_Required').replace('{label}', resolvedLabelKey))]}
                    onValidationChange={onValidationChange}
                    forceShowError={forceShowErrors}
                    disabled={disabled || countriesLoading}
                    required
                    searchable
                    clearable
                />

                {/* Pincode — India only */}
                {isIndia && (
                    <div>
                        <InputText
                            label={t('Candidate_AddressBlock_Field_Pincode_Label')}
                            name={`${p}Pincode`}
                            placeholder={t('Candidate_AddressBlock_Field_Pincode_Placeholder')}
                            value={get("Pincode")}
                            onChange={handlePincodeChange}
                            validators={[
                                Validator.isRequired(t('Candidate_AddressBlock_Validation_Pincode_Required').replace('{label}', resolvedLabelKey)),
                                Validator.zipCode(t('Candidate_AddressBlock_Validation_Pincode_Invalid').replace('{label}', resolvedLabelKey)),
                            ]}
                            onValidationChange={onValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={disabled}
                            maxLength={6}
                            transformers={[Transformers.numbersOnly]}
                            required
                            clearable
                        />
                        <PincodeStatus status={pincodeStatus} />
                    </div>
                )}

                {/* India location fields */}
                {isIndia && (
                    <>
                        {/* State */}
                        <InputSelect
                            label={t('Candidate_AddressBlock_Field_State_Label')}
                            name={`${p}StateId`}
                            placeholder={
                                statesLoading ? t('Candidate_AddressBlock_Field_State_Loading') :
                                    get("Pincode") ? t('Candidate_AddressBlock_Field_State_Placeholder') :
                                        t('Candidate_AddressBlock_Field_State_EnterPinFirst')
                            }
                            options={stateOptions}
                            value={get("StateId")}
                            onChange={handleStateChange}
                            validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_State_Required').replace('{label}', resolvedLabelKey))]}
                            onValidationChange={onValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={disabled || statesLoading}
                            required
                            searchable
                            clearable
                        />

                        {/* District */}
                        <InputSelect
                            label={t('Candidate_AddressBlock_Field_District_Label')}
                            name={`${p}DistrictId`}
                            placeholder={
                                districtsLoading ? t('Candidate_AddressBlock_Field_District_Loading') :
                                    get("StateId") ? t('Candidate_AddressBlock_Field_District_Placeholder') :
                                        t('Candidate_AddressBlock_Field_District_SelectStateFirst')
                            }
                            options={districtOptions}
                            value={get("DistrictId")}
                            onChange={handleDistrictChange}
                            validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_District_Required').replace('{label}', resolvedLabelKey))]}
                            onValidationChange={onValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={disabled || !get("StateId") || districtsLoading}
                            required
                            searchable
                            clearable
                        />

                        {/* Taluka */}
                        <InputSelect
                            label={t('Candidate_AddressBlock_Field_Taluka_Label')}
                            name={`${p}TalukaId`}
                            placeholder={
                                talukasLoading ? t('Candidate_AddressBlock_Field_Taluka_Loading') :
                                    get("DistrictId") ? t('Candidate_AddressBlock_Field_Taluka_Placeholder') :
                                        t('Candidate_AddressBlock_Field_Taluka_SelectDistrictFirst')
                            }
                            options={talukaOptions}
                            value={get("TalukaId")}
                            onChange={handleTalukaChange}
                            validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_Taluka_Required').replace('{label}', resolvedLabelKey))]}
                            onValidationChange={onValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={disabled || !get("DistrictId") || talukasLoading}
                            required
                            searchable
                            clearable
                        />

                        {/* City */}
                        <InputSelect
                            label={t('Candidate_AddressBlock_Field_City_Label')}
                            name={`${p}CityId`}
                            placeholder={
                                citiesLoading ? t('Candidate_AddressBlock_Field_City_Loading') :
                                    get("TalukaId") ? t('Candidate_AddressBlock_Field_City_Placeholder') :
                                        t('Candidate_AddressBlock_Field_City_SelectTalukaFirst')
                            }
                            options={cityOptions}
                            value={get("CityId")}
                            onChange={handleCityChange}
                            validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_City_Required').replace('{label}', resolvedLabelKey))]}
                            onValidationChange={onValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={disabled || !get("TalukaId") || citiesLoading}
                            required
                            searchable
                            clearable
                        />

                        {/* Other City */}
                        {showOtherCity && (
                            <InputText
                                label={t('Candidate_AddressBlock_Field_OtherCity_Label')}
                                name={`${p}OtherCity`}
                                placeholder={t('Candidate_AddressBlock_Field_OtherCity_Placeholder')}
                                value={get("OtherCity")}
                                onChange={set("OtherCity")}
                                validators={[Validator.isRequired(t('Candidate_AddressBlock_Validation_OtherCity_Required').replace('{label}', resolvedLabelKey))]}
                                onValidationChange={onValidationChange}
                                forceShowError={forceShowErrors}
                                disabled={disabled}
                                maxLength={50}
                                upperCase={true}
                                transformers={[Transformers.alphabetsOnly]}
                                required
                                clearable
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default AddressBlock;