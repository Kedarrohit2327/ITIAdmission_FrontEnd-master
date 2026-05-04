import apiClientIti from "../../axios/axiosIti";
import { call } from "../../axios/apiHelper";

export const applicationVerificationServices = {
    checkVerificationEligibilityApi: (request) =>
        call(apiClientIti.post("/applicationverification/check-verification-eligibility", request)),

    searchApplicationApi: (request) =>
        call(apiClientIti.post("/applicationverification/search-application", request)),

    verifyApplicationApi: (request) =>
        call(apiClientIti.post("/applicationverification/verify-application", request)),

    cancelApplicationApi: (request) =>
        call(apiClientIti.post("/applicationverification/cancel-application", request)),
};
