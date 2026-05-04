import apiClientIti from "../../axios/axiosIti";
import { clearAccessToken } from "../../axios/tokenStore";
import { encryptPayload } from "../../axios/encryptPayload";

export const accountServices = {
  // Auto login
  autoLoginApi: async (request) => {
    const response = await apiClientIti.post("/account/auto-login", request);
    return response.data;
  },

  // Logout
  userLogoutApi: async (request) => {
    await apiClientIti.post("/account/logout", request);
    clearAccessToken();
  },

  // Get transfer token for SSO
  getTransferTokenApi: async () => {
    const response = await apiClientIti.get(
      `/account/get-transfer-token`,
    );

    return response.data;
  },

  getLoggedInUserApi: async (userLoginId) => {
    const encrypted = await encryptPayload(userLoginId);
    const encryptedParam = encodeURIComponent(JSON.stringify(encrypted));

    const response = await apiClientIti.get(
      `/account/logged-in-user?uid=${encryptedParam}`,
    );

    return response.data;
  },
};
