import apiClientIti from "../../axios/axiosIti";
import { encryptPayload } from "../../axios/encryptPayload";
import { call } from "../../axios/apiHelper";

export const optionFormServices = {

    optionFormCheckUrlApi: (request) =>
        call(apiClientIti.post("/optionform/check-url", request)),

    getOptionFormStepsApi: async (request) => {
        const response = await apiClientIti.post("/optionform/get-form-steps", request);

        const data = response.data?.Data ?? response.data;

        return {
            steps: data?.Links ?? [],
            stepId: data?.Status?.StepId ?? 1,
            formStatus: data?.Status?.FormStatus ?? "I",
        };
    },

    // Shortlist Options
    getAvailableOptionsListApi: (request) =>
        call(apiClientIti.post("/optionform/get-available-options", request)),

    getPreferencedOptionsCountApi: (request) =>
        call(apiClientIti.post("/optionform/get-preferenced-options-count", request)),

    saveOptionDetailsApi: (request) =>
        call(apiClientIti.post("/optionform/save-option", request)),

    deleteOptionDetailsApi: (request) =>
        call(apiClientIti.post("/optionform/delete-option", request)),

    saveShortlistedOptionsDetailsApi: (request) =>
        call(apiClientIti.post("/optionform/save-shortlisted-options", request)),

    // Set Preferences
    getPreferencedOptionsListApi: (request) =>
        call(apiClientIti.post("/optionform/get-preferenced-options", request)),

    autoSavePreferencedOptionsDetailsApi: (request) =>
        call(apiClientIti.post("/optionform/auto-save-preferenced-options", request)),

    savePreferencedOptionsDetailsApi: (request) =>
        call(apiClientIti.post("/optionform/save-preferenced-options", request)),

    // Lock Options
    getOptionFormSummaryApi: (request) =>
        call(apiClientIti.post("/optionform/get-option-form-summary", request)),

    lockOptionsApi: (request) =>
        call(apiClientIti.post("/optionform/lock-options", request)),

    // Unlock Options
    optionFormCheckUnlockEligibilityApi: (request) =>
        call(apiClientIti.post("/optionform/check-unlock-eligibility", request)),

    UnlockOptionsApi: (request) =>
        call(apiClientIti.post("/optionform/unlock-options", request)),
};
