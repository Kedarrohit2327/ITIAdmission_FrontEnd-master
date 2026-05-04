import apiClientIti from "../../axios/axiosIti";
import { encryptPayload } from "../../axios/encryptPayload";

export const baseServices = {
  isNewCandidateRegistrationStartedApi: async () => {
    const response = await apiClientIti.get(
      "/base/is-new-candidate-registration-started",
    );

    return response.data;
  },

  getPincodeDetailsApi: async ({ pincode }) => {
    const encrypted = await encryptPayload(JSON.stringify({ pincode }));
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));

    const response = await apiClientIti.get(
      `/base/get-pincode-details?param=${encryptedParam}`,
    );

    return response.data;
  },
};
