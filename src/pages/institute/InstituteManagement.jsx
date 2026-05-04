import React, { useState, useEffect, useCallback } from "react";
import { Building2, AlertCircle } from "lucide-react";

import FormCard from "../../components/base/FormCard";
import { useNotification } from "../../hooks/NotificationProvider";
import InstituteModal from "../../components/institute/InstituteModal";
import { instituteServices } from "../../api/services/institute/instituteService";
import { useEntity } from "../../hooks/EntityProvider";

// ── Section definitions ────────────────────────────────────────────────────────
const SECTIONS = [
  { key: "authorizedRep",            title: "Authorized Representative",      roleType: "AUTHORIZED_REP",            roletypeId: 1, isMultiple: false },
  { key: "headOfInstitute",          title: "Head of Institute",              roleType: "HEAD_OF_INSTITUTE",         roletypeId: 2, isMultiple: false },
  { key: "admissionCoordinator",     title: "Admission Coordinator",          roleType: "ADMISSION_COORDINATOR",     roletypeId: 3, isMultiple: false },
  { key: "apprenticeshipCoordinator",title: "Apprenticeship Coordinator",     roleType: "APPRENTICESHIP_COORDINATOR",roletypeId: 4, isMultiple: false },
  { key: "admissionConfirmation",    title: "Admission Confirmation",         roleType: "ADMISSION_CONFIRMATION",    roletypeId: 5, isMultiple: true  },
  { key: "appFormConfirmation",      title: "Application Form Confirmation",  roleType: "APP_FORM_CONFIRMATION",     roletypeId: 6, isMultiple: true  },
];

// ── Normalize API record → consistent camelCase ───────────────────────────────
// Entity uses mixed casing (ProfileId, Gender, etc.). Normalize once on load.
const normalizeRecord = (rec) => ({
  ...rec,
  id:             rec.Id            ?? rec.id,
  staffId:        rec.staffId       ?? rec.StaffId,
  instituteId:    rec.InstituteId   ?? rec.instituteId,
  profileId:      rec.ProfileId     ?? rec.profileId ?? "",   // FIX: ProfileId binding
  title:          rec.Title         ?? rec.title     ?? "",
  firstName:      rec.firstName     ?? "",
  middleName:     rec.middleName    ?? "",
  lastName:       rec.lastName      ?? "",
  gender:         rec.Gender        ?? rec.gender    ?? "",
  dateOfBirth:    rec.dateOfBirth   ?? "",
  mobileNo:       rec.mobileNo      ?? "",
  email:          rec.Email         ?? rec.email     ?? "",
  roleType:       rec.roleType      ?? "",
  roleTypeId:     rec.roleTypeId    ?? rec.roleTypeName,
  roleTypeName:   rec.roleTypeName  ?? "",
  profileImageUrl:rec.profileImageUrl ?? "",
  isActive:       rec.IsActive      ?? rec.isActive  ?? true,
  isDeleted:      rec.IsDeleted     ?? rec.isDeleted ?? false,
  status:         (rec.IsActive ?? rec.isActive ?? true) ? "Active" : "Inactive",
});

// ── Group staff by roleType ───────────────────────────────────────────────────
const groupByRoleType = (allStaff) => {
  const grouped = {};
  (allStaff || []).forEach((staff) => {
    const rt = staff.roleType;
    if (!grouped[rt]) grouped[rt] = { roleType: rt, roleTypeName: staff.roleTypeName || rt, staff: [] };
    grouped[rt].staff.push(staff);
  });
  return grouped;
};

// ── Active records only ───────────────────────────────────────────────────────
const getActiveRecords = (arr) => (arr || []).filter((r) => !r.isDeleted);

