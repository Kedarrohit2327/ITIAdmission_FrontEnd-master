import React, { useState, useEffect, useRef } from "react";
import { UserSearch, X, AlertCircle } from "lucide-react";

import InputText from "../base/InputText";
import Button from "../base/Button";
import { instituteServices } from "../../api/services/institute/instituteService";
import { useNotification } from "../../hooks/NotificationProvider";

/**
 * InstituteModal — reusable modal for both Add and Update operations.
 *
 * Props:
 *  show               bool     — whether the modal is visible
 *  onClose            fn()     — close without saving
 *  onSave             fn(data) — async; parent handles the API call + state update
 *  sectionTitle       string   — displayed in the modal header
 *  isMultiple         bool     — enables duplicate-ID check against existingProfileIds
 *  existingProfileIds string[] — profile IDs already in this section (for multi sections)
 *  editRecord         object   — if set, pre-fills the form for an update
 */
const InstituteModal = ({
  show,
  onClose,
  onSave,
  sectionTitle = "",
  isMultiple = false,
  existingProfileIds = [],
  editRecord = null,
}) => {
  const { notify } = useNotification();

  const [profileId, setProfileId]       = useState("");
  const [staffDetails, setStaffDetails] = useState(null);
  const [fetching, setFetching]         = useState(false);
  const [saving, setSaving]             = useState(false);
  const [profileIdError, setProfileIdError] = useState("");

  const debounceRef = useRef(null);

  // ── Seed form when modal opens ─────────────────────────────────────────────
  useEffect(() => {
    if (!show) return;

    if (editRecord) {
      setProfileId(editRecord.profileId || "");
      setStaffDetails({ ...editRecord });
      setProfileIdError("");
    } else {
      setProfileId("");
      setStaffDetails(null);
      setProfileIdError("");
    }
  }, [show, editRecord]);

  // ── Duplicate check helper ─────────────────────────────────────────────────
  const isDuplicate = (id) => {
    if (!isMultiple) return false;
    // Allow the currently-edited record's own ID
    if (editRecord && editRecord.profileId === id.trim()) return false;
    return existingProfileIds.includes(id.trim());
  };

  // ── Fetch staff details from API ───────────────────────────────────────────
  const fetchStaffDetails = async (id) => {
    const trimmed = id.trim();

    if (!trimmed) {
      setProfileIdError("Profile ID is required.");
      setStaffDetails(null);
      return;
    }

    if (isDuplicate(trimmed)) {
      setProfileIdError("This Profile ID already exists in this section.");
      setStaffDetails(null);
      return;
    }

    setProfileIdError("");
    setFetching(true);

    try {
      const staff = await instituteServices.getStaffDetailsByProfileIdApi(trimmed);
      setStaffDetails(staff.Data);
    } catch (err) {
      setProfileIdError(
        err?.serverMessage || "No staff found with this Profile ID."
      );
      setStaffDetails(null);
    } finally {
      setFetching(false);
    }
  };

  // ── Profile ID field change + debounced auto-fetch (≥ 4 chars) ────────────
  const handleProfileIdChange = (val) => {
    setProfileId(val);
    setStaffDetails(null);
    setProfileIdError("");

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (val.trim().length >= 4) {
      debounceRef.current = setTimeout(() => fetchStaffDetails(val), 800);
    }
  };

  // ── Manual "Get Details" click ─────────────────────────────────────────────
  const handleGetDetails = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    fetchStaffDetails(profileId);
  };

  // ── Save ───────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!profileId.trim()) {
      setProfileIdError("Profile ID is required.");
      return;
    }
    if (!staffDetails) {
      setProfileIdError("Please fetch staff details before saving.");
      return;
    }
    if (isDuplicate(profileId)) {
      setProfileIdError("This Profile ID already exists in this section.");
      return;
    }

    setSaving(true);
    try {
      await onSave({ ...staffDetails, profileId: profileId.trim() });
      onClose();
    } catch (err) {
      notify(err?.serverMessage || "Failed to save. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  const isEditMode = !!editRecord;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* ── Header ────────────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ backgroundColor: "#006FA1" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-black/20 rounded-lg flex items-center justify-center">
              <UserSearch size={18} color="#fff" />
            </div>
            <div>
              <div className="text-white font-bold text-base leading-tight">
                {isEditMode ? "Update" : "Add"} — {sectionTitle}
              </div>
              <div className="text-white/80 text-xs">
                All fields marked * are mandatory
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={saving}
            className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-lg flex items-center justify-center text-white transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Body ──────────────────────────────────────────────────── */}
        <div className="overflow-y-auto px-6 py-5 space-y-4">

          {/* Red instruction box */}
          <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-3 flex gap-2">
            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
            <p className="text-red-700 text-xs leading-relaxed">
              <strong>Instructions:</strong> Enter the Profile ID and click{" "}
              <strong>"Get Details"</strong> to auto-fill the staff information.
              Verify the details before clicking Save.
              {isMultiple && " Duplicate Profile IDs are not allowed in this section."}
            </p>
          </div>

          {/* Profile ID + Get Details button */}
          <div className="flex gap-3 items-start">
            <div className="flex-1">
              <InputText
                label="Profile ID *"
                name="profileId"
                value={profileId}
                onChange={handleProfileIdChange}
                placeholder="Enter Profile ID"
                disabled={saving}
              />
              {profileIdError && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {profileIdError}
                </p>
              )}
            </div>

            <div className="pt-6">
              <Button
                variant="primary"
                size="sm"
                onClick={handleGetDetails}
                loading={fetching}
                disabled={saving || !profileId.trim()}
              >
                {fetching ? "Fetching…" : "Get Details"}
              </Button>
            </div>
          </div>

          {/* ── Auto-filled staff details ──────────────────────────── */}
          {staffDetails && (
            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-4">

              {/* Photo preview */}
              {staffDetails.profileImageUrl && (
                <div className="flex justify-center">
                  <img
                    src={staffDetails.profileImageUrl}
                    alt="Staff"
                    className="w-24 h-24 rounded-full border-4 border-orange-200 object-cover shadow-md"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputText
                  label="Title"
                  value={staffDetails.Title || ""}
                  disabled
                />
                <InputText
                  label="First Name"
                  value={staffDetails.firstName || ""}
                  disabled
                />
                <InputText
                  label="Middle Name"
                  value={staffDetails.middleName || ""}
                  disabled
                />
                <InputText
                  label="Last Name"
                  value={staffDetails.lastName || ""}
                  disabled
                />
                <InputText
                  label="Gender"
                  value={staffDetails.Gender || ""}
                  disabled
                />
                <InputText
                  label="Date of Birth"
                  value={staffDetails.dateOfBirth || ""}
                  disabled
                />
                <InputText
                  label="Mobile No"
                  value={staffDetails.mobileNo || ""}
                  disabled
                />
                <InputText
                  label="Email"
                  value={staffDetails.Email || ""}
                  disabled
                />
                <InputText
                  label="Status"
                  value={staffDetails.status || "Active"}
                  disabled
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Footer ────────────────────────────────────────────────── */}
        <div className="flex justify-center gap-4 px-6 py-4 border-t border-gray-100 bg-gray-50 shrink-0">
          <button
            onClick={handleSave}
            disabled={saving || fetching || !staffDetails}
            className={`inline-flex items-center gap-2 px-8 py-2 text-white text-sm font-semibold rounded-lg transition ${
              saving || fetching || !staffDetails
                ? "bg-green-400 opacity-60 cursor-not-allowed"
                : "bg-green-500 hover:bg-green-600"
            }`}
          >
            {saving ? "Saving…" : "Save"}
          </button>

          <button
            onClick={onClose}
            disabled={saving}
            className="px-8 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstituteModal;
