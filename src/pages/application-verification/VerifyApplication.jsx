import { useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import FormCard from '../../components/base/FormCard';
import VerifyApplicationForm from '../../components/application-verification/VerifyApplicationForm';
import OtpVerification from '../../components/base/OtpVerification';
import useVerifyApplication from '../../api/hooks/application-verification/useVerifyApplication';
import { useAuth } from '../../hooks/AuthProvider';
import { useNotification } from '../../hooks/NotificationProvider';

const VerifyApplication = () => {
    const { userInfo } = useAuth();
    const { notify } = useNotification();

    const userId = userInfo?.UserId ?? null;
    const userLoginId = userInfo?.UserLoginId ?? null;
    const userTypeId = userInfo?.UserTypeId ?? null;
    const userName = userInfo?.UserName ?? null;

    const {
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
        canCancel,
    } = useVerifyApplication({ userId, userLoginId, userTypeId, userName });

    const [showOtpPopup, setShowOtpPopup] = useState(false);
    const [otpConfig, setOtpConfig] = useState(null);
    const [otpData, setOtpData] = useState(null);

    const handleConfirm = async () => {
        const result = await confirmApplication();
        if (!result.ok) notify(result.error, "error");
    };

    const handleCancelClick = () => {
        const profileSummary = applicationData?.profileSummary ?? null;

        const builtOtpConfig = {
            mode: 'modal',
            otpLength: 4,
            method: 'sms',
            resendTimeout: 60,
            title: 'Verify Mobile Number',
            description: 'A 4-digit OTP will be sent to the candidate`s registered mobile number to confirm the cancel request.',
            purpose: 'application-cancel',
        };

        const builtOtpData = {
            UserLoginId: userLoginId,
            UserMobileNo: profileSummary?.mobileNo ?? '',
            UserEMailId: profileSummary?.emailId ?? '',
            UserId: profileSummary?.candidateId ?? userId,
        };

        setOtpConfig(builtOtpConfig);
        setOtpData(builtOtpData);
        setShowOtpPopup(true);
    };

    const handleOtpVerificationSuccess = async () => {
        setShowOtpPopup(false);
        setOtpConfig(null);
        setOtpData(null);

        const result = await cancelApplication();
        if (!result.ok) notify(result.error, 'error');
    };

    const handleOtpVerificationClose = () => {
        setShowOtpPopup(false);
        setOtpConfig(null);
        setOtpData(null);
    };

    const formData = {
        profileSummary: applicationData?.profileSummary ?? null,
        feePayments: applicationData?.feePayments ?? [],
    };

    const renderEligibilityError = () => (
        <div style={{
            margin: '24px 20px',
            padding: '16px 20px',
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            borderRadius: 8,
            fontSize: 14,
            color: '#991b1b',
            fontWeight: 500,
        }}>
            {eligibilityError || "You are not authorized to verify applications at this time. Please contact the system administrator if you believe this is an error."}
        </div>
    );

    const renderForm = () => (
        <>
            <VerifyApplicationForm
                isEligible={isEligible}
                isVerificationAllowed={isVerificationAllowed}
                isCancellationAllowed={isCancellationAllowed}

                applicationIdDisplay={applicationIdDisplay}
                onApplicationIdChange={handleApplicationIdDisplayChange}
                onSearch={searchApplication}
                isSearching={isSearching}
                searchError={searchError}

                applicationData={applicationData}
                formData={formData}
                dataVisible={dataVisible}

                docsVerified={docsVerified}
                onDocsVerifiedChange={setDocsVerified}
                feePaid={feePaid}
                onFeePaidChange={setFeePaid}
                canCheckAllVerified={canCheckAllVerified}
                allVerified={allVerified}
                onAllVerifiedChange={setAllVerified}

                onConfirm={handleConfirm}
                isConfirming={isConfirming}
                canConfirm={canConfirm}

                onCancel={handleCancelClick}
                isCancelling={isCancelling}
                canCancel={canCancel}
            />
        </>
    );

    return (
        <>
            <FormCard
                title="Application Confirmation"
                icon={ClipboardCheck}
                isLoading={eligibilityLoading}
                loadingText="Checking authorization..."
                showFooter={false}
                className="m-1"
            >
                {!eligibilityLoading && (
                    (!isEligible || eligibilityError)
                        ? renderEligibilityError()
                        : renderForm()
                )}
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
        </>
    );
};

export default VerifyApplication;