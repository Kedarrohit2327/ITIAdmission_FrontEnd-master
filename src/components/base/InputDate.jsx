import React, { useState, useRef, useEffect } from "react";
import { Calendar, AlertCircle, CheckCircle, X } from "lucide-react";
import { createPortal } from "react-dom";

// Parse "dd/mm/yyyy" string → Date object
const parseDateStr = (str) => {
    if (!str) return null;
    const [day, month, year] = str.split("/");
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    return isNaN(d.getTime()) ? null : d;
};

// Format Date object → "dd/mm/yyyy"
const formatDate = (date) => {
    if (!date) return "";
    return [
        String(date.getDate()).padStart(2, "0"),
        String(date.getMonth() + 1).padStart(2, "0"),
        date.getFullYear(),
    ].join("/");
};

const InputDate = ({
    // Label & naming
    label,
    name,
    placeholder = "dd/mm/yyyy",

    // Value & handlers
    value = "",
    onChange,
    onBlur,
    onFocus,

    // Validation
    validators = [],
    helperText = "",
    disabled = false,
    required = false,
    validateOnChange = true,
    validateOnBlur = true,
    onValidationChange,
    forceShowError = false,
    debounceMs = 300,

    // Date range
    minDate = null,
    maxDate = null,

    // UI
    prefix = null,
    suffix = null,
    clearable = false,
    className = "",
    inputClassName = "",
    calendarClassName = "",

    // Default calendar start — "dd/mm/yyyy"
    defaultDate = null,

    ...props
}) => {

    // ─── helpers to resolve min/max ────────────────────────────────────────────
    const resolveMinDate = () => {
        if (!minDate || minDate === "past") return null;
        if (minDate === "current") { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
        if (minDate instanceof Date) return minDate;
        return new Date(minDate);
    };

    const resolveMaxDate = () => {
        if (!maxDate || maxDate === "future") return null;
        if (maxDate === "current" || maxDate === "past") { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
        if (maxDate instanceof Date) return maxDate;
        return new Date(maxDate);
    };

    // Derive the initial calendar month once
    // Priority: defaultDate → value → smart range default → today
    const getInitialMonth = () => {
        const seed = defaultDate || value;
        if (seed) {
            const d = parseDateStr(seed);
            if (d) return new Date(d.getFullYear(), d.getMonth(), 1);
        }
        const minD = resolveMinDate();
        const maxD = resolveMaxDate();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (maxD && maxD < today) return new Date(maxD.getFullYear(), maxD.getMonth(), 1);
        if (minD && minD > today) return new Date(minD.getFullYear(), minD.getMonth(), 1);
        return new Date(today.getFullYear(), today.getMonth(), 1);
    };

    // ─── state ─────────────────────────────────────────────────────────────────
    const [localValue, setLocalValue] = useState(value);
    const [error, setError] = useState(null);
    const [touched, setTouched] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(getInitialMonth);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

    // ─── refs ───────────────────────────────────────────────────────────────────
    const debounceTimer = useRef(null);
    const containerRef = useRef(null);
    const calendarRef = useRef(null);
    const inputRef = useRef(null);

    // ─── constants ──────────────────────────────────────────────────────────────
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // ─── effects ────────────────────────────────────────────────────────────────

    // Sync external value
    useEffect(() => { setLocalValue(value); }, [value]);

    // forceShowError — run validation without flash
    useEffect(() => {
        if (!forceShowError) return;
        setTouched(true);
        (async () => {
            const err = await runValidation(value);
            setError(err);
            onValidationChange?.(name, err, label || name);
        })();
    }, [forceShowError]); // eslint-disable-line

    // Click outside → close
    useEffect(() => {
        if (!isCalendarOpen) return;
        const onDown = (e) => {
            if (!containerRef.current?.contains(e.target) &&
                !calendarRef.current?.contains(e.target)) {
                setIsCalendarOpen(false);
            }
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, [isCalendarOpen]);

    // Position calendar — touches input border, flips upward only if truly not enough space below
    useEffect(() => {
        if (!isCalendarOpen || !inputRef.current) return;
        const CALENDAR_WIDTH = 288; // w-72 = 18rem = 288px

        const update = () => {
            const r = inputRef.current?.getBoundingClientRect();
            if (!r) return;

            // Use actual rendered height if calendar is already in DOM, else estimate
            const calendarHeight = calendarRef.current?.offsetHeight || 300;

            const spaceBelow = window.innerHeight - r.bottom;
            const spaceAbove = r.top;
            const openUpward = spaceBelow < calendarHeight && spaceAbove >= calendarHeight;

            const top = openUpward
                ? r.top - calendarHeight
                : r.bottom;

            // Clamp left so calendar never overflows right edge of viewport
            const maxLeft = window.innerWidth - CALENDAR_WIDTH - 8;
            const left = Math.max(8, Math.min(r.left, maxLeft));

            setDropdownPosition({ top, left, openUpward });
        };

        // Run once after paint so calendarRef.current has its real height
        const frame = requestAnimationFrame(update);
        window.addEventListener("scroll", update, true);
        window.addEventListener("resize", update);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", update, true);
            window.removeEventListener("resize", update);
        };
    }, [isCalendarOpen]);

    // ─── validation ─────────────────────────────────────────────────────────────
    const runValidation = async (val) => {
        if (!validators.length) return null;
        setIsValidating(true);
        for (const v of validators) {
            const err = typeof v === "function" ? await v(val) : v;
            if (err) { setIsValidating(false); return err; }
        }
        setIsValidating(false);
        return null;
    };

    // ─── date helpers ────────────────────────────────────────────────────────────
    const isDateDisabled = (date) => {
        const minD = resolveMinDate();
        const maxD = resolveMaxDate();
        if (minD && date < minD) return true;
        if (maxD && date > maxD) return true;
        return false;
    };

    const getDaysInMonth = (d) => {
        const year = d.getFullYear(), month = d.getMonth();
        const start = new Date(year, month, 1).getDay();
        const total = new Date(year, month + 1, 0).getDate();
        return [
            ...Array(start).fill(null),
            ...Array.from({ length: total }, (_, i) => new Date(year, month, i + 1)),
        ];
    };

    const isSameDay = (a, b) =>
        a && b &&
        a.getDate() === b.getDate() &&
        a.getMonth() === b.getMonth() &&
        a.getFullYear() === b.getFullYear();

    // ─── event handlers ──────────────────────────────────────────────────────────
    const handleInputClick = () => {
        if (disabled) return;
        // When reopening with an existing value, jump to that month
        if (!isCalendarOpen && localValue) {
            const d = parseDateStr(localValue);
            if (d) setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
        }
        setIsCalendarOpen((prev) => !prev);
        onFocus?.({ target: { name, value: localValue } });
    };

    const handleDateSelect = async (date) => {
        if (isDateDisabled(date)) return;
        const formatted = formatDate(date);
        setLocalValue(formatted);
        setTouched(true);
        setIsCalendarOpen(false);
        onChange?.(formatted);

        // FIX: pass formatted directly — don't rely on touched state
        if (validateOnChange) {
            const err = await runValidation(formatted);
            setError(err);
            onValidationChange?.(name, err, label || name);
        }
    };

    const handleBlur = async (e) => {
        setTouched(true);
        if (validateOnBlur) {
            clearTimeout(debounceTimer.current);
            const err = await runValidation(localValue);
            setError(err);
            onValidationChange?.(name, err, label || name);
        }
        onBlur?.(e);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        setLocalValue("");
        setError(null);
        setTouched(false);
        onChange?.("");
        onValidationChange?.(name, null, label || name);
    };

    // ─── year / month dropdown helpers ───────────────────────────────────────────
    const handleYearChange = (e) => {
        const newYear = parseInt(e.target.value);
        const minD = resolveMinDate();
        const maxD = resolveMaxDate();
        let newMonth = currentMonth.getMonth();

        if (minD && newYear === minD.getFullYear() && newMonth < minD.getMonth())
            newMonth = minD.getMonth();
        if (maxD && newYear === maxD.getFullYear() && newMonth > maxD.getMonth())
            newMonth = maxD.getMonth();

        setCurrentMonth(new Date(newYear, newMonth, 1));
    };

    const getYearRange = () => {
        const minY = 1900;
        const maxY = resolveMaxDate()?.getFullYear() ?? (new Date().getFullYear() + 50);
        return Array.from({ length: maxY - minY + 1 }, (_, i) => minY + i);
    };

    const getMonthOptions = () => {
        const maxD = resolveMaxDate();
        const yr = currentMonth.getFullYear();
        const maxM = (maxD && yr === maxD.getFullYear()) ? maxD.getMonth() : 11;
        return monthNames
            .map((m, i) => ({ label: m, value: i }))
            .filter(({ value }) => value <= maxM);
    };

    // ─── UI helpers ──────────────────────────────────────────────────────────────
    const showError = error && (touched || forceShowError);
    const showSuccess = !error && (touched || forceShowError) && localValue;

    const getBorderColor = () => {
        if (disabled) return "border-gray-300";
        if (showError) return "border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50";
        if (showSuccess) return "border-green-400 focus:border-green-500 focus:ring-green-500 bg-green-50";
        return "border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white";
    };

    const days = getDaysInMonth(currentMonth);

    // ─── render ──────────────────────────────────────────────────────────────────
    return (
        <div className={`w-full ${className}`} ref={containerRef}>

            {/* Label */}
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            {/* Input */}
            <div className="relative">
                {prefix && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10">
                        {prefix}
                    </div>
                )}

                <input
                    ref={inputRef}
                    id={name}
                    name={name}
                    type="text"
                    value={localValue}
                    readOnly
                    onClick={handleInputClick}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`
                        w-full px-3 py-2 border rounded-lg cursor-pointer
                        ${prefix ? "pl-10" : ""}
                        ${suffix || clearable ? "pr-24" : "pr-10"}
                        ${getBorderColor()}
                        ${disabled ? "bg-gray-100 cursor-not-allowed" : ""}
                        transition-colors duration-200 focus:outline-none focus:ring-2
                        ${inputClassName}
                    `}
                    {...props}
                />

                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {!isValidating && <>
                        {showError && <AlertCircle className="w-5 h-5 text-red-500" />}
                        {showSuccess && <CheckCircle className="w-5 h-5 text-green-500" />}
                    </>}
                    {isValidating && (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />
                    )}
                    {clearable && localValue && !disabled && (
                        <button type="button" onClick={handleClear}
                            className="text-gray-400 hover:text-gray-600 focus:outline-none" tabIndex={-1}>
                            <X className="w-4 h-4" />
                        </button>
                    )}
                    {suffix
                        ? <span className="text-gray-400 pointer-events-none">{suffix}</span>
                        : <Calendar className="w-4 h-4 text-gray-400 pointer-events-none" />
                    }
                </div>
            </div>

            {/* Calendar Portal */}
            {isCalendarOpen && createPortal(
                <div
                    ref={calendarRef}
                    className={`fixed z-9999 bg-white border border-gray-300 shadow-lg p-3 w-72 ${calendarClassName}
                        ${dropdownPosition.openUpward ? 'rounded-t-lg rounded-b-none' : 'rounded-b-lg rounded-t-none'}`}
                    style={{ top: dropdownPosition.top, left: dropdownPosition.left }}
                >
                    {/* Header: ← Year Month → */}
                    <div className="flex items-center gap-1 mb-3">

                        {/* Prev */}
                        <button type="button"
                            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                            className="p-1 hover:bg-gray-100 rounded shrink-0">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        {/* Year dropdown */}
                        <select
                            value={currentMonth.getFullYear()}
                            onChange={handleYearChange}
                            onClick={(e) => e.stopPropagation()}
                            className="w-20 text-sm font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded px-1 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {getYearRange().map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>

                        {/* Month dropdown — filtered to valid months for selected year */}
                        <select
                            value={currentMonth.getMonth()}
                            onChange={(e) =>
                                setCurrentMonth(new Date(currentMonth.getFullYear(), parseInt(e.target.value), 1))
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="flex-1 text-sm font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded px-1 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {getMonthOptions().map(({ label: m, value: i }) => (
                                <option key={i} value={i}>{m}</option>
                            ))}
                        </select>

                        {/* Next */}
                        <button type="button"
                            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                            className="p-1 hover:bg-gray-100 rounded shrink-0">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>

                    </div>

                    {/* Day names */}
                    <div className="grid grid-cols-7 mb-1">
                        {dayNames.map((d) => (
                            <div key={d} className="text-center text-xs font-medium text-gray-500 py-1">{d}</div>
                        ))}
                    </div>

                    {/* Days */}
                    <div className="grid grid-cols-7">
                        {days.map((day, i) => {
                            if (!day) return <div key={`e-${i}`} />;
                            const isSelected = isSameDay(day, parseDateStr(localValue));
                            const isToday = isSameDay(day, new Date());
                            const isDisabled = isDateDisabled(day);
                            return (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => handleDateSelect(day)}
                                    disabled={isDisabled}
                                    className={`
                    text-sm rounded-md py-1.5 transition-colors
                    ${isSelected ? "bg-blue-500 text-white font-semibold"
                                            : isToday ? "bg-blue-50 text-blue-600 font-semibold"
                                                : "hover:bg-gray-100 text-gray-700"}
                    ${isDisabled ? "text-gray-300 cursor-not-allowed hover:bg-transparent" : "cursor-pointer"}
                  `}
                                >
                                    {day.getDate()}
                                </button>
                            );
                        })}
                    </div>
                </div>,
                document.body
            )}

            {/* Helper / Error */}
            {(helperText || showError) && (
                <div className="mt-1 text-sm">
                    {showError
                        ? <p className="text-red-600 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />{error}
                        </p>
                        : <p className="text-gray-500">{helperText}</p>
                    }
                </div>
            )}

        </div>
    );
};

export default InputDate;