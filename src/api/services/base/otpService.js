import apiClientIti from "../../axios/axiosIti";

export const otpServices = {
  // Send otp
  sendOtpApi: async (request) => {
    const response = await apiClientIti.post("/otp/send", request);
    return response.data;
  },

  // Verify otp
  verifyOtpApi: async (request) => {
    const response = await apiClientIti.post("/otp/verify", request);
    return response.data;
  },
};
