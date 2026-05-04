import React from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

// Common table columns per spec:
// Profile ID | Title | First Name | Middle Name | Last Name | Gender | DOB | Mobile No | Status | Actions
const COLUMNS = [
  { key: "profileId",   label: "Profile ID"   },
  { key: "title",       label: "Title"        },
  { key: "firstName",   label: "First Name"   },
  { key: "middleName",  label: "Middle Name"  },
  { key: "lastName",    label: "Last Name"    },
  { key: "gender",      label: "Gender"       },
  { key: "dob",         label: "DOB"          },
  { key: "mobileNo",    label: "Mobile No"    },
  { key: "status",      label: "Status"       },
  { key: "actions",     label: "Actions"      },
];

/**
 * TableSection — reusable section used in Institute Management page.
 *
 * Props:
 *  title       string    — section heading
 *  records     array     — data rows
 *  isMultiple  bool      — true = multi-record (Add/Delete), false = single-record (Update only)
 *  loading     bool      — show skeleton loader
 *  onAdd       fn()      — called when "Add" header button is clicked  (multiple only)
 *  onUpdate    fn(rec)   — called when "Update" row button is clicked   (single only)
 *  onDelete    fn(id)    — called when "Delete" row button is clicked   (multiple only)
 */
const TableSection = ({
  title,
  records = [],
  isMultiple = false,
  loading = false,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  return (
    <div className="mb-8">

      {/* ── Section header ─────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-2 pb-1 border-b-2 border-gray-200">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide border-l-[3px] border-blue-600 pl-3">
          {title}
        </h3>

        {isMultiple && (
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1 px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition shadow-sm"
          >
            <Plus size={13} />
            Add
          </button>
        )}
      </div>

      {/* ── Table ──────────────────────────────────────────────── */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left">
          <thead>
            <tr
              className="text-white text-xs uppercase"
              style={{ background: "linear-gradient(90deg, #1d4ed8 0%, #4f46e5 100%)" }}
            >
              <th className="px-3 py-2 font-semibold whitespace-nowrap">Sr. No.</th>
              {COLUMNS.map((col) => (
                <th key={col.key} className="px-3 py-2 font-semibold whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {/* Loading state */}
            {loading && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="py-8 text-center text-gray-400">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    Loading…
                  </div>
                </td>
              </tr>
            )}

            {/* Empty state */}
            {!loading && records.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="py-8 text-center text-gray-400 italic text-xs">
                  No record assigned for this section.
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!loading && records.map((rec, idx) => (
              <tr
                key={rec.profileId ?? idx}
                className={`border-b border-gray-100 hover:bg-blue-50 transition-colors duration-100 ${
                  idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                {/* Sr. No. */}
                <td className="px-3 py-2 text-gray-500 font-medium whitespace-nowrap">
                  {idx + 1}
                </td>

                {/* Profile ID */}
                <td className="px-3 py-2 font-semibold text-blue-700 whitespace-nowrap">
                  {rec.profileId || "—"}
                </td>

                {/* Title */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.title || "—"}</td>

                {/* First Name */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.firstName || "—"}</td>

                {/* Middle Name */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.middleName || "—"}</td>

                {/* Last Name */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.lastName || "—"}</td>

                {/* Gender */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.gender || "—"}</td>

                {/* DOB */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.dob || "—"}</td>

                {/* Mobile No */}
                <td className="px-3 py-2 whitespace-nowrap">{rec.mobileNo || "—"}</td>

                {/* Status badge */}
                <td className="px-3 py-2 whitespace-nowrap">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                      (rec.status ?? "Active") === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {rec.status || "Active"}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-3 py-2 whitespace-nowrap">
                  {isMultiple ? (
                    <button
                      onClick={() => onDelete(rec.profileId)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  ) : (
                    <button
                      onClick={() => onUpdate(rec)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition"
                    >
                      <Pencil size={12} />
                      Update
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableSection;
