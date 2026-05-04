import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../../hooks/NotificationProvider";
import { candidateServices } from "../../services/candidate/candidateService";

const toRoute = () => "/candidate/application-print";

const FEE_STYLE_MAP = {
    applicationfee: { colorClass: "text-blue-600", bgClass: "bg-blue-50" },
    exam: { colorClass: "text-violet-600", bgClass: "bg-violet-50" },
    late: { colorClass: "text-rose-600", bgClass: "bg-rose-50" },
    default: { colorClass: "text-gray-600", bgClass: "bg-gray-100" },
};

const PROVIDER_STYLE_MAP = {
    razorpay: {
        selBorder: "border-blue-500",
        selBg: "bg-blue-50",
        selText: "text-blue-600",
        selDot: "bg-blue-500",
        selBar: "bg-blue-500",
        selChip: "bg-blue-50 text-blue-600 border-blue-200",
    },
    payu: {
        selBorder: "border-indigo-500",
        selBg: "bg-indigo-50",
        selText: "text-indigo-600",
        selDot: "bg-indigo-500",
        selBar: "bg-indigo-500",
        selChip: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    default: {
        selBorder: "border-gray-500",
        selBg: "bg-gray-50",
        selText: "text-gray-600",
        selDot: "bg-gray-500",
        selBar: "bg-gray-500",
        selChip: "bg-gray-50 text-gray-600 border-gray-200",
    },
};

export const mapCandidateInfo = (raw = {}) => ({
    applicationId: raw.ApplicationId || raw.applicationId || "",
    applicationIdDisplay: raw.ApplicationIdDisplay || raw.applicationIdDisplay || "",
    candidateName: raw.CandidateName || raw.candidateName || "",
    schoolLocation: raw.SchoolLocation || raw.schoolLocation || "",
    category: raw.Category || raw.category || "",
    isBelongToNcl: raw.IsBelongToNcl || raw.isBelongToNcl || "",
    mobileNo: raw.MobileNo || raw.mobileNo || "",
    emailId: raw.EMailId || raw.emailId || "",
});

export const mapFeeItem = (raw = {}) => {
    const styleKey = (
        raw.FeeItemType ||
        raw.feeItemType ||
        "default"
    ).toLowerCase();
    const style = FEE_STYLE_MAP[styleKey] ?? FEE_STYLE_MAP.default;

    return {
        key: String(raw.FeeItemId ?? raw.feeItemId ?? raw.FeeType ?? raw.feeType),
        label: raw.FeeItemName ?? raw.feeItemName ?? "Fee",
        feeToBePaid: Number(raw.FeeToBePaid ?? raw.feeToBePaid ?? 0),
        feeAlreadyPaid: Number(raw.FeeAlreadyPaid ?? raw.feeAlreadyPaid ?? 0),
        remainingFee: Number(raw.RemainingFee ?? raw.remainingFee ?? 0),
        colorClass: raw.ColorClass ?? style.colorClass,
        bgClass: raw.BgClass ?? style.bgClass,
    };
};

export const mapProvider = (raw = {}) => {
    const styleKey =
        raw.PaymentProviderCode || raw.paymentProviderCode || "default";
    const style = PROVIDER_STYLE_MAP[styleKey] ?? PROVIDER_STYLE_MAP.default;
    return {
        id: raw.PaymentProviderId ?? raw.paymentProviderId,
        name: raw.PaymentProviderName ?? raw.paymentProviderName,
        methods: Array.isArray(raw.PaymentMethods ?? raw.paymentMethods)
            ? (raw.PaymentMethods ?? raw.paymentMethods)
            : (
                raw.PaymentMethods ??
                raw.paymentMethods ??
                "UPI,Credit / Debit Card,Net Banking,Wallets"
            )
                .split(",")
                .map((m) => m.trim()),
        ...style,
    };
};

const usePayApplicationFee = ({ applicationId, userLoginId }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [canEdit, setCanEdit] = useState(false);
    const [pageError, setPageError] = useState("");
    const [candidateInfo, setCandidateInfo] = useState(null);
    const [feeItems, setFeeItems] = useState([]);
    const [providers, setProviders] = useState([]);

    const { notify } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!applicationId || !userLoginId) return;

        let cancelled = false;

        const init = async () => {
            setIsLoading(true);
            setPageError("");

            try {
                const check = await candidateServices.candidateCheckApplicationStatusApi({ applicationId, userLoginId });

                const isApplicationFeePaid = check?.IsApplicationFeePaid ?? check?.isApplicationFeePaid ?? "";
                const isEligibleToPayApplicationFee = check?.IsEligibleToPayApplicationFee ?? check?.isEligibleToPayApplicationFee ?? "";

                if (!isEligibleToPayApplicationFee) {
                    navigate(toRoute(), { replace: true });
                    return;
                }

                if (isApplicationFeePaid && isEligibleToPayApplicationFee) {
                    const result = await saveApplicationFee();

                    if (result.ok) {
                        navigate(toRoute(), { replace: true })
                    } else {
                        setPageError(result.error ?? 'Failed to save. Please try again.');
                    }
                }

                if (!cancelled) setCanEdit(isEligibleToPayApplicationFee);

                const data = await candidateServices.getCandidateApplicationFeeDetailsApi({ applicationId, userLoginId });

                if (cancelled) return;

                // Map candidate info
                const profileRaw = data ?? {};
                setCandidateInfo(mapCandidateInfo(profileRaw));

                // Map fee line items
                const rawFees = data?.FeeItems ?? data?.feeItems ?? [];
                setFeeItems(Array.isArray(rawFees) ? rawFees.map(mapFeeItem) : [mapFeeItem(rawFees)],);

                // Map payment gateway providers
                const rawProviders = data?.PaymentProviders ?? data?.paymentProviders ?? [];
                setProviders(Array.isArray(rawProviders) ? rawProviders.map(mapProvider) : [mapProvider(rawProviders)],);
            } catch (err) {
                if (!cancelled)
                    setPageError(
                        err.serverMessage ||
                        "Failed to load fee details. Please try again.",
                    );
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        init();

        return () => {
            cancelled = true;
        };
    }, [applicationId, userLoginId, navigate]);

    const saveApplicationFee = useCallback(async () => {
        try {
            const res = await candidateServices.saveCandidateApplicationFeeDetailsApi(
                {
                    applicationId: applicationId,
                    UserLoginId: userLoginId
                },
            );

            const isOk = res?.IsOk ?? res?.isOk;

            if (isOk === "Y") {
                notify("Payment details saved successfully.", "success");
                return { ok: true, nextUrl: toRoute() };
            }

            return {
                ok: false,
                error:
                    typeof isOk === "string" && isOk !== "N"
                        ? isOk
                        : "Failed to save payment. Please try again.",
            };
        } catch (err) {
            return {
                ok: false,
                error:
                    err.serverMessage ||
                    "An error occurred while saving payment. Please try again.",
            };
        }
    }, [applicationId, userLoginId, navigate, notify]);

    return {
        isLoading,
        canEdit,
        pageError,
        candidateInfo,
        feeItems,
        providers,
        saveApplicationFee,
    };
};

export default usePayApplicationFee;
