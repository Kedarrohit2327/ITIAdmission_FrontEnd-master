import apiClientIti from "../../axios/axiosIti";
import { call } from "../../axios/apiHelper";

export const razorpayServices = {
  createRazorpayOrderApi: (request) =>
    call(apiClientIti.post("/razorpay/create-order", request)),

  verifyRazorpayPaymentApi: (request) =>
    call(apiClientIti.post("/razorpay/verify", request)),
};
