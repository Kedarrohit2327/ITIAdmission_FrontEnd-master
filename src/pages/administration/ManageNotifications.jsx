import React, { useState, useCallback } from "react";
import { Pencil, Trash2, X, Plus, Bell, Save, CheckCircle, ChevronDown } from "lucide-react";
import FormCard        from '../../components/base/FormCard';
import InputSelectDynamic from '../../components/base/InputSelectDynamic';
import InputText       from '../../components/base/InputText';
import InputDateTime   from '../../components/base/InputDateTime';
import UploadDocument  from '../../components/base/UploadDocument';
import Validator       from '../../utils/validator';

// ═══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════════════
const getCurrentDateTime = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

const translateToMarathi = async (text) => {
  if (!text?.trim()) return "";
  try {
    const res  = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=mr&dt=t&q=${encodeURIComponent(text)}`);
    const data = await res.json();
    return data[0].map((i) => i[0]).join("");
  } catch { return ""; }
};

// ═══════════════════════════════════════════════════════════════════════════════
// STATIC OPTIONS
// ═══════════════════════════════════════════════════════════════════════════════
const CATEGORIES = [

  { value: "1",  label: "Acts and Resolution" },
  { value: "2",  label: "Announcement" },
  { value: "3",  label: "Employability Skill" },
  { value: "4",  label: "Important Notices" },
  { value: "5",  label: "New and Updates" },
  { value: "7",  label: "Notifications / Circulars" },
  { value: "8",  label: "Popup Admin" },
  { value: "9",  label: "Popup Candidate" },
  { value: "10", label: "Popup Institute" },
  { value: "11", label: "Popup Public" },
  { value: "12", label: "Popup RO" },
  { value: "13", label: "Related Websites" },
  { value: "14", label: "User Manual" },
];

const YES_NO = [
  { value: "1", label: "Select" },
  { value: "2", label: "Yes" },
  { value: "3", label: "No" },
];

const CTYPES = [
  { value: "",  label: "Select Content Type" },
  { value: "1", label: "File" },
  { value: "2", label: "Text" },
  { value: "3", label: "Hyperlink" },
];

const USER_TYPE_OPTIONS = [
  { value: "admin",     label: "Admin" },
  { value: "candidate", label: "Candidate" },
  { value: "institute", label: "Institute" },
  { value: "public",    label: "Public" },
  { value: "ro",        label: "RO" },
];

const getCategoryLabel = (val) => CATEGORIES.find((c) => c.value === val)?.label || "";
const getCategoryValue = (lbl) => CATEGORIES.find((c) => c.label === lbl)?.value || "0";

const EMPTY_FORM = {
  category: "", titleEn: "", titleMr: "",
  startDate: "", endDate: "", publishDate: "",
  displayNew: "1", isActive: "1", contentType: "",
  userType: [],
  textEn: "", textMr: "", urlEn: "", urlMr: "", fileUrl: "",
};

// ─── Shared dropdown config ───────────────────────────────────────────────────
const DD = {
  searchable:        true,
  clearable:         false,
  showRefreshButton: false,
  staleTime:         1000 * 60 * 10,
  maxHeight:         "260px",
};

// ─── Shared textarea / label styles ──────────────────────────────────────────
const TA  = { width: "100%", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 12px", fontSize: 13, color: "#111827", background: "#fff", outline: "none", resize: "vertical", boxSizing: "border-box" };
const LBL = { display: "block", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 };

// ─── UploadDocument config for notification file ──────────────────────────────
const NOTIF_DOC_CONFIG = {
  documentName:   "Notification File",
  documentId:     "notification_file",
  color:          "blue",
  acceptedTypes:  [".pdf", ".jpg", ".jpeg", ".png"],
  maxFileSizeMB:  5,
  isRequired:     true,
  showDocNo:      false,
  showIssueDate:  false,
};

// ═══════════════════════════════════════════════════════════════════════════════
// NOTIFICATION FORM BODY
// All fields now use your project components:
//   InputText         → Title (English), Title (Marathi), URL, Text content
//   InputDateTime     → Start / End / Publish dates
//   InputSelectDynamic → Category, Display New Image, Is Active, Content Type, User Type
//   UploadDocument    → File upload (content type = "1")
// ═══════════════════════════════════════════════════════════════════════════════
const NotificationFormBody = ({ form, setForm, forceShowErrors, onValidationChange, candidateId }) => {
  const set  = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));
  const vCfg = {
    forceShowError:     forceShowErrors,
    onValidationChange: onValidationChange ?? (() => {}),
  };

  // ── Title (English) auto-translates to Marathi ─────────────────────────────
  const handleTitleEn = async (val) => {
    setForm((p) => ({ ...p, titleEn: val }));
    if (val?.trim()) {
      const t = await translateToMarathi(val);
      if (t) setForm((p) => ({ ...p, titleMr: t }));
    } else {
      setForm((p) => ({ ...p, titleMr: "" }));
    }
  };

  // ── Text (English) auto-translates to Marathi ──────────────────────────────
  const handleTextEn = async (val) => {
    setForm((p) => ({ ...p, textEn: val }));
    if (val?.trim()) {
      const t = await translateToMarathi(val);
      if (t) setForm((p) => ({ ...p, textMr: t }));
    } else {
      setForm((p) => ({ ...p, textMr: "" }));
    }
  };

  // ── UploadDocument handlers ────────────────────────────────────────────────
  const [showUpload, setShowUpload] = useState(false);
const [userTypeOpen, setUserTypeOpen] = useState(false);
  const handleFileSave = async (data) => {
    setForm((p) => ({ ...p, fileUrl: data.fileUrl }));
    return { ok: true };
  };

  const hasUserType = form.userType && form.userType.length > 0;

  return (
    <div className="flex flex-col gap-5">

      {/* ── Row 1: Category / Title EN / Title MR ── */}
      <div className="grid grid-cols-3 gap-4">
        <InputSelectDynamic
          label="Category"
          name="category"
          placeholder=""
          value={form.category}
          onChange={set("category")}
          options={CATEGORIES}
          required
          validators={[
  Validator.custom(
    (v) => v && v !== "",
    "Please select category."
  ),
]}
          {...DD} {...vCfg}
        />

        {/* InputText from doc 8 */}
        <InputText
          label="Title (English)"
          name="titleEn"
          value={form.titleEn}
          onChange={handleTitleEn}
          required
          validators={[Validator.isRequired("Please enter title (English).")]}
          {...vCfg}
        />

        <InputText
          label="Title (Marathi)"
          name="titleMr"
          value={form.titleMr}
          onChange={set("titleMr")}
        />
      </div>

      {/* ── Row 2: Dates — InputDateTime from doc 6 ── */}
      <div className="grid grid-cols-3 gap-4">
        <InputDateTime
          label="Start Date & Time"
          name="startDate"
          value={form.startDate}
          onChange={set("startDate")}
          required
          validators={[Validator.isRequired("Please select start date & time.")]}
          validateOnChange
          {...vCfg}
        />
        <InputDateTime
          label="End Date & Time"
          name="endDate"
          value={form.endDate}
          onChange={set("endDate")}
          required
          validators={[Validator.isRequired("Please select end date & time.")]}
          validateOnChange
          {...vCfg}
        />
        <InputDateTime
          label="Publish Date & Time"
          name="publishDate"
          value={form.publishDate}
          onChange={set("publishDate")}
          required
          validators={[Validator.isRequired("Please select publish date & time.")]}
          validateOnChange
          {...vCfg}
        />
      </div>

      {/* ── Row 3: Display New / Is Active / Content Type ── */}
      <div className="grid grid-cols-3 gap-4">
        <InputSelectDynamic
          label="Display New Image"
          name="displayNew"
          placeholder="Select"
          value={form.displayNew}
          onChange={set("displayNew")}
          options={YES_NO}
          required
          validators={[
  Validator.custom(
    (v) => v && v !== "1",
    "Please select display option."
  ),
]}
          {...DD} {...vCfg}
        />
        <InputSelectDynamic
          label="Is Active"
          name="isActive"
          placeholder="Select"
          value={form.isActive}
          onChange={set("isActive")}
          options={YES_NO}
          required
          validators={[
  Validator.custom(
    (v) => v && v !== "1",
    "Please select active status."
  ),
]}
          {...DD} {...vCfg}
        />
        <InputSelectDynamic
          label="Content Type"
          name="contentType"
          placeholder="Select Content Type"
          value={form.contentType}
          onChange={set("contentType")}
          options={CTYPES}
          required
          validators={[Validator.isRequired("Please select content type.")]}
          {...DD} {...vCfg}
        />
      </div>

{/* ── Row 4: User Type (Checkbox Dropdown) ── */}
<div className="grid grid-cols-3 gap-4">
  <div className="relative">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      User Type <span className="text-red-500">*</span>
    </label>

    <div
      onClick={() => setUserTypeOpen(!userTypeOpen)}
      className={`flex items-center justify-between w-full px-3 py-2 border rounded-lg cursor-pointer transition-all
        ${
          form.userType?.length
            ? "border-green-400 bg-green-50"
            : forceShowErrors
            ? "border-red-400 bg-red-50"
            : "border-gray-300 hover:border-gray-400 bg-white"
        }`}
    >
      <span
        className={`${
          !form.userType?.length ? "text-gray-400" : "text-gray-900"
        }`}
      >
        {form.userType?.length
          ? USER_TYPE_OPTIONS
              .filter((o) => form.userType.includes(o.value))
              .map((o) => o.label)
              .join(", ")
          : "Select User Type"}
      </span>

      <div className="flex items-center gap-2">
        {form.userType?.length > 0 && (
          <CheckCircle className="w-5 h-5 text-green-500" />
        )}
        <ChevronDown
          className={`w-5 h-5 text-gray-400 transition-transform ${
            userTypeOpen ? "rotate-180" : ""
          }`}
        />
      </div>
    </div>

    {/* Dropdown Menu */}
    {userTypeOpen && (
      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-md max-h-48 overflow-y-auto">
        {USER_TYPE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={form.userType?.includes(option.value)}
              onChange={(e) => {
                const checked = e.target.checked;

                setForm((prev) => {
                  if (checked) {
                    return {
                      ...prev,
                      userType: [...(prev.userType || []), option.value],
                    };
                  } else {
                    return {
                      ...prev,
                      userType: prev.userType.filter(
                        (v) => v !== option.value
                      ),
                    };
                  }
                });
              }}
            />

            {option.label}
          </label>
        ))}
      </div>
    )}

    {/* Validation Message */}
    {forceShowErrors && (!form.userType || form.userType.length === 0) && (
      <p className="text-red-500 text-sm mt-1">
        Please select user type.
      </p>
    )}
  </div>
</div>

      {/* ── Dynamic content based on Content Type ── */}

      {/* Content Type = File → UploadDocument from doc 7 */}
      {form.contentType === "1" && (
        <div>
          <label style={LBL}>
            Upload File <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-3 mt-1">
            <button
              type="button"
              onClick={() => setShowUpload(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition"
            >
              Choose File
            </button>
            {form.fileUrl && (
              <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                File Uploaded
              </span>
            )}
          </div>

          {/* UploadDocument popup from doc 7 */}
          {showUpload && (
            <UploadDocument
              doc={NOTIF_DOC_CONFIG}
              candidateId={candidateId ?? 0}
              value={{ fileUrl: form.fileUrl }}
              onSave={handleFileSave}
              onClose={() => setShowUpload(false)}
            />
          )}
        </div>
      )}

      {/* Content Type = Text → InputText for both languages */}
      {form.contentType === "2" && (
        <div className="grid grid-cols-2 gap-4">
          {/* InputText (multiline via textarea — using InputText with suffix slot empty) */}
          <div>
            <label style={LBL}>Text Content (English)</label>
            <textarea
              style={TA}
              rows={5}
              value={form.textEn}
              onChange={(e) => handleTextEn(e.target.value)}
            />
          </div>
          <div>
            <label style={LBL}>Text Content (Marathi)</label>
            <textarea
              style={TA}
              rows={5}
              value={form.textMr}
              onChange={(e) => setForm((p) => ({ ...p, textMr: e.target.value }))}
            />
          </div>
        </div>
      )}

      {/* Content Type = Hyperlink → InputText for URL fields */}
      {form.contentType === "3" && (
        <div className="grid grid-cols-2 gap-4">
          <InputText
            label="URL (English)"
            name="urlEn"
            placeholder="Enter URL"
            value={form.urlEn}
            onChange={set("urlEn")}
          />
          <InputText
            label="URL (Marathi)"
            name="urlMr"
            placeholder="Enter URL"
            value={form.urlMr}
            onChange={set("urlMr")}
          />
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL SHELL
// ═══════════════════════════════════════════════════════════════════════════════
const Modal = ({ title, onClose, onSave, saveLabel = "Save", children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

      {/* Orange gradient header — matches FormCard */}
      <div className="flex items-center justify-between px-6 py-4"
        style={{ background: "linear-gradient(90deg,#f5a623 0%,#e07b00 100%)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-black/20 rounded-lg flex items-center justify-center">
            <Bell size={18} color="#fff" />
          </div>
          <div>
            <div className="text-white font-bold text-base leading-tight">{title}</div>
            <div className="text-white/80 text-xs">All fields marked * are mandatory</div>
          </div>
        </div>
        <button type="button" onClick={onClose}
          className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-lg flex items-center justify-center text-white transition">
          <X size={15} />
        </button>
      </div>

      {/* Body */}
      <div className="overflow-y-auto px-6 py-5 flex-1">{children}</div>

      {/* Footer */}
      <div className="flex justify-center gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button type="button" onClick={onSave}
          className="inline-flex items-center gap-2 px-8 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-lg transition">
          <Save size={14} />{saveLabel}
        </button>
        <button type="button" onClick={onClose}
          className="px-8 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition">
          Cancel
        </button>
      </div>
    </div>
  </div>
);

// ─── Add Modal ────────────────────────────────────────────────────────────────
const AddModal = ({ onSave, onClose, candidateId }) => {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [forceShowErrors, setForceShow] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const handleSave = () => {
    setForceShow(true);

    const errors = [];

    if (!form.category || form.category === "0")
      errors.push("Category : Please select category.");

    if (!form.titleEn)
      errors.push("Title : Please enter title.");

    if (!form.publishDate)
      errors.push("Publish Date : Please select publish date.");

    if (!form.userType || form.userType.length === 0)
      errors.push("User Type : Please select user type.");

    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    onSave(form);
  };

  return (
    <>
      <Modal title="Add Notification" onClose={onClose} onSave={handleSave}>
        <NotificationFormBody
          form={form}
          setForm={setForm}
          forceShowErrors={forceShowErrors}
          candidateId={candidateId}
        />
      </Modal>

      {validationErrors.length > 0 && (
        <ValidationPopup
          errors={validationErrors}
          onClose={() => setValidationErrors([])}
        />
      )}
    </>
  );
};
// ─── Edit Modal ───────────────────────────────────────────────────────────────
const EditModal = ({ row, onSave, onClose, candidateId }) => {
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    category: getCategoryValue(row.category),
    titleEn: row.title || "",
    // convert "dd/mm/yyyy" → "dd-mm-yyyy 00:00"
    publishDate: row.publishDate
      ? (([d, m, y]) => `${d}-${m}-${y} 00:00`)(row.publishDate.split("/"))
      : "",
  });

  const [forceShowErrors, setForceShow] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const handleSave = () => {
    setForceShow(true);

    const errors = [];

    if (!form.category || form.category === "0")
      errors.push("Category : Please select category.");

    if (!form.titleEn)
      errors.push("Title : Please enter title.");

    if (!form.publishDate)
      errors.push("Publish Date : Please select publish date.");

    if (!form.userType || form.userType.length === 0)
      errors.push("User Type : Please select user type.");

    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    onSave(form);
  };

  return (
    <>
      <Modal
        title="Edit Notification"
        onClose={onClose}
        saveLabel="Save Changes"
        onSave={handleSave}
      >
        <NotificationFormBody
          form={form}
          setForm={setForm}
          forceShowErrors={forceShowErrors}
          candidateId={candidateId}
        />
      </Modal>

      {validationErrors.length > 0 && (
        <ValidationPopup
          errors={validationErrors}
          onClose={() => setValidationErrors([])}
        />
      )}
    </>
  );
};
// ─── Delete Confirm ───────────────────────────────────────────────────────────
const DeleteModal = ({ onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
            <Trash2 size={18} className="text-red-500" />
          </div>
          <div>
            <div className="font-semibold text-gray-800">Delete Notification</div>
            <div className="text-xs text-gray-400">This action cannot be undone</div>
          </div>
        </div>
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
      </div>
      <div className="flex flex-col items-center gap-3 px-5 py-6">
        <div className="w-16 h-16 rounded-full bg-red-50 border-4 border-red-100 flex items-center justify-center">
          <Trash2 size={28} className="text-red-500" />
        </div>
        <p className="text-sm text-gray-500 text-center">
          Are you sure you want to delete this notification? This action cannot be undone.
        </p>
      </div>
      <div className="flex justify-end gap-3 px-5 pb-5">
        <button type="button" onClick={onCancel}
          className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition">
          Cancel
        </button>
        <button type="button" onClick={onConfirm}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition">
          <Trash2 size={13} />Delete
        </button>
      </div>
    </div>
  </div>
);

// ─── Success Popup ────────────────────────────────────────────────────────────
const SuccessPopup = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="font-semibold text-gray-800">Record Saved</div>
            <div className="text-xs text-gray-400">Notification saved successfully</div>
          </div>
        </div>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
      </div>
      <div className="flex flex-col items-center gap-3 px-5 py-6">
        <div className="w-16 h-16 rounded-full bg-green-50 border-4 border-green-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-sm text-gray-500 text-center">Your notification has been saved successfully.</p>
      </div>
      <div className="flex items-center justify-between px-5 pb-5">
        <button type="button" onClick={onClose}
          className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition">
          Close
        </button>
        <button type="button" onClick={onClose}
          className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          OK, Got it
        </button>
      </div>
    </div>
  </div>
);

// ─── Validation Failed Popup ─────────────────────────────────────────
const ValidationPopup = ({ errors, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

      <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-red-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
            <X size={20} className="text-red-500" />
          </div>
          <div>
            <div className="font-semibold text-gray-800">Form Validation Failed</div>
            <div className="text-xs text-gray-400">Please correct the following errors</div>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>
      </div>

      <div className="px-5 py-4 space-y-2">
        {errors.map((e, i) => (
          <div key={i} className="flex items-center gap-2 text-red-600 text-sm">
            ⚠ {e}
          </div>
        ))}
      </div>

      <div className="flex justify-center px-5 pb-5">
        <button
          onClick={onClose}
          className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold"
        >
          Close
        </button>
      </div>
    </div>
  </div>
);





// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const ManageNotifications = ({ candidateId }) => {
  const [showAdd,      setShowAdd]      = useState(false);
  const [editRow,      setEditRow]      = useState(null);
  const [delConfirm,   setDelConfirm]   = useState({ open: false, rowId: null });
  const [showSuccess,  setShowSuccess]  = useState(false);
  const [filterCat,    setFilterCat]    = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
const [userTypeOpen, setUserTypeOpen] = useState(false);
  const [rows, setRows] = useState([
    { id: 1, publishDate: "11/04/2026", category: "Acts and Resolution",  title: "ABCCCCC" },
    { id: 2, publishDate: "23/03/2026", category: "Announcement",         title: "This is an test Announcement" },
    { id: 3, publishDate: "16/12/2025", category: "Employability Skill",  title: "90-hours_MC_Employability_Skills" },
    { id: 4, publishDate: "21/07/2025", category: "Acts and Resolution",  title: "Testing" },
    { id: 5, publishDate: "21/07/2025", category: "Announcement",         title: "sample" },
    { id: 6, publishDate: "21/07/2025", category: "New and Updates",      title: "Final Exam Timetable Released" },
  ]);

  const filterOptions = [
    { value: "", label: "All" },
    ...Array.from(new Set(rows.map((r) => r.category))).map((c) => ({ value: c, label: c })),
  ];

  const filtered = !filterCat ? rows : rows.filter((r) => r.category === filterCat);
  const hasRows  = filtered.length > 0;

  const success = () => { setShowSuccess(true); setTimeout(() => setShowSuccess(false), 2500); };

  // convert "dd-mm-yyyy HH:mm" → "dd/mm/yyyy"
  const toDisplayDate = (dtStr) => {
    if (!dtStr) return getCurrentDateTime().split(" ")[0].split("-").join("/");
    return dtStr.split(" ")[0].split("-").join("/");
  };

  const handleAddSave = (f) => {
    setRows((p) => [{
      id:          Date.now(),
      publishDate: toDisplayDate(f.publishDate),
      category:    getCategoryLabel(f.category),
      title:       f.titleEn,
    }, ...p]);
    setShowAdd(false);
    success();
  };

  const handleEditSave = (f) => {
    setRows((p) => p.map((r) => r.id !== editRow.id ? r : {
      ...r,
      category:    getCategoryLabel(f.category) || r.category,
      title:       f.titleEn,
      publishDate: toDisplayDate(f.publishDate) || r.publishDate,
    }));
    setEditRow(null);
    success();
  };

  const handleDelete = useCallback(() => {
    setRows((p) => p.filter((r) => r.id !== delConfirm.rowId));
    setDelConfirm({ open: false, rowId: null });
  }, [delConfirm.rowId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // wire your API call here
    setIsSubmitting(false);
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <FormCard
          title="Manage Notifications"
          subtitle="All fields marked * are mandatory"
          icon={Bell}
          onBack={() => window.history.back()}
          saveLabel={hasRows ? "Save & Continue" : "Skip & Continue"}
          isSaving={isSubmitting}
          showHint
        >
          <div className="flex flex-col">

            {/* ── Filter (InputSelectDynamic) + Add button ── */}
            <div className="flex items-center justify-between mx-4 my-4">
              <div style={{ width: 260 }}>
                <InputSelectDynamic
                  label=""
                  name="filterCategory"
                  placeholder="All Categories"
                  value={filterCat}
                  onChange={(v) => setFilterCat(v ?? "")}
                  options={filterOptions}
                  searchable
                  clearable
                  maxHeight="260px"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                Add Notification
              </button>
            </div>

            {/* ── Total count ── */}
            <div className="mx-4 mb-2 flex items-center gap-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Total Notifications Added :
              </span>
              <span className="text-2xl font-extrabold text-blue-600 leading-none">
                {filtered.length}
              </span>
            </div>

            {/* ── Table ── */}
            <div className="mx-4 mb-4 border border-gray-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      {["Actions", "Publish Date", "Notification Category", "Notification Title"].map((h) => (
                        <th key={h}
                          className="px-5 py-3 text-center text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-gray-400">No notifications found.</td>
                      </tr>
                    ) : filtered.map((row) => (
                      <tr key={row.id} className="hover:bg-orange-50/30 transition-colors">
                        <td className="px-5 py-3 text-center whitespace-nowrap">
                          <div className="inline-flex gap-2">
                            <button type="button" onClick={() => setEditRow(row)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-yellow-400 bg-yellow-50 text-yellow-800 text-xs font-semibold hover:bg-yellow-100 transition">
                              <Pencil size={11} /> Edit
                            </button>
                            <button type="button" onClick={() => setDelConfirm({ open: true, rowId: row.id })}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-300 bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition">
                              <Trash2 size={11} /> Delete
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-center text-gray-600 font-medium whitespace-nowrap">{row.publishDate}</td>
                        <td className="px-5 py-3 text-gray-700">{row.category}</td>
                        <td className="px-5 py-3 text-gray-800 font-semibold">{row.title}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </FormCard>
      </form>

      {showAdd         && <AddModal    onSave={handleAddSave}  onClose={() => setShowAdd(false)}  candidateId={candidateId} />}
      {editRow         && <EditModal   row={editRow} onSave={handleEditSave} onClose={() => setEditRow(null)} candidateId={candidateId} />}
      {delConfirm.open && <DeleteModal onConfirm={handleDelete} onCancel={() => setDelConfirm({ open: false, rowId: null })} />}
      {showSuccess     && <SuccessPopup onClose={() => setShowSuccess(false)} />}
    </>
  );
};

export default ManageNotifications;