// src/components/base/InputToggleDynamic.jsx
// InputToggle with API support — mirrors the API pattern from InputSelectDynamic.
// Supports both static options AND React Query–powered API fetching.
// Drop-in replacement for InputToggle with full feature parity.

import { useState, useEffect, useRef } from 'react';
import { Check, X, AlertCircle, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { dropdownService } from '../../api/services/base/dropdownService';

// ─── Default options presets ──────────────────────────────────────────────────
export const TogglePresets = {
    yesNo: [{ value: 'Y', label: 'Yes' }, { value: 'N', label: 'No' }],
    trueFalse: [{ value: true, label: 'True' }, { value: false, label: 'False' }],
    activeInactive: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }],
    gender: [{ value: 'M', label: 'Male' }, { value: 'F', label: 'Female' }, { value: 'O', label: 'Other' }],
    custom: (options) => options,   // pass your own [{value, label}] array
};

const InputToggleDynamic = ({
    // ── Core ──────────────────────────────────────────────────────────────────
    label,
    name,
    value = '',
    onChange,
    onBlur,

    // ── Static options (used when NOT in API mode) ────────────────────────────
    // Array of { value, label, color? }
    // color: 'blue' | 'green' | 'red' | 'amber' | 'gray' | 'violet' | 'emerald'
    options = [],

    // ── API mode — mirrors InputSelectDynamic props ───────────────────────────
    tableName,                      // triggers API mode when provided
    valueField,                     // column to use as option value
    textField,                      // column to use as option label
    colorField = '',          // optional column to drive per-option color
    filterField = '',          // cascading: field to filter on
    filterValue = '',          // cascading: value to filter by
    orderBy = '',          // sort order sent to API
    showRefreshButton = false,      // show a manual refresh icon

    // React Query configuration
    enabled = true,
    staleTime,
    gcTime,
    refetchInterval,

    // ── Validation ────────────────────────────────────────────────────────────
    validators = [],
    onValidationChange,
    forceShowError = false,
    validateOnChange = true,
    validateOnBlur = true,

    // ── Appearance ────────────────────────────────────────────────────────────
    label_class = '',
    className = '',
    layout = 'horizontal',   // 'horizontal' | 'vertical'
    size = 'md',           // 'sm' | 'md' | 'lg'
    fullWidth = false,

    // ── State ─────────────────────────────────────────────────────────────────
    required = false,
    disabled = false,
    helperText = '',

    // ── Behaviour ─────────────────────────────────────────────────────────────
    allowDeselect = false,
}) => {
    // ── Local state ───────────────────────────────────────────────────────────
    const [error, setError] = useState(null);
    const [touched, setTouched] = useState(false);
    const hasReportedError = useRef(false);

    // ── API mode detection ────────────────────────────────────────────────────
    const isApiMode = !!tableName && !!valueField && !!textField;

    // ── React Query ───────────────────────────────────────────────────────────
    const queryKey = isApiMode
        ? ['dropdown', tableName, filterValue || '', filterField || '']
        : null;

    const {
        data: apiData,
        isLoading: apiLoading,
        isFetching: apiFetching,
        isError: apiError,
        error: apiErrorObj,
        refetch: apiRefetch,
    } = useQuery({
        queryKey,
        queryFn: () =>
            dropdownService.getDropdownData({
                tableName,
                valueField,
                textField,
                colorField,
                filterField,
                filterValue,
                orderBy: orderBy || textField,
                includeDefaultOption: false,
                includeAllOption: false,
            }),
        meta: { hideLoader: true },
        enabled: isApiMode && enabled && !!tableName,
        staleTime,
        gcTime,
        refetchInterval,
        retry: (failureCount, err) => {
            if (err?.message?.includes('404')) return false;
            return failureCount < 2;
        },
    });

    // ── Resolve active options ────────────────────────────────────────────────
    const activeOptions = isApiMode ? (apiData || []) : options;
    const isLoadingData = isApiMode && apiLoading;
    const isFetchingData = isApiMode && apiFetching;
    const hasDataError = isApiMode && apiError;
    const dataErrorMessage = apiErrorObj?.message ?? 'Unknown error';

    // ── Validation ────────────────────────────────────────────────────────────
    const getCombinedValidators = () => {
        const combined = [...validators];

        if (hasDataError) {
            combined.push(() => `Failed to load options: ${dataErrorMessage}`);
        }

        // Warn if current value is no longer in the loaded options
        if (!isLoadingData && !hasDataError && value && activeOptions.length > 0) {
            const exists = activeOptions.some((o) => o.value === value);
            if (!exists) {
                combined.push(() => `Selected value "${value}" is not available in the options`);
            }
        }

        return combined;
    };

    const runValidationAndReport = async (val) => {
        const combinedValidators = getCombinedValidators();

        if (combinedValidators.length === 0) {
            setError(null);
            onValidationChange?.(name, null, label || name);
            return;
        }

        for (const validator of combinedValidators) {
            const err = typeof validator === 'function' ? await validator(val) : validator;
            if (err) {
                setError(err);
                onValidationChange?.(name, err, label || name);
                return;
            }
        }

        setError(null);
        onValidationChange?.(name, null, label || name);
    };

    // ── Effects ───────────────────────────────────────────────────────────────

    // Report API loading error to parent once
    useEffect(() => {
        if (hasDataError && onValidationChange && !hasReportedError.current) {
            onValidationChange(name, `Failed to load ${label || name}: ${dataErrorMessage}`, label || name);
            hasReportedError.current = true;
        }
        if (!hasDataError && hasReportedError.current) {
            hasReportedError.current = false;
            runValidationAndReport(value);
        }
    }, [hasDataError, dataErrorMessage]);

    // forceShowError
    useEffect(() => {
        if (forceShowError) {
            setTouched(true);
            runValidationAndReport(value);
        }
    }, [forceShowError]);

    // Validate on value change (when already touched)
    useEffect(() => {
        if (validateOnChange && touched) {
            runValidationAndReport(value);
        }
    }, [value, touched]);

    // Reset on external clear
    useEffect(() => {
        if (!value && !forceShowError) {
            setError(null);
            setTouched(false);
        }
    }, [value]);

    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleSelect = (optValue) => {
        if (disabled || isLoadingData) return;

        const newValue = allowDeselect && value === optValue ? '' : optValue;

        setTouched(true);
        onChange?.(newValue);

        if (validateOnChange) {
            runValidationAndReport(newValue);
        }
    };

    const handleBlur = () => {
        setTouched(true);
        if (validateOnBlur) {
            runValidationAndReport(value);
        }
        onBlur?.();
    };

    const handleRefresh = () => {
        if (isApiMode) apiRefetch();
    };

    // ── Style helpers ─────────────────────────────────────────────────────────
    const sizeMap = {
        sm: 'py-1 px-2.5 text-xs',
        md: 'py-2 px-4 text-sm',
        lg: 'py-2.5 px-5 text-base',
    };

    const POSITIVE_VALUES = new Set(['Y', true, 'A']);
    const NEGATIVE_VALUES = new Set(['N', false, 'I']);

    const isBinaryPreset =
        activeOptions.length === 2 &&
        POSITIVE_VALUES.has(activeOptions[0]?.value) &&
        NEGATIVE_VALUES.has(activeOptions[1]?.value);

    const getButtonStyle = (opt, isSelected) => {
        if (isBinaryPreset) {
            const isPositive = POSITIVE_VALUES.has(opt.value);
            if (isSelected) {
                return isPositive
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-gray-700 border-gray-700 text-white shadow-sm';
            }
            return 'bg-white border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-700';
        }

        if (isSelected) {
            const colorKey = opt.color ?? 'blue';
            const colorBgMap = {
                blue: 'bg-blue-600    border-blue-600    text-white shadow-sm',
                green: 'bg-green-600   border-green-600   text-white shadow-sm',
                emerald: 'bg-emerald-600 border-emerald-600 text-white shadow-sm',
                red: 'bg-red-600     border-red-600     text-white shadow-sm',
                amber: 'bg-amber-500   border-amber-500   text-white shadow-sm',
                violet: 'bg-violet-600  border-violet-600  text-white shadow-sm',
                gray: 'bg-gray-600    border-gray-600    text-white shadow-sm',
            };
            return colorBgMap[colorKey] ?? colorBgMap.blue;
        }

        return 'bg-white border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-700';
    };

    const getIcon = (opt, isSelected) => {
        if (!isSelected) return null;
        if (isBinaryPreset) {
            return POSITIVE_VALUES.has(opt.value)
                ? <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />
                : <X className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />;
        }
        return <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />;
    };

    const showError = error && (touched || forceShowError);

    // ── Loading skeleton ──────────────────────────────────────────────────────
    if (isLoadingData) {
        return (
            <div className={`w-full ${className}`}>
                {label && (
                    <label className={`block text-sm font-medium text-gray-700 mb-1.5 ${label_class}`}>
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}
                <div className="flex gap-2">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className={`
                                ${sizeMap[size]}
                                min-w-30 rounded-lg border border-gray-200
                                bg-gray-100 animate-pulse
                            `}
                        >
                            <span className="invisible">Loading</span>
                        </div>
                    ))}
                </div>
                {helperText && <p className="mt-1 text-sm text-gray-500">{helperText}</p>}
            </div>
        );
    }

    // ── API error state ───────────────────────────────────────────────────────
    if (hasDataError) {
        return (
            <div className={`w-full ${className}`}>
                {label && (
                    <label className={`block text-sm font-medium text-gray-700 mb-1.5 ${label_class}`}>
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}
                <div className="flex items-center gap-2 px-3 py-2 border border-red-400 rounded-lg bg-red-50 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Failed to load options — {dataErrorMessage}</span>
                    <button
                        type="button"
                        onClick={handleRefresh}
                        className="ml-auto text-blue-600 hover:text-blue-800 underline text-xs"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    // ── Main render ───────────────────────────────────────────────────────────
    return (
        <div className={`w-full ${className}`}>

            {/* Label row */}
            {label && (
                <div className="flex items-center gap-2 mb-1.5">
                    <label className={`block text-sm font-medium text-gray-700 ${label_class}`}>
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>

                    {/* Refresh button (API mode only) */}
                    {isApiMode && showRefreshButton && !disabled && (
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isFetchingData}
                            title="Refresh options"
                            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 focus:outline-none"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${isFetchingData ? 'animate-spin' : ''}`} />
                        </button>
                    )}

                    {/* Subtle "refreshing" indicator */}
                    {isFetchingData && !isLoadingData && (
                        <span className="text-xs text-gray-400">(refreshing…)</span>
                    )}
                </div>
            )}

            {/* Toggle buttons */}
            <div className={`flex gap-2 ${layout === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'}`}>
                {activeOptions.map((opt) => {
                    const isSelected = value === opt.value;

                    return (
                        <button
                            key={String(opt.value)}
                            type="button"
                            disabled={disabled}
                            onBlur={handleBlur}
                            onClick={() => handleSelect(opt.value)}
                            className={`
                                ${fullWidth ? 'flex-1' : 'min-w-30'}
                                ${sizeMap[size]}
                                inline-flex items-center justify-center gap-1.5
                                rounded-lg border font-semibold
                                transition-colors duration-200
                                focus:outline-none
                                ${getButtonStyle(opt, isSelected)}
                                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                            `}
                        >
                            {getIcon(opt, isSelected)}
                            {opt.label}
                        </button>
                    );
                })}
            </div>

            {/* Error / Helper text */}
            {(showError || helperText) && (
                <div className="mt-1 text-sm">
                    {showError ? (
                        <p className="text-red-600 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {error}
                        </p>
                    ) : (
                        helperText && <p className="text-gray-500">{helperText}</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default InputToggleDynamic;


// ─── Usage Examples ───────────────────────────────────────────────────────────
/*

// ── 1. Static options (same as InputToggle) ───────────────────────────────────
<InputToggleDynamic
    label="Has Name Changed?"
    name="isCandidateNameChanged"
    value={formData.isCandidateNameChanged}
    onChange={handleChange('isCandidateNameChanged')}
    options={TogglePresets.yesNo}
    validators={[Validator.isSelected('Please select yes or no.')]}
    onValidationChange={handleValidationChange}
    forceShowError={forceShowErrors}
    required
    disabled={submitting}
/>

// ── 2. API mode — load options from your dropdownService ──────────────────────
<InputToggleDynamic
    label="Marital Status"
    name="maritalStatus"
    value={formData.maritalStatus}
    onChange={handleChange('maritalStatus')}
    // API props ↓
    tableName="marital_status"
    valueField="code"
    textField="description"
    orderBy="description"
    // optional: colorField="color_code"  ← column that returns a color key
    validators={[Validator.isSelected('Please select marital status.')]}
    onValidationChange={handleValidationChange}
    forceShowError={forceShowErrors}
    required
    showRefreshButton
/>

// ── 3. API mode — cascading (filter by another field) ─────────────────────────
<InputToggleDynamic
    label="Sub-Category"
    name="subCategory"
    value={formData.subCategory}
    onChange={handleChange('subCategory')}
    tableName="sub_categories"
    valueField="id"
    textField="name"
    filterField="category_id"
    filterValue={formData.category}   // re-fetches whenever this changes
    validators={[Validator.isSelected('Please select sub-category.')]}
    onValidationChange={handleValidationChange}
    forceShowError={forceShowErrors}
    required
/>

// ── 4. API mode — custom React Query tuning ───────────────────────────────────
<InputToggleDynamic
    label="Priority"
    name="priority"
    value={formData.priority}
    onChange={handleChange('priority')}
    tableName="priorities"
    valueField="code"
    textField="label"
    staleTime={5 * 60 * 1000}    // 5 min
    gcTime={10 * 60 * 1000}      // 10 min
    layout="horizontal"
    size="sm"
    fullWidth
    validators={[Validator.isSelected('Please select priority.')]}
    onValidationChange={handleValidationChange}
    forceShowError={forceShowErrors}
    required
/>

*/