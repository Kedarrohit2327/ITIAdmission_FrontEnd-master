import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../../hooks/NotificationProvider";
import { candidateServices } from "../../services/candidate/candidateService";
import { mapProfileSummary, mapDocument, mapFeePayment } from './applicationSummaryMapper';

const toRoute = () => "/candidate/application-print";

const useApplicationUnlock = ({ candidateId, applicationId, userLoginId }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [canEdit, setCanEdit] = useState(false);
    const [pageError, setPageError] = useState("");
    const [profileSummary, setProfileSummary] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [feePayments, setFeePayments] = useState([]);

    const { notify } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!candidateId || !applicationId || !userLoginId) return;

        let cancelled = false;

        const init = async () => {
            setIsLoading(true);
            setPageError("");

            try {
                const check = await candidateServices.candidateCheckApplicationStatusApi({ applicationId, userLoginId });

                const isEligibleToUnlockProfile = check?.IsEligibleToUnlockProfile ?? check?.isEligibleToUnlockProfile ?? false;

                if (!isEligibleToUnlockProfile) {
                    navigate(toRoute(), { replace: true });
                    return;
                }

                if (!cancelled) setCanEdit(isEligibleToUnlockProfile);

                const data = await candidateServices.getCandidateApplicationSummaryApi({ applicationId, userLoginId });

                if (cancelled) return;

                const rawProfile = data?.ProfileDetails ?? data?.profileDetails ?? data ?? {};
                setProfileSummary(mapProfileSummary(rawProfile));

                const rawDocuments = data?.Documents ?? data?.documents ?? [];
                setDocuments(Array.isArray(rawDocuments) ? rawDocuments.map(mapDocument) : []);

                const rawFees = data?.FeePayments ?? data?.feePayments ?? [];
                setFeePayments(Array.isArray(rawFees) ? rawFees.map(mapFeePayment) : []);
            } catch (err) {
                if (!cancelled)
                    setPageError(err.serverMessage || "Failed to load application details. Please try again.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        init();
        return () => { cancelled = true; };
    }, [candidateId, applicationId, userLoginId, navigate]);

    const unlockApplication = useCallback(async () => {
        try {
            const res = await candidateServices.unlockCandidateApplicationApi({ candidateId, applicationId, userLoginId });

            const isOk = res?.IsOk ?? res?.isOk;

            if (isOk === "Y") {
                notify("Application unlocked successfully.", "success");
                return { ok: true, nextUrl: toRoute() };
            }

            return {
                ok: false,
                error:
                    typeof isOk === "string" && isOk !== "N"
                        ? isOk
                        : "Failed to save. Please try again.",
            };
        } catch (err) {
            return {
                ok: false,
                error:
                    err.serverMessage ||
                    "An error occurred while saving. Please try again.",
            };
        }
    }, [applicationId, userLoginId, notify]);

    return {
        isLoading,
        canEdit,
        pageError,
        profileSummary,
        documents,
        feePayments,
        unlockApplication,
    };
};

export default useApplicationUnlock;