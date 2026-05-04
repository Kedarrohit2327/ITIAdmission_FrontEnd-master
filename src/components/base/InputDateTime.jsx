import React, { useState, useRef, useEffect, useCallback } from "react";
import { Calendar, Clock, AlertCircle, CheckCircle } from "lucide-react";
import { createPortal } from "react-dom";

// ─── Parse "dd-mm-yyyy HH:mm" ────────────────────────────────────────────────
const parseDateTime = (str) => {
  if (!str) return null;
  const [datePart, timePart] = str.split(" ");
  if (!datePart) return null;
  const [day, month, year] = datePart.split("-");
  const [hour = "00", minute = "00"] = (timePart || "").split(":");
  const d = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  return isNaN(d.getTime()) ? null : d;
};

// ─── Format → dd-mm-yyyy HH:mm ───────────────────────────────────────────────
const formatDateTime = (date) => {
  if (!date) return "";
  return (
    [
      String(date.getDate()).padStart(2, "0"),
      String(date.getMonth() + 1).padStart(2, "0"),
      date.getFullYear(),
    ].join("-") +
    " " +
    String(date.getHours()).padStart(2, "0") +
    ":" +
    String(date.getMinutes()).padStart(2, "0")
  );
};

// ─── InputDateTime ────────────────────────────────────────────────────────────
const InputDateTime = ({
  label,
  name,
  value = "",
  onChange,
  required = false,
  disabled = false,
  validators = [],
  onValidationChange,
  forceShowError = false,
  validateOnChange = true,
  validateOnBlur = true,
}) => {
  const [localValue, setLocalValue]     = useState(value);
  const [selectedDate, setSelectedDate] = useState(parseDateTime(value));
  const [isOpen, setIsOpen]             = useState(false);
  const [currentMonth, setCurrentMonth] = useState(parseDateTime(value) || new Date());
  const [hour, setHour]     = useState(parseDateTime(value) ? String(parseDateTime(value).getHours()).padStart(2, "0") : "09");
  const [minute, setMinute] = useState(parseDateTime(value) ? String(parseDateTime(value).getMinutes()).padStart(2, "0") : "00");

  const [error, setError]     = useState(null);
  const [touched, setTouched] = useState(false);

  const inputRef    = useRef();
  const calendarRef = useRef();

  // Keep validators in a ref so effects always see latest version
  const validatorsRef = useRef(validators);
  useEffect(() => { validatorsRef.current = validators; }, [validators]);

  // ── Run validators ────────────────────────────────────────────────────────
  const runValidation = useCallback(async (val) => {
    const vlist = validatorsRef.current;
    if (!vlist || vlist.length === 0) {
      setError(null);
      onValidationChange?.(name, null, label || name);
      return null;
    }
    for (const validator of vlist) {
      const result = typeof validator === "function" ? await validator(val) : validator;
      if (result) {
        setError(result);
        onValidationChange?.(name, result, label || name);
        return result;
      }
    }
    setError(null);
    onValidationChange?.(name, null, label || name);
    return null;
  }, [name, label, onValidationChange]);

  // ── Sync when value prop changes ──────────────────────────────────────────
  useEffect(() => {
    setLocalValue(value);
    const parsed = parseDateTime(value);
    if (parsed) {
      setSelectedDate(parsed);
      setCurrentMonth(parsed);
      setHour(String(parsed.getHours()).padStart(2, "0"));
      setMinute(String(parsed.getMinutes()).padStart(2, "0"));
    }
  }, [value]);

  // ── forceShowError ────────────────────────────────────────────────────────
  useEffect(() => {
    if (forceShowError) {
      setTouched(true);
      runValidation(value);
    }
  }, [forceShowError]); // eslint-disable-line

  // ── validateOnChange ──────────────────────────────────────────────────────
  useEffect(() => {
    if (validateOnChange && touched) {
      runValidation(value);
    }
  }, [value]); // eslint-disable-line

  // ── Close on outside click ────────────────────────────────────────────────
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        calendarRef.current && !calendarRef.current.contains(e.target) &&
        inputRef.current && !inputRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── Derived display flags ─────────────────────────────────────────────────
  const showError   = (touched || forceShowError) && !!error;
  const showSuccess = (touched || forceShowError) && !error && !!value && validators.length > 0;

  // ── Border class ──────────────────────────────────────────────────────────
  const getBorderClass = () => {
    if (disabled)    return "border-gray-300 bg-gray-100 cursor-not-allowed";
    if (showError)   return "border-red-400 bg-red-50";
    if (showSuccess) return "border-green-400 bg-green-50";
    if (isOpen)      return "border-blue-500 ring-2 ring-blue-200 bg-white";
    return "border-gray-200 hover:border-gray-400 bg-white";
  };

  // ── Calendar helpers ──────────────────────────────────────────────────────
  const daysInMonth = (date) => {
    const year = date.getFullYear(), month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const total    = new Date(year, month + 1, 0).getDate();
    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: total }, (_, i) => new Date(year, month, i + 1)),
    ];
  };

  // ── Commit value ──────────────────────────────────────────────────────────
  const commit = (date, h, m) => {
    const d = new Date(date);
    d.setHours(Number(h));
    d.setMinutes(Number(m));
    const formatted = formatDateTime(d);
    setLocalValue(formatted);
    onChange?.(formatted);
    setTouched(true);
    runValidation(formatted);
  };

  const selectDate = (date) => {
    setSelectedDate(date);
    commit(date, hour, minute);
    setIsOpen(false);
  };

  const handleHourChange = (e) => {
    const h = e.target.value;
    setHour(h);
    if (selectedDate) commit(selectedDate, h, minute);
  };

  const handleMinuteChange = (e) => {
    const m = e.target.value;
    setMinute(m);
    if (selectedDate) commit(selectedDate, hour, m);
  };

  const handleBlur = () => {
    if (validateOnBlur) {
      setTouched(true);
      runValidation(value);
    }
  };

  const days = daysInMonth(currentMonth);

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="w-full relative">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input */}
      <div className="relative mt-1">
        <input
          ref={inputRef}
          value={localValue}
          readOnly
          onClick={() => {
            if (!disabled) {
              setIsOpen((o) => !o);
              setTouched(true);
            }
          }}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder="dd-mm-yyyy HH:mm"
          className={`
            w-full border px-3 py-2 rounded-lg cursor-pointer text-sm text-gray-700
            focus:outline-none transition-all duration-200 pr-20
            ${getBorderClass()}
          `}
        />

        {/* Icons: validation + calendar */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
          {showError   && <AlertCircle className="w-4 h-4 text-red-500"   />}
          {showSuccess && <CheckCircle className="w-4 h-4 text-green-500" />}
          <Calendar className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Error message */}
      {showError && (
        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}

      {/* Calendar portal */}
      {isOpen &&
        createPortal(
          <div
            ref={calendarRef}
            className="fixed bg-white border border-gray-200 shadow-lg p-4 w-80 z-[9999] rounded-lg"
            style={{
              top:  inputRef.current?.getBoundingClientRect().bottom + 4,
              left: inputRef.current?.getBoundingClientRect().left,
            }}
          >
            {/* Month Navigation */}
            <div className="flex justify-between items-center mb-3">
              <button type="button" className="text-gray-500 hover:text-gray-800 px-1"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
                ◀
              </button>
              <span className="font-semibold text-sm">
                {currentMonth.toLocaleString("default", { month: "long" })} {currentMonth.getFullYear()}
              </span>
              <button type="button" className="text-gray-500 hover:text-gray-800 px-1"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
                ▶
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {["Su","Mo","Tu","We","Th","Fr","Sa"].map((d) => (
                <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1 mb-3">
              {days.map((d, i) =>
                d ? (
                  <button key={i} type="button" onClick={() => selectDate(d)}
                    className={`p-1 text-sm rounded hover:bg-blue-50 hover:text-blue-600 transition-colors ${
                      selectedDate?.toDateString() === d.toDateString()
                        ? "bg-blue-600 text-white hover:bg-blue-600 hover:text-white"
                        : "text-gray-700"
                    }`}>
                    {d.getDate()}
                  </button>
                ) : <div key={i} />
              )}
            </div>

            {/* Time picker */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
              <Clock className="w-4 h-4 text-gray-400" />
              <select value={hour} onChange={handleHourChange}
                className="border border-gray-200 rounded px-2 py-1 text-sm text-gray-700 focus:outline-none">
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={String(i).padStart(2, "0")}>{String(i).padStart(2, "0")}</option>
                ))}
              </select>
              <span className="text-gray-500">:</span>
              <select value={minute} onChange={handleMinuteChange}
                className="border border-gray-200 rounded px-2 py-1 text-sm text-gray-700 focus:outline-none">
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={String(i).padStart(2, "0")}>{String(i).padStart(2, "0")}</option>
                ))}
              </select>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default InputDateTime;