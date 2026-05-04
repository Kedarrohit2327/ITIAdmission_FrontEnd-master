import apiClientIti from "../../axios/axiosIti";
import { call } from "../../axios/apiHelper";

export const aadhaarServices = {
  verifyAadhaarApi: (request) =>
    call(apiClientIti.post("/aadhaarverification/verify", request)),
};