// ── Section Table Component ───────────────────────────────────────────────────
const SingleRecordSection = ({ section, activeRecords, hasActiveRecords, loading, onAdd, onUpdate, onDelete }) => (
  <div className="mb-8">
    <div className="flex items-center justify-between mb-2 pb-1 border-b-2 border-gray-200">
      <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide border-l-[3px] border-blue-600 pl-3">
        {section.title}
      </h3>

      {section.isMultiple ? (
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition shadow-sm"
        >
          <span className="text-sm">+</span> Add
        </button>
      ) : (
        <button
          onClick={() => (hasActiveRecords ? onUpdate(activeRecords[0]) : onAdd())}
          className={`inline-flex items-center gap-1 px-4 py-1.5 text-white text-xs font-semibold rounded-lg transition shadow-sm ${
            hasActiveRecords ? "bg-blue-600 hover:bg-blue-700" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          <span className="text-sm">{hasActiveRecords ? "✎" : "+"}</span>
          {hasActiveRecords ? "Update" : "Add"}
        </button>
      )}
    </div>

    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="text-white text-xs uppercase" style={{ backgroundColor: "#006FA1" }}>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Sr. No.</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Profile ID</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Title</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">First Name</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Middle Name</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Last Name</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Gender</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">DOB</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Mobile No</th>
            <th className="px-3 py-2 font-semibold whitespace-nowrap">Status</th>
            {section.isMultiple && <th className="px-3 py-2 font-semibold whitespace-nowrap">Actions</th>}
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan={section.isMultiple ? 11 : 10} className="py-8 text-center text-gray-400">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  Loading…
                </div>
              </td>
            </tr>
          )}

          {!loading && activeRecords.length === 0 && (
            <tr>
              <td colSpan={section.isMultiple ? 11 : 10} className="py-8 text-center text-gray-400 italic text-xs">
                No record assigned for this section.
              </td>
            </tr>
          )}

          {!loading && activeRecords.map((rec, idx) => (
            <tr
              key={`${rec.profileId}-${idx}`}
              className={`border-b border-gray-100 hover:bg-blue-50 transition-colors duration-100 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
            >
              <td className="px-3 py-2 text-gray-500 font-medium whitespace-nowrap">{idx + 1}</td>
              {/* FIX: was rec.profileId — now normalized so always populated */}
              <td className="px-3 py-2 font-semibold text-blue-700 whitespace-nowrap">{rec.profileId || "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">{rec.title || "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">{rec.firstName || "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">{rec.middleName || "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">{rec.lastName || "—"}</td>
              {/* FIX: was rec.gender (entity uses Gender) — now normalized */}
              <td className="px-3 py-2 whitespace-nowrap">{rec.gender || "—"}</td>
              {/* FIX: was rec.dob (entity uses dateOfBirth) — now normalized */}
              <td className="px-3 py-2 whitespace-nowrap">{rec.dateOfBirth || "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">{rec.mobileNo || "—"}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${rec.status === "Active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {rec.status}
                </span>
              </td>
              {section.isMultiple && (
                <td className="px-3 py-2 whitespace-nowrap">
                  <button
                    onClick={() => onDelete(rec)}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition"
                  >
                    🗑 Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const InstituteManagement = () => {
  const [allStaff, setAllStaff]   = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pageError, setPageError] = useState(null);
  const [modalState, setModalState] = useState({ show: false, roleType: null, editRecord: null });

  const { activeEntityId } = useEntity();
  const instituteId = activeEntityId;
  const { notify } = useNotification();

  // ── Load all staff ──────────────────────────────────────────────────────────
  const loadAllStaff = useCallback(async () => {
    if (!instituteId) return;
    setIsLoading(true);
    setPageError(null);
    try {
      const res = await instituteServices.getStaffByInstituteApi(instituteId);
      // FIX: normalize every record to camelCase on load (fixes ProfileId binding)
      const normalized = (res?.Data || []).map(normalizeRecord);
      setAllStaff(normalized);
    } catch (err) {
      setPageError(err?.serverMessage || "Failed to load staff data.");
    } finally {
      setIsLoading(false);
    }
  }, [instituteId]);

  useEffect(() => { loadAllStaff(); }, [loadAllStaff]);

  // ── Modal handlers ──────────────────────────────────────────────────────────
  const handleAdd    = (roleType) => setModalState({ show: true, roleType, editRecord: null });
  const handleUpdate = (roleType, rec) => setModalState({ show: true, roleType, editRecord: rec });
  const handleModalClose = () => setModalState({ show: false, roleType: null, editRecord: null });

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = async (staffData) => {
    const section = SECTIONS.find((s) => s.roleType === modalState.roleType);
    if (!section) return;

    const payload = {
      ...staffData,
      roleType:    section.roleType,
      roleTypeId:  section.roletypeId,
      instituteId: instituteId,
    };

    const roleTypeRecords = allStaff.filter((r) => r.roleType === modalState.roleType);
    const activeRecords   = getActiveRecords(roleTypeRecords);
    const hasActiveRecords = activeRecords.length > 0;

    // Single section: soft-delete existing, then insert new
    if (!section.isMultiple && hasActiveRecords) {
      try {
        for (const activeRec of activeRecords) {
          // FIX: include staffId + instituteId in delete payload
          await instituteServices.deleteInstituteStaffApi({
            staffId:     activeRec.staffId,
            ProfileId:   activeRec.profileId,
            InstituteId: instituteId,
            roleType:    section.roleType,
            userId:      activeRec.userId,
          });
        }
      } catch (err) {
        notify(err?.serverMessage || "Failed to remove existing record.", "error");
        return;
      }
    }

    // Insert new record
    try {
      const saveRes = await instituteServices.saveInstituteStaffApi(payload);
      // FIX: check API response status before reloading
      if (saveRes?.Status === false) {
        notify(saveRes?.Message || "Save failed.", "error");
        return;
      }
      notify(`${section.title} saved successfully.`, "success");
      // FIX: always reload from server — no optimistic state update that races with API
      await loadAllStaff();
      handleModalClose();
    } catch (err) {
      notify(err?.serverMessage || "Failed to save record.", "error");
    }
  };

  // ── Delete (multi-record sections) ─────────────────────────────────────────
  const handleDelete = async (roleType, rec) => {
    const section = SECTIONS.find((s) => s.roleType === roleType);
    if (!section) return;

    try {
      // FIX: pass staffId + instituteId alongside profileId and roleType
      const deleteRes = await instituteServices.deleteInstituteStaffApi({
        staffId:     rec.staffId,
        profileId:   rec.profileId,
        instituteId: instituteId,
        roleType:    roleType,
        userId : rec.userId,
      });

      if (deleteRes?.Status === false) {
        notify(deleteRes?.Message || "Delete failed.", "error");
        return;
      }

      // Optimistic UI update
      setAllStaff((prev) =>
        prev.map((r) =>
          r.profileId === rec.profileId && r.roleType === roleType
            ? { ...r, isDeleted: true }
            : r
        )
      );
      notify("Record deleted successfully.", "success");
    } catch (err) {
      notify(err?.serverMessage || "Failed to delete record.", "error");
    }
  };

  // ── Derived state ───────────────────────────────────────────────────────────
  const groupedStaff   = groupByRoleType(allStaff);
  const activeSection  = SECTIONS.find((s) => s.roleType === modalState.roleType);
  const modalRoleTypeRecords = allStaff.filter((r) => r.roleType === modalState.roleType);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="p-4">
      <FormCard
        title="Institute Management"
        subtitle="Manage institute staff and designated coordinators"
        icon={Building2}
        showFooter={false}
        theme={{ headerFrom: "#006FA1", headerMid: "#005180", headerTo: "#006FA1" }}
      >
        <div className="px-4 py-5">

          {pageError && (
            <div className="mb-6 bg-red-50 border border-red-300 rounded-lg px-4 py-3 flex gap-3 items-start">
              <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-800 text-xs font-medium">{pageError}</p>
                <button onClick={loadAllStaff} className="mt-2 text-xs text-red-700 hover:text-red-900 font-semibold underline">
                  Retry
                </button>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-600 text-sm">Loading staff data…</p>
              </div>
            </div>
          )}

          {!isLoading && (
            <>
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                <p className="text-blue-800 text-xs">
                  <strong>Note:</strong> Single-record sections show <strong>"Add"</strong> if no record exists,
                  and <strong>"Update"</strong> to replace the record. Multi-record sections allow adding
                  multiple staff members with delete capability.
                </p>
              </div>

              {SECTIONS.map((section) => {
                const groupData      = groupedStaff[section.roleType];
                const activeRecords  = groupData ? getActiveRecords(groupData.staff) : [];
                const hasActiveRecords = activeRecords.length > 0;

                return (
                  <SingleRecordSection
                    key={section.roleType}
                    section={{ ...section, title:  section.title }}  //groupData?.roleTypeName ||
                    activeRecords={activeRecords}
                    hasActiveRecords={hasActiveRecords}
                    loading={false}
                    onAdd={() => handleAdd(section.roleType)}
                    onUpdate={(rec) => handleUpdate(section.roleType, rec)}
                    onDelete={(rec) => handleDelete(section.roleType, rec)}
                  />
                );
              })}
            </>
          )}
        </div>
      </FormCard>

      {modalState.show && activeSection && (
        <InstituteModal
          show={modalState.show}
          onClose={handleModalClose}
          onSave={handleSave}
          sectionTitle={activeSection.title}
          isMultiple={activeSection.isMultiple}
          existingProfileIds={getActiveRecords(modalRoleTypeRecords).map((r) => r.profileId)}
          editRecord={modalState.editRecord}
        />
      )}
    </div>
  );
};

export default InstituteManagement;