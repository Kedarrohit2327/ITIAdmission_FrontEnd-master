// src/components/base/InputToggle.jsx
// Generalized toggle component — works for Yes/No, True/False, any options set
// Drop-in replacement for YesNoToggle with full feature parity with InputText

import { useState, useEffect } from 'react';
import { Check, X, AlertCircle } from 'lucide-react';

// ─── Default options presets ──────────────────────────────────────────────────
export const TogglePresets = {
    yesNo: [{ value: true, label: 'Yes' }, { value: false, label: 'No' }],
    trueFalse: [{ value: true, label: 'True' }, { value: false, label: 'False' }],
    activeInactive: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }],
    gender: [{ value: 'M', label: 'Male' }, { value: 'F', label: 'Female' }, { value: 'O', label: 'Other' }],
    custom: (options) => options,   // pass your own [{value, label}] array
};

const InputToggle = ({
    // Core
    label,
    name,
    value = '',
    onChange,
    onBlur,

    // Options — array of { value, label, color? }
    // color options: 'blue' | 'green' | 'red' | 'amber' | 'gray' | 'violet' | 'emerald'
    options = TogglePresets.yesNo,

    // Validation
    validators = [],
    onValidationChange,
    forceShowError = false,

    // Appearance
    label_class = '',
    className = '',
    layout = 'horizontal',    // 'horizontal' | 'vertical'
    size = 'md',              // 'sm' | 'md' | 'lg'
    fullWidth = false,        // each option fills available space

    // State
    required = false,
    disabled = false,
    helperText = '',

    // Behavior
    allowDeselect = false,    // click selected option to deselect it
    validateOnChange = true,
    validateOnBlur = true,
}) => {
    const [error, setError] = useState(null);
    const [touched, setTouched] = useState(false);

    // ── Validation ────────────────────────────────────────────────────────────
    const runValidation = async (val) => {
        for (const validator of validators) {
            const err = typeof validator === 'function' ? await validator(val) : validator;
            if (err) return err;
        }
        return null;
    };

    // ── Run validation and report result to parent ────────────────────────────
    // Mirrors InputSelectDynamic's runValidationAndReport pattern
    const runValidationAndReport = async (val) => {
        if (validators.length === 0) {
            setError(null);
            onValidationChange?.(name, null, label || name);
            return;
        }

        const err = await runValidation(val);
        setError(err);
        onValidationChange?.(name, err, label || name);
    };

    // ── Sync forceShowError ───────────────────────────────────────────────────
    useEffect(() => {
        if (forceShowError) {
            setTouched(true);
            runValidationAndReport(value);
        }
    }, [forceShowError]);

    // ── Validate when value changes (if validateOnChange + touched) ───────────
    // Mirrors InputSelectDynamic's [value, validateOnChange, touched] effect
    useEffect(() => {
        if (validateOnChange && touched) {
            runValidationAndReport(value);
        }
    }, [value, validateOnChange, touched]);

    // ── Sync external value reset ─────────────────────────────────────────────
    useEffect(() => {
        if (!value && !forceShowError) {
            setError(null);
            setTouched(false);
        }
    }, [value]);

    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleSelect = (optValue) => {
        if (disabled) return;

        const newValue = allowDeselect && value === optValue ? '' : optValue;

        setTouched(true);
        onChange?.(newValue);

        // Validation runs reactively via the [value, validateOnChange, touched] effect
    };

    const handleBlur = async () => {
        setTouched(true);
        if (validateOnBlur) {
            await runValidationAndReport(value);
        }
        onBlur?.();
    };

    // ── Style helpers ─────────────────────────────────────────────────────────
    const sizeMap = {
        sm: 'py-1 px-2.5 text-xs',
        md: 'py-2 px-4 text-sm',
        lg: 'py-2.5 px-5 text-base',
    };

    // ── Detect if this is a binary preset (yesNo / trueFalse / activeInactive) ──
    // These get full bg color + tick/cross icons
    const POSITIVE_VALUES = new Set(['Y', true, 'A']);
    const NEGATIVE_VALUES = new Set(['N', false, 'I']);

    const isBinaryPreset = options.length === 2 &&
        POSITIVE_VALUES.has(options[0].value) &&
        NEGATIVE_VALUES.has(options[1].value);

    // ── Per-option style resolver ─────────────────────────────────────────────
    const getButtonStyle = (opt, idx, isSelected) => {
        if (isBinaryPreset) {
            const isPositive = POSITIVE_VALUES.has(opt.value);
            if (isSelected) {
                return isPositive
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'   // Yes / True / Active
                    : 'bg-gray-700 border-gray-700 text-white shadow-sm';  // No / False / Inactive
            }
            return 'bg-white border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-700';
        }

        // Custom options — blue bg when selected, white unselected
        if (isSelected) {
            const colorKey = opt.color ?? 'blue';
            const colorBgMap = {
                blue: 'bg-blue-600 border-blue-600 text-white shadow-sm',
                green: 'bg-green-600 border-green-600 text-white shadow-sm',
                emerald: 'bg-emerald-600 border-emerald-600 text-white shadow-sm',
                red: 'bg-red-600 border-red-600 text-white shadow-sm',
                amber: 'bg-amber-500 border-amber-500 text-white shadow-sm',
                violet: 'bg-violet-600 border-violet-600 text-white shadow-sm',
                gray: 'bg-gray-600 border-gray-600 text-white shadow-sm',
            };
            return colorBgMap[colorKey] ?? colorBgMap.blue;
        }

        return 'bg-white border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-700';
    };

    // ── Icon resolver ─────────────────────────────────────────────────────────
    const getIcon = (opt, isSelected) => {
        if (!isSelected) return null;

        if (isBinaryPreset) {
            const isPositive = POSITIVE_VALUES.has(opt.value);
            return isPositive
                ? <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />   // ✓ for Yes
                : <X className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />;  // ✗ for No
        }

        // Custom options — tick only
        return <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />;
    };

    const showError = error && (touched || forceShowError);

    return (
        <div className={`w-full ${className}`}>

            {/* Label */}
            {label && (
                <label className={`block text-sm font-medium text-gray-700 mb-1.5 ${label_class}`}>
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            {/* Toggle buttons */}
            <div className={`flex gap-2 ${layout === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'}`}>
                {options.map((opt, idx) => {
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
                                ${getButtonStyle(opt, idx, isSelected)}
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

export default InputToggle;


// ─── Usage Examples ───────────────────────────────────────────────────────────
/*

// 1. Yes / No  (same as old YesNoToggle)
<InputToggle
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

// 2. Gender (3 options, each with own color)
<InputToggle
    label="Gender"
    name="genderCode"
    value={formData.genderCode}
    onChange={handleChange('genderCode')}
    options={[
        { value: 'M', label: 'Male',   color: 'blue'    },
        { value: 'F', label: 'Female', color: 'violet'  },
        { value: 'O', label: 'Other',  color: 'emerald' },
    ]}
    validators={[Validator.isSelected('Please select gender.')]}
    onValidationChange={handleValidationChange}
    forceShowError={forceShowErrors}
    required
/>

// 3. Custom — any number of options
<InputToggle
    label="Blood Group"
    name="bloodGroup"
    value={formData.bloodGroup}
    onChange={handleChange('bloodGroup')}
    options={[
        { value: 'A+',  label: 'A+' },
        { value: 'A-',  label: 'A-' },
        { value: 'B+',  label: 'B+' },
        { value: 'B-',  label: 'B-' },
        { value: 'AB+', label: 'AB+' },
        { value: 'AB-', label: 'AB-' },
        { value: 'O+',  label: 'O+' },
        { value: 'O-',  label: 'O-' },
    ]}
    layout="horizontal"
    size="sm"
    validators={[Validator.isSelected('Please select blood group.')]}
    onValidationChange={handleValidationChange}
    forceShowError={forceShowErrors}
    required
/>

// 4. Allow deselect
<InputToggle
    label="Agree to Terms?"
    name="agreeTerms"
    value={formData.agreeTerms}
    onChange={handleChange('agreeTerms')}
    options={[{ value: 'Y', label: 'I Agree', color: 'green' }]}
    allowDeselect
/>

*/