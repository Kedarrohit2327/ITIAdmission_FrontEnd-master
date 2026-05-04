import apiClientIti from "../../axios/axiosIti";
import { encryptPayload } from "../../axios/encryptPayload";

export const dashboardServices = {
  getCandidateDashboardApi: async (candidateId, userLoginId) => {
    const encrypted = await encryptPayload(
      JSON.stringify({
        candidateId: candidateId,
        userLoginId: userLoginId,
      }),
    );
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));

    const response = await apiClientIti.get(
      `/dashboard/candidate-dashboard?param=${encryptedParam}`,
    );

    return response.data;
  },
};