import { useEffect, useState, useRef } from 'react';
import { LogIn, Lock, AlertCircle, X, Key } from 'lucide-react';
import captchaConfig from '../../config/captchaConfig';
import InputText from '../base/InputText';
import Captcha from '../base/Captcha';
import Button from '../base/Button';
import Validator from '../../utils/validator';
import ValidationSummary from '../base/ValidationSummary';
import Loader from "../base/Loader";
import useAccount from '../../api/hooks/account/useAccount';
import { useAuth } from "../../hooks/AuthProvider";
import { useNotification } from "../../hooks/NotificationProvider";
import { useNavigate } from "react-router-dom";
import { getDeviceId, generateDeviceFingerprint } from "../../api/axios/tokenStore";
import { useUI } from "../../hooks/UIProvider";

const Login = ({ show = false, onClose, onOtpRequired, onMultipleSessionsDetected }) => {
    const { t } = useUI();

    const [formData, setFormData] = useState({ loginId: '', password: '', captcha: '' });
    const fieldLabels = {
        loginId: t('Login_Field_LoginId_Label'),
        password: t('Login_Field_Password_Label'),
        captcha: t('Login_Field_Captcha_Label'),
    };
    const [forceShowErrors, setForceShowErrors] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [isClosing, setIsClosing] = useState(false);
    const [formKey, setFormKey] = useState(0);

    const { userLogin, updateUserLogin } = useAccount();
    const { login } = useAuth();
    const { notify } = useNotification();
    const captchaRef = useRef(null);
    const navigate = useNavigate();

    // ============================================================
    // EFFECTS - MODAL LIFECYCLE
    // ============================================================

    // Reset everything when the modal is opened or closed
    useEffect(() => {
        if (show) {
            setFormData({ loginId: '', password: '', captcha: '' });
            setForceShowErrors(false);
            setValidationErrors({});
            setShowValidationSummary(false);
            setIsSubmitting(false);
            setLoginError('');
            setIsClosing(false);
            setFormKey(prev => prev + 1);
        } else {
            setIsClosing(false);
        }
    }, [show]);

    // Prevent body scroll while modal is open
    useEffect(() => {
        if (show) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [show]);

    // Handle Escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && show && !isSubmitting) {
                handleClose();
            }
        };

        if (show) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [show, isSubmitting]);

    // ============================================================
    // EFFECTS - VALIDATION
    // ============================================================

    // Watch for validation settling after submit is triggered
    useEffect(() => {
        if (isSubmitting && forceShowErrors) {
            const timer = setTimeout(() => {
                const hasErrors = Object.values(validationErrors).some(
                    (e) => e !== null && e !== undefined && e !== ''
                );

                if (hasErrors) {
                    setShowValidationSummary(true);
                    setIsSubmitting(false);
                } else {
                    handleLogin();
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [isSubmitting, forceShowErrors, validationErrors]);

    // ============================================================
    // HANDLERS - FORM CONTROLS
    // ============================================================

    const handleChange = (field) => (value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (loginError) setLoginError('');
    };

    const handleValidationChange = (fieldName, error) => {
        setValidationErrors((prev) => ({ ...prev, [fieldName]: error }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoginError('');

        // Captcha-first guard (only when captcha is enabled)
        if (captchaConfig.enabled) {
            if (!formData.captcha || formData.captcha.trim() === '') {
                setValidationErrors((prev) => ({
                    ...prev,
                    captcha: t('Login_Field_Captcha_Required'),
                }));

                setForceShowErrors(true);
                setShowValidationSummary(true);

                return;
            }
        }

        setShowValidationSummary(false);
        setForceShowErrors(true);
        setIsSubmitting(true);
    };

    const handleClose = () => {
        if (isSubmitting) return;

        setIsClosing(true);
        setTimeout(() => {
            if (onClose) onClose();
        }, 500);
    };

    // ============================================================
    // HANDLERS - LOGIN FLOW
    // ============================================================

    const handleLogin = async () => {
        try {
            const userData = await userLogin({
                UserLoginId: formData.loginId,
                UserPassword: formData.password,
                DeviceId: getDeviceId(),
                DeviceInfo: navigator.userAgent,
                DeviceFingerprint: generateDeviceFingerprint()
            });

            if (userData.Success) {
                if (userData.Data.IsLoginAllowed) {
                    // Credentials are valid - now check multiple login status
                    if (!userData.Data.IsMultipleLoginAllowed) {
                        // Multiple login NOT allowed - need to kill active sessions
                        setIsSubmitting(false);

                        // Close login popup
                        handleClose();

                        // Notify parent to show confirm box
                        if (onMultipleSessionsDetected) {
                            onMultipleSessionsDetected({
                                userData: userData.Data,
                                onConfirm: handleKillSessions,
                                onCancel: handleMultipleSessionsCancel
                            });
                        }
                    } else {
                        // Multiple login IS allowed - proceed normally
                        proceedToOtpOrDashboard(userData.Data);
                    }
                } else {
                    // Credentials invalid or other error
                    if (captchaRef.current) captchaRef.current.refresh();
                    setFormData((prev) => ({ ...prev, captcha: '' }));
                    setLoginError(userData.Data.ErrorMessage || t('Login_Error_NotAllowed'));
                    setIsSubmitting(false);
                }
            } else {
                if (captchaRef.current) captchaRef.current.refresh();
                setFormData((prev) => ({ ...prev, captcha: '' }));
                setLoginError(userData.Message || t('Login_Error_InvalidCredentials'));
                setIsSubmitting(false);
            }
        } catch (error) {
            if (captchaRef.current) captchaRef.current.refresh();
            setFormData((prev) => ({ ...prev, captcha: '' }));
            setLoginError(error.message || t('Login_Error_Generic'));
            setIsSubmitting(false);
        }
    };

    const proceedToOtpOrDashboard = async (userData) => {
        // Check if OTP verification is required
        if (userData.Is2FARequired) {
            // Prepare OTP configuration based on server response
            const config = {
                mode: 'modal',
                otpLength: userData.OtpLength || 6,
                method: userData.OtpMethod || 'both',
                autoNavigate: true,
                navigateUrl: userData.NavigateUrl,
                resendTimeout: userData.OtpResendTimeout || 60,
                purpose: 'login',
                title: t('Login_2FA_Title'),
                description: t('Login_2FA_Description'),
            };

            // Close the login popup and pass data to parent to open OTP popup
            if (onOtpRequired) {
                onOtpRequired({
                    otpConfig: config,
                    otpData: userData
                });
            }

            // Close this login modal
            handleClose();
        } else {
            const response = await updateUserLogin({
                UserId: userData.UserId,
                LoggedInSessionId: userData.LoggedInSessionId,
            });

            if (response.Success) {
                const newUser = {
                    UserId: userData.UserId,
                    UserTypeId: userData.UserTypeId,
                    UserTypeCode: userData.UserTypeCode,
                    UserLoginId: userData.UserLoginId,
                    UserName: userData.UserName,
                    DashboardUrl: userData.DashboardUrl,
                    PhotoUrl: userData.PhotoUrl,
                    CurrentLoginDateTime: userData.CurrentLoginDateTime,
                    LastLoginDateTime: userData.LastLoginDateTime,
                    LoggedInSessionId: userData.LoggedInSessionId,
                    SecurityQuestionId: userData.SecurityQuestionId,
                    IpAddress: userData.IpAddress,
                    DeviceId: userData.DeviceId,
                    IsMultipleLoginAllowed: userData.IsMultipleLoginAllowed,
                    Is2FARequired: userData.Is2FARequired,
                    IsPasswordResetDone: userData.IsPasswordResetDone,
                    AccessToken: response.Data.AccessToken,
                    AccessTokenExpiresDateTime: response.Data.AccessTokenExpiresDateTime
                };

                await login(newUser);
                navigate(userData.NavigateUrl, { replace: true });
                handleClose();

            } else {
                notify(response.Message || t('Login_Error_UnableToLogin'), 'error');
            }
        }
    };

    // ============================================================
    // HANDLERS - MULTIPLE SESSIONS
    // ============================================================

    const handleKillSessions = async (userData) => {
        proceedToOtpOrDashboard(userData);
    };

    const handleMultipleSessionsCancel = () => {
        // User cancelled - just clean up, parent will handle closing confirm box
    };

    // ============================================================
    // RENDER
    // ============================================================

    if (!show && !isClosing) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onClick={handleClose}
                aria-hidden="true"
            />

            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
                <div
                    className={`relative w-full max-w-md flex flex-col border shadow-2xl rounded-lg
                         ${isClosing ? 'animate-modalSlideOut' : 'animate-modalSlideIn'}`}
                    style={{
                        backgroundColor: 'var(--bg-color-login-box)',
                        borderColor: 'var(--border-color-login-box)',
                        maxHeight: '95vh'
                    }}
                >

                    {/* Header */}
                    <div
                        className="w-full flex items-center justify-between px-3 border-b rounded-t-lg"
                        style={{
                            borderColor: 'var(--border-color-login-box)',
                            background: 'linear-gradient(to right, var(--bg-color-login-box-header), var(--bg-color-login-box-header-hover))',
                        }}
                    >
                        {/* Title */}
                        <span
                            className="flex items-center gap-2 text-base md:text-lg font-bold py-2 md:py-2.5"
                            style={{ color: 'var(--font-color-login-box-header)' }}
                        >
                            <Lock
                                className="w-4 h-4 md:w-5 md:h-5"
                                style={{ color: 'var(--font-color-login-box-header)' }}
                            />
                            {t('Login_Header_Title')}
                        </span>

                        {/* Close button */}
                        <button
                            type="button"
                            onClick={handleClose}
                            className="text-white/60 hover:text-white transition-colors p-1 rounded"
                            aria-label={t('Login_Button_Close_AriaLabel')}
                        >
                            <X className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="px-3 py-2 md:py-3 overflow-y-auto">

                        {/* Error banner */}
                        {loginError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 shrink-0" />
                                    {loginError}
                                </p>
                            </div>
                        )}

                        {/* Validation Summary */}
                        <ValidationSummary
                            mode="popup"
                            errors={validationErrors}
                            fieldLabels={fieldLabels}
                            show={showValidationSummary}
                            onClose={() => setShowValidationSummary(false)}
                        />

                        {/* Form */}
                        <form key={formKey} onSubmit={handleSubmit} className="space-y-4">

                            {/* Login ID */}
                            <InputText
                                label=""
                                name="loginId"
                                type="text"
                                placeholder={t('Login_Field_LoginId_Placeholder')}
                                prefix={<Lock className="w-5 h-5" />}
                                value={formData.loginId}
                                onChange={handleChange('loginId')}
                                validators={[
                                    Validator.isRequired(t('Login_Field_LoginId_Required')),
                                    Validator.minLength(5, t('Login_Field_LoginId_MinLength')),
                                ]}
                                onValidationChange={handleValidationChange}
                                forceShowError={forceShowErrors}
                                disabled={isSubmitting}
                                required
                                clearable
                            />

                            {/* Password */}
                            <InputText
                                label=""
                                name="password"
                                type="password"
                                placeholder={t('Login_Field_Password_Placeholder')}
                                prefix={<Key className="w-5 h-5" />}
                                value={formData.password}
                                onChange={handleChange('password')}
                                validators={[
                                    Validator.isRequired(t('Login_Field_Password_Required')),
                                    Validator.minLength(8, t('Login_Field_Password_MinLength')),
                                ]}
                                onValidationChange={handleValidationChange}
                                forceShowError={forceShowErrors}
                                disabled={isSubmitting}
                                showPasswordToggle
                                required
                                clearable
                            />

                            {/* Captcha (conditional) */}
                            {captchaConfig.enabled && (
                                <Captcha
                                    ref={captchaRef}
                                    label=""
                                    name="captcha"
                                    type={captchaConfig.type}
                                    difficulty={captchaConfig.difficulty}
                                    length={captchaConfig.length}
                                    value={formData.captcha}
                                    onChange={handleChange('captcha')}
                                    onValidationChange={handleValidationChange}
                                    validators={[
                                        Validator.captchaRequired(t('Login_Field_Captcha_Required')),
                                    ]}
                                    required
                                    clearable={captchaConfig.clearable}
                                    forceShowError={forceShowErrors}
                                    disabled={isSubmitting}
                                    caseSensitive={captchaConfig.caseSensitive}
                                    enableVoice={captchaConfig.enableVoice}
                                    voiceLanguage={captchaConfig.voiceLanguage}
                                    voiceRate={captchaConfig.voiceRate}
                                    voicePitch={captchaConfig.voicePitch}
                                />
                            )}

                            {/* Submit */}
                            <Button
                                type="submit"
                                variant="primary"
                                size="md"
                                fullWidth
                                loading={isSubmitting}
                                disabled={isSubmitting}
                                leftIcon={!isSubmitting && <LogIn />}
                                className="text-base! md:text-lg! py-1! md:py-1.5! bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl mt-2"
                            >
                                {isSubmitting ? t('Login_Button_SigningIn') : t('Login_Button_SignIn')}
                            </Button>
                        </form>
                    </div>

                    {/* Footer */}
                    <div className="my-3 md:my-5 text-center text-sm md:text-base text-gray-700">
                        {t('Login_Footer_TroubleSigning')}{" "}
                        <a
                            href="/forgot-password"
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            {t('Login_Footer_ClickHere')}
                        </a>
                    </div>
                </div>
            </div>

            {isSubmitting && <Loader text={t('Login_Loader_Submitting')} />}

            <style>{`
                @keyframes modalSlideIn {
                    from {
                        opacity: 0;
                        transform: translateY(-40px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes modalSlideOut {
                    from {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateY(-40px);
                    }
                }

                .animate-modalSlideIn {
                    animation: modalSlideIn 0.5s ease-out forwards;
                }

                .animate-modalSlideOut {
                    animation: modalSlideOut 0.5s ease-in forwards;
                }
            `}</style>
        </>
    );
};

export default Login;