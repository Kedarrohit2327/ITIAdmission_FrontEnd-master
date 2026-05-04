import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { CreditCard, CheckCircle2, XCircle } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import FormCard from '../../components/base/FormCard';
import EntityGuard from '../../components/base/EntityGuard';
import ValidationSummary from '../../components/base/ValidationSummary';
import PaymentSuccess from '../../components/base/PaymentSuccess';
import PaymentFailure from '../../components/base/PaymentFailure';
import PayApplicationFeeForm from '../../components/candidate/PayApplicationFeeForm';
import usePayApplicationFee from '../../api/hooks/candidate/usePayApplicationFee';
import useRazorpay from '../../api/hooks/payment/useRazorpay';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';

const fmt = (n) =>
    `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const FIELD_ORDER = ['selectedProvider', 'agreed'];

const PayApplicationFee = () => {
    const { activeEntityId, activeApplicationId } = useEntity();
    const { userInfo } = useAuth();
    const userLoginId = userInfo ? userInfo.UserLoginId : null;
    const { isLoading, canEdit, pageError, candidateInfo, feeItems, providers, saveApplicationFee } = usePayApplicationFee({ applicationId: activeApplicationId, userLoginId });
    const { initiatePayment, isCreatingOrder, isVerifying, isProcessing, error: payError, setError: setPayError } = useRazorpay();

    const [selectedProvider, setSelectedProvider] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [providerError, setProviderError] = useState('');
    const [paymentStatus, setPaymentStatus] = useState(null); // null | 'success' | 'failure'
    const [failureCode, setFailureCode] = useState(null);
    const [successData, setSuccessData] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    const validationErrorsRef = useRef({});
    const navigate = useNavigate();

    const [fieldLabels] = useState({
        selectedProvider: 'Payment Gateway',
        agreed: 'Terms & Conditions',
    });

    useEffect(() => { if (pageError) setError(pageError); }, [pageError]);
    useEffect(() => { if (payError) setError(payError); }, [payError]);
    useEffect(() => {
        if (providers?.length && selectedProvider === '') {
            setSelectedProvider(providers[0].id);
        }
    }, [providers]);

    const fees = useMemo(() => {
        const total = (feeItems ?? []).reduce((s, r) => s + Number(r.remainingFee ?? 0), 0);
        return { total };
    }, [feeItems]);

    const isFeeZero = !isLoading && fees.total === 0;
    const isPostPayment = paymentStatus === 'success';
    const useSaveAndContinue = isFeeZero || isPostPayment;
    const isAnythingBusy = isProcessing || isSaving;

    const handleSelectProvider = useCallback((id) => {
        setSelectedProvider(id);
        setProviderError('');
        setError('');
        validationErrorsRef.current = { ...validationErrorsRef.current, selectedProvider: null };
        setValidationErrors((p) => ({ ...p, selectedProvider: null }));
    }, []);

    const handleToggleAgreed = useCallback(() => {
        setAgreed((prev) => {
            const next = !prev;
            const err = next ? null : 'Please accept the terms and conditions.';
            validationErrorsRef.current = { ...validationErrorsRef.current, agreed: err };
            setValidationErrors((p) => ({ ...p, agreed: err }));
            setError('');
            return next;
        });
    }, []);

    const handleSaveAndContinue = useCallback(async () => {
        setSaveError('');
        setIsSaving(true);
        try {
            const result = await saveApplicationFee();
            if (result.ok) {
                navigate("/candidate/application-print", { replace: true })
            } else {
                setSaveError(result.error ?? 'Failed to save. Please try again.');
            }
        } finally {
            setIsSaving(false);
        }
    }, [saveApplicationFee]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (useSaveAndContinue) {
            handleSaveAndContinue();
            return;
        }

        setError('');
        setPayError('');
        setShowValidationSummary(false);

        const errors = {};
        if (!selectedProvider) {
            errors.selectedProvider = 'Please select a payment gateway.';
            setProviderError('Please select a payment gateway.');
        } else {
            setProviderError('');
        }
        if (!agreed) {
            errors.agreed = 'Please accept the terms and conditions before proceeding.';
        }

        validationErrorsRef.current = errors;
        setValidationErrors(errors);

        if (Object.values(errors).some(Boolean)) {
            setShowValidationSummary(true);
            return;
        }

        await initiatePayment({
            payeeId: activeEntityId,
            payeeApplicationId: activeApplicationId,
            phaseId: 1,
            paymentProviderId: selectedProvider,
            userLoginId: userLoginId,
            onSuccess: (data) => {
                setSuccessData(data);
                setPaymentStatus('success');
            },
            onFailure: ({ code }) => {
                if (code !== 'DISMISSED') {
                    setFailureCode(code ?? null);
                    setPaymentStatus('failure');
                }
            },
        });
    };

    const saveLabel = useMemo(() => {
        if (isSaving) return 'Saving…';
        if (isCreatingOrder) return 'Creating Order…';
        if (isVerifying) return 'Verifying Payment…';
        if (useSaveAndContinue) return 'Save & Continue';
        return `Proceed to Pay ${fmt(fees.total)}`;
    }, [isSaving, isCreatingOrder, isVerifying, useSaveAndContinue, fees.total]);

    useEffect(() => {
        if (isPostPayment) handleSaveAndContinue();
    }, [isPostPayment]);

    // Failure screen
    if (paymentStatus === 'failure') {
        return (
            <EntityGuard requiredEntityType="candidate">
                <FormCard
                    title="Payment Failed"
                    subtitle="Please try again"
                    icon={XCircle}
                    isLoading={false}
                    onBack={() => window.history.back()}
                    saveLabel={null}
                    saveDisabled
                >
                    <PaymentFailure
                        errorCode={failureCode}
                        onRetry={() => {
                            setPaymentStatus(null);
                            setFailureCode(null);
                            setError('');
                            setPayError('');
                        }}
                        onBack={() => window.history.back()}
                    />
                </FormCard>
            </EntityGuard>
        );
    }

    // Main form
    return (
        <EntityGuard requiredEntityType="candidate">
            <form onSubmit={handleSubmit} className="m-1">
                <FormCard
                    title="Pay Application Fee"
                    subtitle={
                        isPostPayment
                            ? 'Payment confirmed — click Save & Continue to proceed'
                            : 'Review fee details and select a payment gateway to continue'
                    }
                    icon={CreditCard}
                    isLoading={isLoading}
                    loadingText="Loading fee details..."
                    saveLabel={saveLabel}
                    isSaving={isAnythingBusy}
                    saveDisabled={isAnythingBusy || isLoading || !canEdit}
                    showHint={false}
                >
                    {/* {isPostPayment && (
                        <PaymentSuccess
                            amount={fees.total}
                            transactionId={successData?.transactionId}
                            orderId={successData?.orderId}
                            paymentId={successData?.paymentId}
                        // extraFields={[
                        //     { label: 'Applied Post', value: candidateInfo?.post },
                        // ]}
                        />
                    )} */}

                    {saveError && (
                        <div className="mx-4 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm font-medium">{saveError}</p>
                        </div>
                    )}

                    {!isPostPayment && (
                        <PayApplicationFeeForm
                            candidateInfo={candidateInfo}
                            feeItems={feeItems ?? []}
                            fees={fees}
                            providers={providers ?? []}
                            selectedProvider={selectedProvider}
                            onSelectProvider={handleSelectProvider}
                            agreed={agreed}
                            onToggleAgreed={handleToggleAgreed}
                            providerError={providerError}
                            isProcessing={isProcessing}
                            isCreatingOrder={isCreatingOrder}
                            isVerifying={isVerifying}
                            isLoading={isLoading}
                            error={error}
                            isFeeZero={isFeeZero}
                        />
                    )}
                </FormCard>
            </form>

            <ValidationSummary
                mode="popup"
                errors={validationErrors}
                fieldLabels={fieldLabels}
                fieldOrder={FIELD_ORDER}
                show={showValidationSummary}
                onClose={() => setShowValidationSummary(false)}
            />
        </EntityGuard>
    );
};

export default PayApplicationFee;