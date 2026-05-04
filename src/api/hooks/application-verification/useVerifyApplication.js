import { useState, useEffect, useCallback } from "react";
import { useNotification } from "../../../hooks/NotificationProvider";
import { candidateServices } from "../../services/candidate/candidateService";
import { applicationVerificationServices } from "../../services/application-verification/applicationVerificationService";
import { mapProfileSummary, mapFeePayment } from '../candidate/applicationSummaryMapper';

const useVerifyApplication = ({ userId, userLoginId, userTypeId, userName }) => {
    const [eligibilityLoading, setEligibilityLoading] = useState(true);
    const [isEligible, setIsEligible] = useState(false);
    const [isVerificationAllowed, setIsVerificationAllowed] = useState(false);
    const [isCancellationAllowed, setIsCancellationAllowed] = useState(false);
    const [eligibilityError, setEligibilityError] = useState("");

    const [applicationIdDisplay, setApplicationIdDisplay] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [applicationData, setApplicationData] = useState(null);
    const [dataVisible, setDataVisible] = useState(false);

    const [docsVerified, setDocsVerified] = useState(null);
    const [feePaid, setFeePaid] = useState(null);
    const [allVerified, setAllVerified] = useState(false);

    const [isConfirming, setIsConfirming] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    const { notify } = useNotification();

    useEffect(() => {
        if (!userId || !userLoginId || !userTypeId) return;

        let cancelled = false;

        const checkEligibility = async () => {
            setEligibilityLoading(true);
            setEligibilityError("");

            try {
                const res = await applicationVerificationServices.checkVerificationEligibilityApi({ userId, userLoginId, userTypeId });

                const eligible = res?.IsEligibleToVerify ?? res?.isEligibleToVerify ?? false;
                const verificationAllowed = res?.IsApplicationVerificationAllowed ?? res?.isApplicationVerificationAllowed ?? false;
                const cancellationAllowed = res?.IsApplicationCancellationAllowed ?? res?.isApplicationCancellationAllowed ?? false;
                const errMsg = res?.ErrMsg ?? res?.errMsg ?? "";

                if (!cancelled) {
                    setIsEligible(eligible);
                    setIsVerificationAllowed(verificationAllowed);
                    setIsCancellationAllowed(cancellationAllowed);

                    if (!eligible && errMsg)
                        setEligibilityError(errMsg);
                }
            } catch (err) {
                if (!cancelled)
                    setEligibilityError(err.serverMessage || "Failed to check eligibility. Please try again.");
            } finally {
                if (!cancelled) setEligibilityLoading(false);
            }
        };

        checkEligibility();

        return () => { cancelled = true; };
    }, [userId, userLoginId, userTypeId]);

    const handleApplicationIdDisplayChange = useCallback((value) => {
        setApplicationIdDisplay(value);

        if (dataVisible) {
            setDataVisible(false);
            setApplicationData(null);
            setDocsVerified(null);
            setFeePaid(null);
            setAllVerified(false);
            setSearchError("");
        }
    }, [dataVisible]);

    const searchApplication = useCallback(async () => {
        if (!applicationIdDisplay.trim()) {
            setSearchError("Please enter application ID.");
            return;
        }

        setIsSearching(true);
        setSearchError("");
        setDataVisible(false);
        setApplicationData(null);
        setDocsVerified(null);
        setFeePaid(null);
        setAllVerified(false);

        try {
            const data = await applicationVerificationServices.searchApplicationApi({
                applicationIdDisplay: applicationIdDisplay.trim(),
                userLoginId,
            });

            const rawProfile = data?.ProfileDetails ?? data?.profileDetails ?? data ?? {};
            const profileSummary = mapProfileSummary(rawProfile);

            const rawFees = data?.FeePayments ?? data?.feePayments ?? [];
            const feePayments = Array.isArray(rawFees) ? rawFees.map(mapFeePayment) : [];

            const isConfirmed = rawProfile?.IsApplicationVerified ?? rawProfile?.isApplicationVerified ?? false;

            if (isConfirmed) {
                setDocsVerified("Y");
                setFeePaid("Y");
                setAllVerified(true);
            }

            setApplicationData({ candidateId: profileSummary.candidateId, applicationId: profileSummary.applicationId, profileSummary, feePayments, isConfirmed });
            setDataVisible(true);
        } catch (err) {
            setSearchError(err.message || "Failed to fetch application. Please try again.");
        } finally {
            setIsSearching(false);
        }
    }, [applicationIdDisplay, userLoginId]);

    const confirmApplication = useCallback(async () => {
        if (!applicationData) return { ok: false, error: "No application loaded." };

        setIsConfirming(true);

        try {
            const res = await applicationVerificationServices.verifyApplicationApi({
                candidateId: applicationData.candidateId,
                applicationId: applicationData.applicationId,
                userId,
                userLoginId,
                userTypeId,
                userName,
            });

            const isOk = res?.IsOk ?? res?.isOk;

            if (isOk === "Y") {
                notify("Application confirmed successfully.", "success");

                const data = await applicationVerificationServices.searchApplicationApi({
                    applicationIdDisplay: applicationIdDisplay.trim(),
                    userLoginId,
                });

                const rawProfile = data?.ProfileDetails ?? data?.profileDetails ?? data ?? {};
                const profileSummary = mapProfileSummary(rawProfile);
                const rawFees = data?.FeePayments ?? data?.feePayments ?? [];
                const feePayments = Array.isArray(rawFees) ? rawFees.map(mapFeePayment) : [];

                setApplicationData(prev => ({
                    ...prev,
                    profileSummary,
                    feePayments,
                    isConfirmed: true,
                }));

                return { ok: true };
            }

            return {
                ok: false,
                error:
                    typeof isOk === "string" && isOk !== "N"
                        ? isOk
                        : "Confirmation failed. Please try again.",
            };
        } catch (err) {
            return {
                ok: false,
                error: err.serverMessage || "An error occurred. Please try again.",
            };
        } finally {
            setIsConfirming(false);
        }
    }, [applicationData, userLoginId, docsVerified, feePaid, notify]);

    const cancelApplication = useCallback(async () => {
        if (!applicationData) return { ok: false, error: "No application loaded." };

        setIsCancelling(true);

        try {
            const res = await applicationVerificationServices.cancelApplicationApi({
                candidateId: applicationData.candidateId,
                applicationId: applicationData.applicationId,
                userId,
                userLoginId,
                userTypeId,
                userName,
            });

            const isOk = res?.IsOk ?? res?.isOk;

            if (isOk === "Y") {
                notify("Application cancelled successfully.", "success");

                const data = await applicationVerificationServices.searchApplicationApi({
                    applicationIdDisplay: applicationIdDisplay.trim(),
                    userLoginId,
                });

                const rawProfile = data?.ProfileDetails ?? data?.profileDetails ?? data ?? {};
                const profileSummary = mapProfileSummary(rawProfile);
                const rawFees = data?.FeePayments ?? data?.feePayments ?? [];
                const feePayments = Array.isArray(rawFees) ? rawFees.map(mapFeePayment) : [];

                setApplicationData(prev => ({
                    ...prev,
                    profileSummary,
                    feePayments,
                    isConfirmed: false,
                }));

                setDocsVerified(null);
                setFeePaid(null);
                setAllVerified(false);

                return { ok: true };
            }

            return {
                ok: false,
                error:
                    typeof isOk === "string" && isOk !== "N"
                        ? isOk
                        : "Cancellation failed. Please try again.",
            };
        } catch (err) {
            return {
                ok: false,
                error: err.serverMessage || "An error occurred. Please try again.",
            };
        } finally {
            setIsCancelling(false);
        }
    }, [applicationData, userLoginId, docsVerified, feePaid, notify]);

    const canCheckAllVerified = docsVerified === "Y" && feePaid === "Y";

    useEffect(() => {
        if (!canCheckAllVerified) setAllVerified(false);
    }, [canCheckAllVerified]);

    const canConfirm =
        isVerificationAllowed &&
        canCheckAllVerified &&
        allVerified &&
        !applicationData?.isConfirmed &&
        !isConfirming;

    const canCancel =
        isCancellationAllowed &&
        applicationData?.isConfirmed &&
        !isCancelling;

    return {
        eligibilityLoading,
        isEligible,
        isVerificationAllowed,
        isCancellationAllowed,
        eligibilityError,

        applicationIdDisplay,
        handleApplicationIdDisplayChange,
        searchApplication,
        isSearching,
        searchError,

        applicationData,
        dataVisible,

        docsVerified,
        setDocsVerified,
        feePaid,
        setFeePaid,
        canCheckAllVerified,
        allVerified,
        setAllVerified,

        confirmApplication,
        isConfirming,
        canConfirm,

        cancelApplication,
        isCancelling,
        canCancel
    };
};

export default useVerifyApplication;