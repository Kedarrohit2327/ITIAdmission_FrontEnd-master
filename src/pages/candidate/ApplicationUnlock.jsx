import { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import EntityGuard from '../../components/base/EntityGuard';
import FormCard from '../../components/base/FormCard';
import ApplicationUnlockForm from '../../components/candidate/ApplicationUnlockForm';
import useApplicationUnlock from '../../api/hooks/candidate/useApplicationUnlock';
import OtpVerification from '../../components/base/OtpVerification';
import config from '../../config/candidateApplicationSummaryConfig';
import { useUI } from '../../hooks/UIProvider';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../hooks/NotificationProvider';
import useAccount from '../../api/hooks/account/useAccount';

const ApplicationUnlock = () => {
    const { t } = useUI();
    const { getTransferToken } = useAccount();
    const { notify } = useNotification();
    const navigate = useNavigate();
    const { activeEntityId, activeApplicationId } = useEntity();
    const { userInfo, clearSession } = useAuth();
    const userLoginId = userInfo ? userInfo.UserLoginId : null;

    const { isLoading, canEdit, pageError, profileSummary, documents, feePayments, unlockApplication } = useApplicationUnlock({ candidateId: activeEntityId, applicationId: activeApplicationId, userLoginId });

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showOtpPopup, setShowOtpPopup] = useState(false);
    const [otpConfig, setOtpConfig] = useState(null);
    const [otpData, setOtpData] = useState(null);
    const [proceeding, setProceeding] = useState(false);
    const [proceedError, setProceedError] = useState('');

    useEffect(() => {
        if (pageError) setError(pageError);
    }, [pageError]);

    const handleProceed = async () => {
        setProceeding(true);
        setProceedError('');

        const externalUrl = import.meta.env.VITE_ADMISSION_BASE_URL ?? null;

        if (externalUrl) {
            const tokenResult = await getTransferToken();

            if (!tokenResult?.Success || !tokenResult?.Data) {
                setProceedError(t('Dashboard_Error_TransferFailed'));
                setProceeding(false);
                return;
            }

            clearSession(false);
            window.location.href = `${externalUrl}/auto-login?sessionId=${userInfo.LoggedInSessionId}&token=${tokenResult.Data}`;
            return;
        }

        setProceeding(false);
    };

    const handleSubmitClick = () => {
        const mobileNo = profileSummary?.mobileNo ?? '';

        const builtOtpConfig = {
            mode: 'modal',
            otpLength: 4,
            method: 'sms',
            resendTimeout: 60,
            title: t('ApplicationUnlock_Otp_Title'),
            description: t('ApplicationUnlock_Otp_Description', { length: 4 }),
            purpose: 'application-unlock',
        };

        const builtOtpData = {
            UserLoginId: userLoginId,
            UserMobileNo: mobileNo,
            UserEMailId: profileSummary?.emailId ?? '',
            UserId: profileSummary?.candidateId ?? '',
        };

        setOtpConfig(builtOtpConfig);
        setOtpData(builtOtpData);
        setShowOtpPopup(true);
    };

    const handleOtpVerificationSuccess = async () => {
        setShowOtpPopup(false);
        setOtpConfig(null);
        setOtpData(null);

        setIsSubmitting(true);
        setError('');

        try {
            const result = await unlockApplication();

            if (result.ok) {
                handleProceed();
            } else {
                setError(result.error || 'Failed to unlock application. Please try again.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOtpVerificationClose = () => {
        setShowOtpPopup(false);
        setOtpConfig(null);
        setOtpData(null);
    };

    return (
        <EntityGuard requiredEntityType="candidate">
            <FormCard
                title={`${t('ApplicationUnlock_Page_Title')} - ${profileSummary?.applicationIdDisplay ?? 'N/A'}`}
                icon={ClipboardList}
                isLoading={isLoading}
                loadingText={t('ApplicationUnlock_Page_LoadingText')}
                showFooter={false}
                className="m-1"
            >
                <ApplicationUnlockForm
                    profileSummary={profileSummary}
                    documents={documents}
                    feePayments={feePayments}
                    config={config}
                    isLoading={isLoading}
                    error={error}
                    canEdit={canEdit}
                    isSubmitting={isSubmitting}
                    onSubmit={handleSubmitClick}
                />
            </FormCard>

            {showOtpPopup && otpConfig && otpData && (
                <OtpVerification
                    show={showOtpPopup}
                    onClose={handleOtpVerificationClose}
                    onSuccess={handleOtpVerificationSuccess}
                    config={otpConfig}
                    userData={otpData}
                />
            )}
        </EntityGuard>
    );
};

export default ApplicationUnlock;