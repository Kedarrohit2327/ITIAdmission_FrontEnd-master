import apiClientIti from "../../axios/axiosIti";
import { encryptPayload } from "../../axios/encryptPayload";
import { call } from "../../axios/apiHelper";

export const candidateServices = {
  getCandidateProfileApi: async () => {
    const response = await apiClientIti.get("/candidate/get-profile");
    return response.data;
  },

  getCandidateProgramDetailsApi: async (
    candidateId,
    programId,
    userLoginId,
  ) => {
    const encrypted = await encryptPayload(
      JSON.stringify({ candidateId, programId, userLoginId }),
    );
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));

    const response = await apiClientIti.get(
      `/candidate/get-program-details?param=${encryptedParam}`,
    );

    return response.data;
  },

  candidateCheckApplicationStatusApi: (request) =>
    call(apiClientIti.post("/candidate/check-application-status", request)),

  getCandidateApplicationVerifyingInstituteDetailsApi: (request) =>
    call(apiClientIti.post("/candidate/get-application-verifying-institute", request)),

  saveCandidateApplicationVerifyingInstituteDetailsApi: (request) =>
    call(apiClientIti.post("/candidate/save-application-verifying-institute", request)),

  getCandidateApplicationFeeDetailsApi: (request) =>
    call(apiClientIti.post("/candidate/get-application-fee", request)),

  saveCandidateApplicationFeeDetailsApi: (request) =>
    call(apiClientIti.post("/candidate/save-application-fee", request)),

  unlockCandidateApplicationApi: (request) =>
    call(apiClientIti.post("/candidate/unlock-application", request)),

  getCandidateApplicationSummaryApi: (request) =>
    call(apiClientIti.post("/candidate/get-application-summary", request)),
};
