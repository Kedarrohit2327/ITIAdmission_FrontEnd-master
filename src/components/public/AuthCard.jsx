import { User } from "lucide-react";
import Button from "../base/Button";
import { useState, useEffect } from "react";
import Login from "../../components/public/Login";
import OtpVerification from "../base/OtpVerification";
import ConfirmBox from "../base/ConfirmBox";
import { useAuth } from "../../hooks/AuthProvider";
import { useNotification } from "../../hooks/NotificationProvider";
import { useNavigate } from "react-router-dom";
import useAccount from '../../api/hooks/account/useAccount';
import useBase from '../../api/hooks/base/useBase';
import { useUI } from "../../hooks/UIProvider";

export default function AuthCard() {
    const { t } = useUI();
    const [showNewRegistrationPopup, setShowNewRegistrationPopup] = useState(false);
    const [showSignInPopup, setShowSignInPopup] = useState(false);
    const [showOtpPopup, setShowOtpPopup] = useState(false);
    const [showConfirmBox, setShowConfirmBox] = useState(false);
    const [otpConfig, setOtpConfig] = useState(null);
    const [otpData, setOtpData] = useState(null);
    const [confirmData, setConfirmData] = useState(null);

    const { login } = useAuth();
    const { updateUserLogin } = useAccount();
    const { notify } = useNotification();
    const navigate = useNavigate();
    const { isNewCandidateRegistrationStarted } = useBase();

    const handleNewRegistrationClick = () => {
        setShowNewRegistrationPopup(true);
    };

    const handleSignInClick = () => {
        setShowSignInPopup(true);
    };

    // ============================================================
    // HANDLERS - MULTIPLE SESSIONS
    // ============================================================

    const handleMultipleSessionsDetected = ({ userData, onConfirm, onCancel }) => {
        // Store the confirm handlers
        setConfirmData({ userData, onConfirm, onCancel });

        // Close ALL other popups
        setShowSignInPopup(false);
        setShowOtpPopup(false);

        // Show confirm box
        setShowConfirmBox(true);
    };

    const handleConfirmKillSessions = async () => {
        if (confirmData?.onConfirm) {
            // Execute the kill sessions action
            // ConfirmBox will auto-close after this completes
            await confirmData.onConfirm(confirmData.userData);

            // Clear confirm data after action completes
            setConfirmData(null);
        }
    };

    const handleConfirmCancel = () => {
        if (confirmData?.onCancel) confirmData.onCancel();

        // Close confirm box
        setShowConfirmBox(false);
        setConfirmData(null);

        // All popups should be closed now
        // User returns to AuthCard main view
    };

    // ============================================================
    // HANDLERS - OTP FLOW
    // ============================================================

    const handleOtpRequired = ({ otpConfig, otpData }) => {
        // Store OTP data
        setOtpConfig(otpConfig);
        setOtpData(otpData);

        // Close ALL other popups
        setShowSignInPopup(false);
        setShowConfirmBox(false);

        // Open OTP popup
        setShowOtpPopup(true);
    };

    const handleOtpVerificationSuccess = async (verificationData) => {
        // Complete login with verified data
        if (verificationData && otpData) {
            const response = await updateUserLogin({
                UserId: otpData.UserId,
                LoggedInSessionId: otpData.LoggedInSessionId,
            });

            if (response.Success) {
                const newUser = {
                    UserId: otpData.UserId,
                    UserTypeId: otpData.UserTypeId,
                    UserTypeCode: otpData.UserTypeCode,
                    UserLoginId: otpData.UserLoginId,
                    UserName: otpData.UserName,
                    DashboardUrl: otpData.DashboardUrl,
                    PhotoUrl: otpData.PhotoUrl,
                    CurrentLoginDateTime: otpData.CurrentLoginDateTime,
                    LastLoginDateTime: otpData.LastLoginDateTime,
                    LoggedInSessionId: otpData.LoggedInSessionId,
                    SecurityQuestionId: otpData.SecurityQuestionId,
                    IpAddress: otpData.IpAddress,
                    DeviceId: otpData.DeviceId,
                    IsMultipleLoginAllowed: otpData.IsMultipleLoginAllowed,
                    Is2FARequired: otpData.Is2FARequired,
                    IsPasswordResetDone: otpData.IsPasswordResetDone,
                    AccessToken: response.Data.AccessToken,
                    AccessTokenExpiresDateTime: response.Data.AccessTokenExpiresDateTime
                };

                await login(newUser);

                // Navigate BEFORE closing popup to avoid flash
                navigate(otpData.NavigateUrl, { replace: true });

                // Close ALL popups after navigation starts
                setShowOtpPopup(false);
                setShowSignInPopup(false);
                setShowConfirmBox(false);

                // Clear OTP data
                setOtpConfig(null);
                setOtpData(null);
                setConfirmData(null);
            } else {
                notify(response.Message || t('Home_Error_UnableToLogin'), 'error');
            }
        } else {
            notify(t('Home_Error_UnableToLogin'), 'error');

            // Close all popups even on error
            setShowOtpPopup(false);
            setShowSignInPopup(false);
            setShowConfirmBox(false);

            // Clear all data
            setOtpConfig(null);
            setOtpData(null);
            setConfirmData(null);
        }
    };

    const handleOtpVerificationClose = () => {
        // Close ALL popups
        setShowOtpPopup(false);
        setShowSignInPopup(false);
        setShowConfirmBox(false);

        // Clear all data
        setOtpConfig(null);
        setOtpData(null);
        setConfirmData(null);
    };

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <>
            <div className="flex items-center justify-center px-0 mt-2 md:mt-0">
                <div className="relative w-full max-w-md  bg-(--bg-color-login-box) shadow-xl px-4 py-5 sm:mt-2 border border-(--border-color-login-box)">

                    {/* Floating Header */}
                    <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2">
                        <div className="flex items-center whitespace-nowrap gap-2 bg-(--bg-color-login-box-header) hover:bg-(--bg-color-login-box-header-hover) transition-colors text-white px-12 py-1.5 md:py-2 rounded-md shadow-lg">
                            <User className="text-(--font-color-login-box-header) text-base md:text-lg font-extrabold" />
                            <span className="text-base sm:text-lg font-semibold">
                                {t("Home_SignIn")}
                            </span>
                        </div>
                    </div>

                    {/* Illustration */}
                    <div className="mt-6 md:mt-8 flex justify-center">
                        <div className="w-30 sm:w-38 h-18 sm:h-22 rounded-lg flex justify-center">
                            <img src="../../../public/images/LoginFlow.svg"></img>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-2 md:mt-3 space-y-4">

                        {/* Existing User */}
                        <div className="grid grid-cols-[50%_50%] justify-center items-center gap-3 max-w-md mx-auto">

                            {/* Text */}
                            <span className="text-gray-700 text-sm md:text-base font-medium text-right pr-2">
                                {t("Home_ExistingUser")}
                            </span>

                            {/* Button */}
                            <div className="flex justify-start">
                                <Button
                                    variant="success"
                                    soft
                                    className="text-base! md:text-lg! py-1! md:py-1.5! w-30! md:w-35! text-nowrap"
                                    onClick={handleSignInClick}
                                >
                                    {t("Home_SignIn")}
                                </Button>
                            </div>
                        </div>

                        {/* New User */}
                        {isNewCandidateRegistrationStarted?.Data && (
                            <div className="grid grid-cols-[50%_50%] justify-center items-center gap-3 max-w-md mx-auto">

                                {/* Text */}
                                <span className="text-gray-700 text-sm md:text-base font-medium text-right pr-2">
                                    {t("Home_NotRegistered")}
                                </span>

                                {/* Button */}
                                <div className="flex justify-start">
                                    <Button
                                        variant="danger"
                                        soft
                                        className="text-base! md:text-lg! py-1! md:py-1.5! w-30! md:w-35!"
                                        onClick={handleNewRegistrationClick}
                                    >
                                        {t("Home_Register")}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Help */}
                    <div className="mt-5 md:mt-8 text-center text-sm md:text-base text-gray-700">
                        {t("Home_ForgotPassword")}{" "}
                        <a
                            href="/forgot-password"
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            {t("Home_ClickHere")}
                        </a>
                    </div>
                </div>
            </div>


            {/* Login Popup */}
            <Login
                show={showSignInPopup}
                onClose={() => setShowSignInPopup(false)}
                onOtpRequired={handleOtpRequired}
                onMultipleSessionsDetected={handleMultipleSessionsDetected}
            />

            {/* Multiple Sessions Confirm Box */}
            <ConfirmBox
                show={showConfirmBox}
                onClose={handleConfirmCancel}
                onConfirm={handleConfirmKillSessions}
                onCancel={handleConfirmCancel}
                title={t('Home_ConfirmBox_MultipleSessions_Title')}
                message={t('Home_ConfirmBox_MultipleSessions_Message')}
                type="warning"
                confirmText={t('Home_ConfirmBox_MultipleSessions_Confirm')}
                cancelText={t('Home_ConfirmBox_MultipleSessions_Cancel')}
                danger={true}
                size="lg"
            />

            {/* OTP Verification Popup */}
            {showOtpPopup && otpData && otpConfig && (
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
}