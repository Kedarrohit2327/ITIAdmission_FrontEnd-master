import React, { useState, useRef, useEffect } from "react";
import { AlertCircle, CheckCircle, X, ChevronDown, Search, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { dropdownService } from "../../api/services/base/dropdownService";

const InputSelectDynamic = ({
    // Label and naming
    label,
    name,
    placeholder = "Select an option",

    // Options: Either static array OR API configuration
    options = [],                    // Static options array
    tableName,                       // API: Table name
    valueField,                      // API: Value field name
    textField,                       // API: Text field name
    iconField = "",                  // API: Icon field name
    descriptionField = "",           // API: Description field name
    groupField = "",                 // API: Group field name
    includeDefaultOption = false,     // API: Include "-- Select --" option
    includeAllOption = false,        // API: Include "-- All --" option
    filterField = "",                // API: Filter field for cascading
    filterValue = "",                // API: Filter value for cascading
    orderBy = "",                    // API: Sort order

    // Exclude specific values from the options list
    // e.g. excludeValues={['1', '2']} hides those options in the dropdown
    excludeValues = [],

    // Options appended at the end of the list (after excludeValues filtering)
    // e.g. appendOptions={[{ value: OTHER_VALUE, label: 'Other' }]}
    appendOptions = [],

    // Value and change handlers
    value = "",
    onChange,
    onBlur,
    onFocus,

    // Validation
    validators = [],
    onValidationChange,
    required = false,
    validateOnChange = true,
    validateOnBlur = true,
    forceShowError = false,

    // UI customization
    disabled = false,
    searchable = false,
    clearable = false,
    className = "",
    helperText = "",
    maxHeight = "300px",
    showRefreshButton = false,       // Show refresh button for API data

    // React Query configuration (for API mode)
    enabled = true,
    staleTime,
    gcTime,
    refetchInterval,

    ...props
}) => {
    // Determine if we're in API mode or static mode
    const isApiMode = !!tableName && !!valueField && !!textField;

    // Local state
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [error, setError] = useState(null);
    const [touched, setTouched] = useState(false);
    const [isValidating, setIsValidating] = useState(false);

    const selectRef = useRef(null);
    const dropdownRef = useRef(null);
    const searchInputRef = useRef(null);
    const debounceTimer = useRef(null);
    const hasReportedError = useRef(false);
    const [openUpward, setOpenUpward] = useState(false);
    // Fixed position coords so dropdown escapes overflow:hidden parents (e.g. FormCard)
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });

    // ========================================
    // API MODE: Fetch data using React Query
    // ========================================
    const queryKey = isApiMode ? [
        "dropdown",
        tableName,
        filterValue || "",
        filterField || "",
        includeDefaultOption,
        includeAllOption,
    ] : null;

    const {
        data: apiData,
        isLoading: apiLoading,
        isFetching: apiFetching,
        isError: apiError,
        error: apiErrorMessage,
        refetch: apiRefetch
    } = useQuery({
        queryKey,
        queryFn: () =>
            dropdownService.getDropdownData({
                tableName,
                valueField,
                textField,
                iconField,
                descriptionField,
                groupField,
                includeDefaultOption,
                includeAllOption,
                filterField,
                filterValue,
                orderBy: orderBy || textField,
            }),
        meta: { hideLoader: true },
        enabled: isApiMode && enabled && !!tableName,
        staleTime,
        gcTime,
        refetchInterval,
        retry: (failureCount, error) => {
            const status = error.status || 0;
            const code = error.code || "";

            // Never retry: not-found or server-side timeout/overload
            if (status === 404 || error.message?.includes("404")) return false;
            if (status === 408 || status === 503 || status === 504) return false;
            if (code === "DB_TIMEOUT" || code === "TIMEOUT") return false;

            // One retry for genuine transient failures
            return failureCount < 1;
        },
        retryDelay: 1500,   // wait 1.5 s before the single retry
    });

    // Determine which options to use (static or API)
    const activeOptions = isApiMode ? (apiData || []) : options;
    const isLoadingData = isApiMode && apiLoading;
    const isFetchingData = isApiMode && apiFetching;
    const hasDataError = isApiMode && apiError;
    const dataErrorMessage = isApiMode ? apiErrorMessage?.message : null;

    // ========================================
    // VALIDATION
    // ========================================
    const runValidation = async (val) => {
        if (validators.length === 0) {
            return null;
        }

        setIsValidating(true);

        for (const validator of validators) {
            let validationError = null;

            if (typeof validator === "function") {
                validationError = await validator(val);
            } else {
                validationError = validator;
            }

            if (validationError) {
                setIsValidating(false);
                return validationError;
            }
        }

        setIsValidating(false);
        return null;
    };

    // Create combined validators (includes API error and value-not-found checks)
    const getCombinedValidators = () => {
        const combined = [...validators];

        // Add validator for API loading error
        if (hasDataError) {
            combined.push(() => `Failed to load options: ${dataErrorMessage}`);
        }

        // Add validator for value not found in options (after data loads)
        if (!isLoadingData && !hasDataError && value && activeOptions.length > 0) {
            const valueExists = activeOptions.some(option => option.value === value)
                || appendOptions.some(option => option.value === value);
            if (!valueExists) {
                combined.push(
                    () => `Selected value "${value}" is not available in the options`
                );
            }
        }

        return combined;
    };

    // ========================================
    // EFFECTS
    // ========================================

    // Handle click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (selectRef.current && !selectRef.current.contains(event.target)) {
                setIsOpen(false);
                setSearchTerm("");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Reposition (or close) the fixed dropdown on scroll / resize so it
    // stays aligned with its trigger even inside scrollable containers.
    useEffect(() => {
        if (!isOpen) return;

        const handleRepositionOrClose = () => {
            if (!selectRef.current) { setIsOpen(false); return; }
            const rect = selectRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            const dropdownHeight = 320;
            const shouldOpenUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

            setOpenUpward(shouldOpenUpward);
            setDropdownPos({
                left: rect.left,
                width: rect.width,
                top: shouldOpenUpward ? rect.top - 4 : rect.bottom + 4,
            });
        };

        window.addEventListener("scroll", handleRepositionOrClose, true);
        window.addEventListener("resize", handleRepositionOrClose);
        return () => {
            window.removeEventListener("scroll", handleRepositionOrClose, true);
            window.removeEventListener("resize", handleRepositionOrClose);
        };
    }, [isOpen]);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen && searchable && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen, searchable]);

    // Report API loading error to parent
    useEffect(() => {
        if (hasDataError && onValidationChange && !hasReportedError.current) {
            const errorMessage = `Failed to load ${label || name}: ${dataErrorMessage}`;
            onValidationChange(name, errorMessage, label || name);
            hasReportedError.current = true;
        }

        if (!hasDataError && hasReportedError.current) {
            hasReportedError.current = false;
            if (onValidationChange) {
                runValidationAndReport(value);
            }
        }
    }, [hasDataError, dataErrorMessage, name, label, onValidationChange]);

    // Mark as touched and run validation when forceShowError becomes true
    useEffect(() => {
        if (forceShowError) {
            setTouched(true);
            runValidationAndReport(value);
        }
    }, [forceShowError]);

    // Validate when value changes (if validateOnChange is true)
    useEffect(() => {
        if (validateOnChange && touched) {
            runValidationAndReport(value);
        }
    }, [value, validateOnChange, touched]);

    // Helper function to run validation and report to parent
    const runValidationAndReport = async (val) => {
        const combinedValidators = getCombinedValidators();

        if (combinedValidators.length === 0) {
            setError(null);
            if (onValidationChange) {
                onValidationChange(name, null, label || name);
            }
            return;
        }

        setIsValidating(true);

        for (const validator of combinedValidators) {
            let validationError = null;

            if (typeof validator === "function") {
                validationError = await validator(val);
            } else {
                validationError = validator;
            }

            if (validationError) {
                setIsValidating(false);
                setError(validationError);
                if (onValidationChange) {
                    onValidationChange(name, validationError, label || name);
                }
                return;
            }
        }

        setIsValidating(false);
        setError(null);
        if (onValidationChange) {
            onValidationChange(name, null, label || name);
        }
    };

    // ========================================
    // EVENT HANDLERS
    // ========================================

    // Filter options based on search term, then exclude specified values
    const filteredOptions = (() => {
        // 1. Start with all active options
        let opts = activeOptions;

        // 2. Apply excludeValues — remove any option whose value is in the exclude list
        if (excludeValues && excludeValues.length > 0) {
            const excluded = excludeValues.map(String);
            opts = opts.filter((opt) => !excluded.includes(String(opt.value)));
        }

        // 3. Apply search filter
        if (searchable && searchTerm) {
            opts = opts.filter((opt) =>
                opt.label.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // 4. Append extra options at the end (filtered by search term if applicable)
        if (appendOptions && appendOptions.length > 0) {
            const filteredAppended = searchable && searchTerm
                ? appendOptions.filter((opt) =>
                    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
                )
                : appendOptions;
            opts = [...opts, ...filteredAppended];
        }

        return opts;
    })();

    // Get selected option (check activeOptions first, then appendOptions)
    const selectedOption = activeOptions.find((opt) => opt.value === value)
        ?? appendOptions.find((opt) => opt.value === value);

    // Handle option selection
    const handleSelect = async (option) => {
        setTouched(true);
        setIsOpen(false);
        setSearchTerm("");

        if (onChange) {
            onChange(option.value);
        }

        // Validation will run via useEffect when value changes
    };

    // Handle clear
    const handleClear = async (e) => {
        e.stopPropagation();
        setTouched(true);

        if (onChange) {
            onChange("");
        }

        // Validation will run via useEffect when value changes
    };

    // Handle toggle dropdown
    const handleToggle = () => {
        if (!disabled && !isLoadingData) {
            if (!isOpen && selectRef.current) {
                const rect = selectRef.current.getBoundingClientRect();
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                const dropdownHeight = 320;
                const shouldOpenUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

                setOpenUpward(shouldOpenUpward);
                setDropdownPos({
                    left: rect.left,
                    width: rect.width,
                    top: shouldOpenUpward
                        ? rect.top - 4          // anchor to top of trigger; dropdown grows upward
                        : rect.bottom + 4,      // anchor to bottom of trigger; dropdown grows downward
                });
            }
            setIsOpen(!isOpen);
            setIsFocused(true);
            if (onFocus) {
                onFocus({ target: { name, value } });
            }
        }
    };

    // Handle blur
    const handleBlur = async () => {
        setIsFocused(false);
        setTouched(true);

        if (validateOnBlur) {
            await runValidationAndReport(value);
        }

        if (onBlur) {
            onBlur({ target: { name, value } });
        }
    };

    // Handle refresh (API mode only)
    const handleRefresh = () => {
        if (isApiMode && apiRefetch) {
            apiRefetch();
        }
    };

    // ========================================
    // UI HELPERS
    // ========================================

    // Determine border color
    const getBorderColor = () => {
        if (disabled || isLoadingData) return 'border-gray-300';
        if (error && (touched || forceShowError)) return 'border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50';
        if (!error && (touched || forceShowError) && value) return 'border-green-400 focus:border-green-500 focus:ring-green-500 bg-green-50';
        if (isOpen) return 'border-blue-500 ring-2 ring-blue-200 bg-white';
        return 'border-gray-300 hover:border-gray-400 bg-white';
    };

    const showError = (touched || forceShowError) && error;
    const showSuccess = (touched || forceShowError) && !error && value && validators.length > 0;

    // ========================================
    // LOADING STATE (API MODE)
    // ========================================
    if (isLoadingData) {
        return (
            <div className={`w-full ${className}`}>
                {label && (
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}
                <div className="relative">
                    <div className="flex items-center justify-between px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed">
                        <span className="text-gray-400">Loading options...</span>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    </div>
                    {helperText && (
                        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
                    )}
                </div>
            </div>
        );
    }

    // ========================================
    // ERROR STATE (API MODE)
    // ========================================
    if (hasDataError) {
        return (
            <div className={`w-full ${className}`}>
                {label && (
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}
                <div className="relative">
                    <div className="flex items-center justify-between px-3 py-2 border border-red-500 rounded-lg bg-red-50 cursor-not-allowed">
                        <span className="text-red-700 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5" />
                            Failed to load options
                        </span>
                    </div>
                    <div className="mt-1 text-sm">
                        <p className="text-red-600 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {dataErrorMessage}
                            <button
                                type="button"
                                onClick={handleRefresh}
                                className="ml-2 text-blue-600 hover:text-blue-700 underline"
                            >
                                Retry
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // ========================================
    // MAIN RENDER
    // ========================================
    return (
        <div className={`w-full ${className}`}>
            {/* Label */}
            {label && (
                <label
                    htmlFor={name}
                    className="block text-sm font-medium text-gray-700 mb-1"
                >
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            {/* Select Container */}
            <div className="relative" ref={selectRef}>
                {/* Select Button */}
                <div
                    className={`
                        flex items-center justify-between
                        px-3 py-2 border rounded-lg cursor-pointer
                        ${getBorderColor()}
                        ${disabled || isLoadingData ? "bg-gray-100 cursor-not-allowed" : ""}
                        transition-all duration-200
                    `}
                    onClick={handleToggle}
                    onBlur={handleBlur}
                    tabIndex={disabled || isLoadingData ? -1 : 0}
                >
                    <span
                        className={`flex-1 flex items-center gap-2 ${!selectedOption ? "text-gray-400" : "text-gray-900"}`}
                    >
                        {selectedOption?.icon && (
                            <span className="shrink-0 flex items-center">{selectedOption.icon}</span>
                        )}
                        <span>
                            {selectedOption ? selectedOption.label : placeholder}
                            {isFetchingData && !isLoadingData && (
                                <span className="ml-2 text-xs text-gray-400">(refreshing...)</span>
                            )}
                        </span>
                    </span>

                    <div className="flex items-center gap-2">
                        {/* Validation Icons */}
                        {!isValidating && !isFetchingData && (
                            <>
                                {showError && <AlertCircle className="w-5 h-5 text-red-500" />}
                                {showSuccess && (
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                )}
                            </>
                        )}

                        {/* Validating Spinner */}
                        {isValidating && (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        )}

                        {/* Refresh Button (API mode only) */}
                        {isApiMode && showRefreshButton && !disabled && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleRefresh();
                                }}
                                disabled={isFetchingData}
                                className="text-gray-400 hover:text-gray-600 focus:outline-none disabled:opacity-50"
                                tabIndex={-1}
                                title="Refresh options"
                            >
                                <RefreshCw className={`w-4 h-4 ${isFetchingData ? 'animate-spin' : ''}`} />
                            </button>
                        )}

                        {/* Clear Button */}
                        {clearable && value && !disabled && !isLoadingData && (
                            <button
                                type="button"
                                onClick={handleClear}
                                className="text-gray-400 hover:text-gray-600 focus:outline-none"
                                tabIndex={-1}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}

                        {/* Dropdown Arrow */}
                        <ChevronDown
                            className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""
                                }`}
                        />
                    </div>
                </div>

                {/* Dropdown Menu — rendered with position:fixed so it escapes
                    any overflow:hidden/scroll parent (e.g. FormCard, modals). */}
                {isOpen && !disabled && !isLoadingData && (
                    <div
                        ref={dropdownRef}
                        className="fixed z-9999 bg-white border border-gray-300 rounded-lg shadow-lg overflow-hidden"
                        style={{
                            left: dropdownPos.left,
                            width: dropdownPos.width,
                            maxHeight: maxHeight,
                            ...(openUpward
                                ? { bottom: window.innerHeight - dropdownPos.top, top: "auto" }
                                : { top: dropdownPos.top, bottom: "auto" }
                            ),
                        }}
                    >
                        {/* Search Input */}
                        {searchable && (
                            <div className="p-2 border-b border-gray-200">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        placeholder="Search..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Options List */}
                        <div className="max-h-60 overflow-y-auto">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((option) => (
                                    <div
                                        key={option.value}
                                        className={`
                      px-3 py-2 cursor-pointer transition-colors
                      ${option.value === value ? "bg-blue-50 text-blue-700" : "hover:bg-gray-100"}
                    `}
                                        onClick={() => handleSelect(option)}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 flex-1">
                                                {option.icon && (
                                                    <span className="shrink-0 flex items-center">{option.icon}</span>
                                                )}
                                                <div className="flex flex-col">
                                                    <span className={`font-medium ${option.value === value ? 'text-blue-700' : 'text-gray-900'}`}>
                                                        {option.label}
                                                    </span>
                                                    {option.description && (
                                                        <span className="text-xs text-gray-500 mt-0.5">
                                                            {option.description}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            {option.value === value && (
                                                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="px-3 py-4 text-center text-gray-500">
                                    No options found
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Helper Text or Error Message */}
            {(helperText || showError) && (
                <div className="mt-1 text-sm">
                    {showError ? (
                        <p className="text-red-600 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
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

export default InputSelectDynamic;