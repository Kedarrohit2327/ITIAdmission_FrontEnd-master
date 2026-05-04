import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../../hooks/NotificationProvider";
import { optionFormServices } from "../../services/option-form/optionFormService";

const toRoute = (url, dashboardUrl) => url || dashboardUrl;

export const mapApiToForm = (raw) => {
    const status = raw?.OptionFormStatus ?? raw?.optionFormStatus ?? {};
    const personal = raw?.PersonalDetails ?? raw?.personalDetails ?? {};
    const options = raw?.PreferencedOptions ?? raw?.preferencedOptions ?? [];

    return {
        optionFormStatus: {
            applicationId: status.ApplicationId ?? status.applicationId ?? "",
            isOptionsFilled: status.IsOptionsFilled ?? status.isOptionsFilled ?? false,
            isEligible: status.IsEligible ?? status.isEligible ?? false,
            errMsg: status.ErrMsg ?? status.errMsg ?? "",
            versionNo: status.VersionNo ?? status.versionNo ?? "",
            stepId: status.StepId ?? status.stepId ?? "",
            formStatus: status.FormStatus ?? status.formStatus ?? "",
            lastModifiedOn: status.LastModifiedOn ?? status.lastModifiedOn ?? "",
            lastModifiedBy: status.LastModifiedBy ?? status.lastModifiedBy ?? "",
            lastModifiedByIpAddress: status.LastModifiedByIpAddress ?? status.lastModifiedByIpAddress ?? "",
            lastModifiedPage: status.LastModifiedPage ?? status.lastModifiedPage ?? "",
            confirmedOn: status.ConfirmedOn ?? status.confirmedOn ?? "",
            confirmedBy: status.ConfirmedBy ?? status.confirmedBy ?? "",
            confirmedByIPAddress: status.ConfirmedByIPAddress ?? status.confirmedByIPAddress ?? "",
            printedOn: status.PrintedOn ?? status.printedOn ?? "",
            date: status.Date ?? status.date ?? "",
        },
        personalDetails: {
            applicationId: personal.ApplicationId ?? personal.applicationId ?? "",
            applicationIdDisplay: personal.ApplicationIdDisplay ?? personal.applicationIdDisplay ?? "",
            candidateName: personal.CandidateName ?? personal.candidateName ?? "",
            candidateFirstName: personal.CandidateFirstName ?? personal.candidateFirstName ?? "",
            candidateLastName: personal.CandidateLastName ?? personal.candidateLastName ?? "",
            gender: personal.Gender ?? personal.gender ?? "",
            dob: personal.DOB ?? personal.dob ?? "",
            fatherName: personal.FatherName ?? personal.fatherName ?? "",
            motherName: personal.MotherName ?? personal.motherName ?? "",
        },
        preferencedOptions: options.map((item, idx) => ({
            applicationId: item.ApplicationId ?? item.applicationId ?? "",
            preferenceNo: item.PreferenceNo ?? item.preferenceNo ?? idx + 1,
            instituteName: item.InstituteName ?? item.instituteName ?? "",
            instituteType: item.InstituteType ?? item.instituteType ?? "",
            trade: item.Trade ?? item.trade ?? "",
            district: item.District ?? item.district ?? "",
            imcNote: item.ImcNote ?? item.imcNote ?? "",
        })),
    };
};

const INITIAL_FORM = {
    optionFormStatus: {
        applicationId: "", isOptionsFilled: false, isEligible: false, errMsg: "",
        versionNo: "", stepId: "", formStatus: "", lastModifiedOn: "", lastModifiedBy: "",
        lastModifiedByIpAddress: "", lastModifiedPage: "", confirmedOn: "", confirmedBy: "",
        confirmedByIPAddress: "", printedOn: "", date: "",
    },
    personalDetails: {
        applicationId: "", applicationIdDisplay: "", candidateName: "",
        candidateFirstName: "", candidateLastName: "", gender: "",
        dob: "", fatherName: "", motherName: "",
    },
    preferencedOptions: [],
};

const useOptionFormPrint = ({ applicationId, userLoginId, userTypeId, pageCode, dashboardUrl }) => {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    const { notify } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!applicationId || !userLoginId || !userTypeId || !pageCode) return;

        const state = { cancelled: false };

        const init = async () => {
            setIsLoading(true);
            setPageError("");

            try {
                const data = await optionFormServices.getOptionFormSummaryApi({
                    applicationId, userLoginId, userTypeId, pageCode,
                });

                const raw = data?.Data ?? data?.data ?? data ?? {};

                if (state.cancelled) return;

                const status = raw?.OptionFormStatus ?? raw?.optionFormStatus ?? {};
                const formStatus = status?.FormStatus ?? status?.formStatus ?? "";

                if (formStatus !== "A") {
                    notify("Option form is not confirmed. Redirecting to dashboard.", "info");
                    navigate(toRoute('', dashboardUrl), { replace: true });
                    return;
                }

                setFormData(mapApiToForm(raw));
            } catch (err) {
                if (!state.cancelled)
                    setPageError(err.serverMessage || "Failed to load option form summary. Please try again.");
            } finally {
                if (!state.cancelled) setIsLoading(false);
            }
        };

        init();
        return () => { state.cancelled = true; };
    }, [applicationId, userLoginId, userTypeId, pageCode]);

    return {
        formData,
        isLoading,
        pageError,
    };
};

export default useOptionFormPrint;