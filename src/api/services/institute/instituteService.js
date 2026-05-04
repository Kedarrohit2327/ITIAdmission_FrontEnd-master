import apiClientIti from "../../axios/axiosIti";
import { encryptPayload } from "../../axios/encryptPayload";
import { call } from "../../axios/apiHelper";

export const instituteServices = {

  // GET all staff for the institute (grouped by backend, flat array with roleType + roleTypeName)
  getStaffByInstituteApi: async (instituteId) => {
    const encrypted = await encryptPayload(JSON.stringify({ instituteId }));
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));
    const response = await apiClientIti.get(`/institutemanagement/get-staff?param=${encryptedParam}`);
    return response.data;
  },

  // GET all staff for a given role type (kept for backward compatibility)
  getStaffByRoleTypeApi: async (roleType) => {
    const encrypted = await encryptPayload(JSON.stringify({ roleType }));
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));
    return call(apiClientIti.get(`/institutemanagement/get-staff-by-role?param=${encryptedParam}`));
  },

  // GET staff details by profile ID (used in modal auto-fill)
  getStaffDetailsByProfileIdApi: async (profileId) => {
    const encrypted = await encryptPayload(JSON.stringify({ profileId }));
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));
    const response = await apiClientIti.get(`/institutemanagement/get-staff-details?param=${encryptedParam}`);
    return response.data;
  },

  // POST — insert new staff record
  saveInstituteStaffApi: async (request) => {
    // FIX: await the call so the caller can check the response status
    const response = await apiClientIti.post("/institutemanagement/save-staff", request);
    return response.data;
  },

  // PUT — update existing staff record
  updateInstituteStaffApi: (request) =>
    call(apiClientIti.put("/institutemanagement/update-staff", request)),

  // POST — soft delete staff record
  // FIX: payload must include staffId + instituteId + roleType (not just profileId)
  deleteInstituteStaffApi: async (request) => {
    // request shape: { staffId, profileId, instituteId, roleType }
    const response = await apiClientIti.post("/institutemanagement/delete-staff",  JSON.stringify( request) );
    return response.data;   // FIX: was missing await, return was unreachable
  },
};