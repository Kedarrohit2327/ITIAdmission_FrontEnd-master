import { useState, useEffect } from 'react';
import { Mail, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import InputText from '../../components/base/InputText';
import ValidationSummary from '../../components/base/ValidationSummary';
import Validator from '../../utils/validator';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthProvider';
import FormCard from '../../components/base/FormCard';
import useChangeContact from '../../api/hooks/candidate/useChangeContact';
import { notify } from '../../utils/notificationService';
import OtpVerification from '../../components/base/OtpVerification';
import { useUI } from '../../hooks/UIProvider';

const OTP_CONFIG = {
    emailRequired: import.meta.env.VITE_EMAIL_VERIFICATION_REQUIRED === 'true',
};

const OTP_FIELD_KEY = 'emailOtpVerification';

const THEME = {
    headerFrom: '#065f46', headerMid: '#047857', headerTo: '#059669',
    footerBg: '#022c22', footerBorder: '#047857',
    saveBtnFrom: '#065f46', saveBtnTo: '#059669', saveBtnColor: '#ffffff',
    accentStar: '#6ee7b7',
};

const ChangeEmail = ({ candidateId }) => {
    const { t } = useUI();
    const { userInfo } = useAuth();
    const { changeCandidateContact } = useChangeContact();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: '' });
    const [fieldLabels, setFieldLabels] = useState({
        [OTP_FIELD_KEY]: t('ChangeEmail_FieldLabel_OtpVerification'),
    });
    const [forceShowErrors, setForceShowErrors] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isChanging, setIsChanging] = useState(false);

    const [otpState, setOtpState] = useState({
        verified: false,
        enabled: OTP_CONFIG.emailRequired,
    });
    const [otpModal, setOtpModal] = useState({ show: false, contact: '' });

    useEffect(() => {
        if (otpState.verified) {
            setValidationErrors((prev) => ({ ...prev, [OTP_FIELD_KEY]: null }));
        }
    }, [otpState.verified]);

    useEffect(() => {
        if (isChanging && forceShowErrors) {
            const timer = setTimeout(() => {
                const emailOtpBlocking = otpState.enabled && !otpState.verified;
                const injected = {
                    [OTP_FIELD_KEY]: emailOtpBlocking
                        ? t('ChangeEmail_Validation_Otp_Required')
                        : null,
                };
                setValidationErrors((prev) => ({ ...prev, ...injected }));

                const hasRealErrors = Object.entries(validationErrors)
                    .filter(([k]) => k !== OTP_FIELD_KEY)
                    .some(([, e]) => e);

                if (hasRealErrors || emailOtpBlocking) {
                    setShowValidationSummary(true);
                    setIsChanging(false);
                } else {
                    handleChangeEmail();
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [isChanging, forceShowErrors, validationErrors, otpState]);

    const handleFieldChange = (field) => (value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (field === 'email' && otpState.verified) {
            setOtpState((prev) => ({ ...prev, verified: false }));
        }
    };

    const handleValidationChange = (fieldName, error, fieldLabel) => {
        setValidationErrors((prev) => ({ ...prev, [fieldName]: error }));
        if (fieldLabel) setFieldLabels((prev) => ({ ...prev, [fieldName]: fieldLabel }));
    };

    const canVerify = () =>
        !!formData.email && !validationErrors.email && !otpState.verified;

    const handleVerifyClick = () => setOtpModal({ show: true, contact: formData.email });
    const handleOtpVerified = () => { setOtpState((prev) => ({ ...prev, verified: true })); setOtpModal({ show: false, contact: '' }); };
    const handleOtpClose = () => setOtpModal({ show: false, contact: '' });

    const handleConflictField = () => {
        setOtpState((prev) => ({ ...prev, verified: false }));
        setFormData({ email: '' });
        setValidationErrors((prev) => ({ ...prev, [OTP_FIELD_KEY]: null }));
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        setShowValidationSummary(false);
        setForceShowErrors(true);
        setIsChanging(true);
    };

    const handleChangeEmail = async () => {
        try {
            const result = await changeCandidateContact({
                candidateId,
                ContactType: 'email',
                MobileNo: '',
                EMailId: formData.email,
                UserLoginId: userInfo?.UserLoginId,
            });

            if (!result?.Success) {
                if (result?.ConflictField === 'email') handleConflictField();
                notify(result?.Message || t('ChangeEmail_Notify_Failed'), 'error');
                return;
            }

            notify(t('ChangeEmail_Notify_Success'), 'success');
            navigate(userInfo?.DashboardUrl, { replace: true });
        } catch (error) {
            console.error('Change email error:', error);
            notify(t('ChangeEmail_Notify_Error'), 'error');
        } finally {
            setIsChanging(false);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <FormCard
                    title={t('ChangeEmail_Page_Title')}
                    subtitle={t('ChangeEmail_Page_Subtitle')}
                    icon={Mail}
                    size="sm"
                    theme={THEME}
                    saveLabel={isChanging ? t('ChangeEmail_Page_Saving') : t('ChangeEmail_Page_SaveLabel')}
                    isSaving={isChanging}
                    saveDisabled={isChanging}
                    showHint={false}
                >
                    <div className="px-4 py-4 md:py-5 space-y-5">
                        <div>
                            <div className="flex items-end gap-2">
                                <div className="flex-1">
                                    <InputText
                                        label={t('ChangeEmail_Field_Email_Label')}
                                        name="email"
                                        type="email"
                                        placeholder={t('ChangeEmail_Field_Email_Placeholder')}
                                        value={formData.email}
                                        onChange={handleFieldChange('email')}
                                        validators={[
                                            Validator.isRequired(t('ChangeEmail_Validation_Email_Required')),
                                            Validator.email(t('ChangeEmail_Validation_Email_Invalid')),
                                        ]}
                                        onValidationChange={handleValidationChange}
                                        forceShowError={forceShowErrors}
                                        disabled={isChanging || otpState.verified}
                                        required
                                        clearable={!otpState.verified}
                                    />
                                </div>

                                {otpState.enabled && (
                                    otpState.verified ? (
                                        <button type="button" disabled
                                            className="inline-flex items-center gap-1.5 px-3 py-2 h-9.5 mb-0.5
                                                bg-emerald-50 text-emerald-700 border border-emerald-300
                                                rounded-lg text-sm font-semibold cursor-default select-none whitespace-nowrap"
                                        >
                                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                                            {t('ChangeEmail_Button_Verified')}
                                        </button>
                                    ) : (
                                        <button type="button"
                                            onClick={handleVerifyClick}
                                            disabled={!canVerify() || isChanging}
                                            title={canVerify() ? t('ChangeEmail_Button_Verify_Title_Active') : t('ChangeEmail_Button_Verify_Title_Inactive')}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 h-9.5 mb-0.5
                                                rounded-lg border text-sm font-semibold whitespace-nowrap select-none
                                                transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1
                                                enabled:bg-emerald-600 enabled:border-emerald-600 enabled:text-white
                                                enabled:hover:bg-emerald-700 enabled:focus:ring-emerald-400
                                                enabled:shadow-sm enabled:hover:shadow-md
                                                disabled:bg-gray-100 disabled:border-gray-200
                                                disabled:text-gray-400 disabled:cursor-not-allowed"
                                        >
                                            <Mail className="w-4 h-4 shrink-0" />
                                            {t('ChangeEmail_Button_Verify')}
                                        </button>
                                    )
                                )}
                            </div>

                            {otpState.enabled && otpState.verified && (
                                <p className="mt-1 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    {t('ChangeEmail_Badge_Verified')}
                                </p>
                            )}

                            {otpState.enabled && !otpState.verified && (
                                <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    {t('ChangeEmail_Hint_OtpRequired')}
                                </p>
                            )}
                        </div>
                    </div>
                </FormCard>
            </form>

            <ValidationSummary
                mode="popup"
                errors={validationErrors}
                fieldLabels={fieldLabels}
                show={showValidationSummary}
                onClose={() => setShowValidationSummary(false)}
            />

            {otpModal.show && (
                <OtpVerification
                    show={otpModal.show}
                    onClose={handleOtpClose}
                    onSuccess={handleOtpVerified}
                    config={{
                        otpLength: 4,
                        method: 'email',
                        resendTimeout: 60,
                        title: t('ChangeEmail_Otp_Title'),
                        description: t('ChangeEmail_Otp_Description', { length: 4, contact: otpModal.contact }),
                        mode: 'modal',
                        purpose: 'change_email',
                    }}
                    userData={{
                        UserId: userInfo?.UserId,
                        UserLoginId: userInfo?.UserLoginId,
                        UserEMailId: formData.email,
                    }}
                    contact={otpModal.contact}
                />
            )}
        </>
    );
};

export default ChangeEmail;