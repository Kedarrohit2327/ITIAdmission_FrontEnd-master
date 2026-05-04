import { useState, useEffect } from 'react';
import { Phone, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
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
    mobileRequired: import.meta.env.VITE_MOBILE_VERIFICATION_REQUIRED === 'true',
};

const OTP_FIELD_KEY = 'mobileOtpVerification';

const THEME = {
    headerFrom: '#0369a1', headerMid: '#0284c7', headerTo: '#0ea5e9',
    footerBg: '#082f49', footerBorder: '#0284c7',
    saveBtnFrom: '#0369a1', saveBtnTo: '#0ea5e9', saveBtnColor: '#ffffff',
    accentStar: '#7dd3fc',
};

const ChangeMobile = ({ candidateId }) => {
    const { t } = useUI();
    const { userInfo } = useAuth();
    const { changeCandidateContact } = useChangeContact();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ mobile: '' });
    const [fieldLabels, setFieldLabels] = useState({
        [OTP_FIELD_KEY]: t('ChangeMobile_FieldLabel_OtpVerification'),
    });
    const [forceShowErrors, setForceShowErrors] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isChanging, setIsChanging] = useState(false);

    const [otpState, setOtpState] = useState({
        verified: false,
        enabled: OTP_CONFIG.mobileRequired,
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
                const mobileOtpBlocking = otpState.enabled && !otpState.verified;
                const injected = {
                    [OTP_FIELD_KEY]: mobileOtpBlocking
                        ? t('ChangeMobile_Validation_Otp_Required')
                        : null,
                };
                setValidationErrors((prev) => ({ ...prev, ...injected }));

                const hasRealErrors = Object.entries(validationErrors)
                    .filter(([k]) => k !== OTP_FIELD_KEY)
                    .some(([, e]) => e);

                if (hasRealErrors || mobileOtpBlocking) {
                    setShowValidationSummary(true);
                    setIsChanging(false);
                } else {
                    handleChangeMobile();
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [isChanging, forceShowErrors, validationErrors, otpState]);

    const handleFieldChange = (field) => (value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (field === 'mobile' && otpState.verified) {
            setOtpState((prev) => ({ ...prev, verified: false }));
        }
    };

    const handleValidationChange = (fieldName, error, fieldLabel) => {
        setValidationErrors((prev) => ({ ...prev, [fieldName]: error }));
        if (fieldLabel) setFieldLabels((prev) => ({ ...prev, [fieldName]: fieldLabel }));
    };

    const canVerify = () =>
        !!formData.mobile && !validationErrors.mobile && !otpState.verified;

    const handleVerifyClick = () => setOtpModal({ show: true, contact: formData.mobile });
    const handleOtpVerified = () => { setOtpState((prev) => ({ ...prev, verified: true })); setOtpModal({ show: false, contact: '' }); };
    const handleOtpClose = () => setOtpModal({ show: false, contact: '' });

    const handleConflictField = () => {
        setOtpState((prev) => ({ ...prev, verified: false }));
        setFormData({ mobile: '' });
        setValidationErrors((prev) => ({ ...prev, [OTP_FIELD_KEY]: null }));
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        setShowValidationSummary(false);
        setForceShowErrors(true);
        setIsChanging(true);
    };

    const handleChangeMobile = async () => {
        try {
            const result = await changeCandidateContact({
                candidateId,
                ContactType: 'mobile',
                MobileNo: formData.mobile,
                EMailId: '',
                UserLoginId: userInfo?.UserLoginId,
            });

            if (!result?.Success) {
                if (result?.ConflictField === 'mobile') handleConflictField();
                notify(result?.Message || t('ChangeMobile_Notify_Failed'), 'error');
                return;
            }

            notify(t('ChangeMobile_Notify_Success'), 'success');
            navigate(userInfo?.DashboardUrl, { replace: true });
        } catch (error) {
            console.error('Change mobile error:', error);
            notify(t('ChangeMobile_Notify_Error'), 'error');
        } finally {
            setIsChanging(false);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <FormCard
                    title={t('ChangeMobile_Page_Title')}
                    subtitle={t('ChangeMobile_Page_Subtitle')}
                    icon={Phone}
                    size="sm"
                    theme={THEME}
                    saveLabel={isChanging ? t('ChangeMobile_Page_Saving') : t('ChangeMobile_Page_SaveLabel')}
                    isSaving={isChanging}
                    saveDisabled={isChanging}
                    showHint={false}
                >
                    <div className="px-4 py-4 md:py-5 space-y-5">
                        <div>
                            <div className="flex items-end gap-2">
                                <div className="flex-1">
                                    <InputText
                                        label={t('ChangeMobile_Field_Mobile_Label')}
                                        name="mobile"
                                        type="tel"
                                        placeholder={t('ChangeMobile_Field_Mobile_Placeholder')}
                                        value={formData.mobile}
                                        onChange={handleFieldChange('mobile')}
                                        validators={[
                                            Validator.isRequired(t('ChangeMobile_Validation_Mobile_Required')),
                                            Validator.pattern(
                                                /^[6-9]\d{9}$/,
                                                t('ChangeMobile_Validation_Mobile_Invalid')
                                            ),
                                        ]}
                                        onValidationChange={handleValidationChange}
                                        forceShowError={forceShowErrors}
                                        disabled={isChanging || otpState.verified}
                                        required
                                        clearable={!otpState.verified}
                                        maxLength={10}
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
                                            {t('ChangeMobile_Button_Verified')}
                                        </button>
                                    ) : (
                                        <button type="button"
                                            onClick={handleVerifyClick}
                                            disabled={!canVerify() || isChanging}
                                            title={canVerify() ? t('ChangeMobile_Button_Verify_Title_Active') : t('ChangeMobile_Button_Verify_Title_Inactive')}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 h-9.5 mb-0.5
                                                rounded-lg border text-sm font-semibold whitespace-nowrap select-none
                                                transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1
                                                enabled:bg-sky-600 enabled:border-sky-600 enabled:text-white
                                                enabled:hover:bg-sky-700 enabled:focus:ring-sky-400
                                                enabled:shadow-sm enabled:hover:shadow-md
                                                disabled:bg-gray-100 disabled:border-gray-200
                                                disabled:text-gray-400 disabled:cursor-not-allowed"
                                        >
                                            <Phone className="w-4 h-4 shrink-0" />
                                            {t('ChangeMobile_Button_Verify')}
                                        </button>
                                    )
                                )}
                            </div>

                            {otpState.enabled && otpState.verified && (
                                <p className="mt-1 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    {t('ChangeMobile_Badge_Verified')}
                                </p>
                            )}

                            {otpState.enabled && !otpState.verified && (
                                <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    {t('ChangeMobile_Hint_OtpRequired')}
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
                        method: 'sms',
                        resendTimeout: 60,
                        title: t('ChangeMobile_Otp_Title'),
                        description: t('ChangeMobile_Otp_Description', { length: 4, contact: otpModal.contact }),
                        mode: 'modal',
                        purpose: 'change_mobile',
                    }}
                    userData={{
                        UserId: userInfo?.UserId,
                        UserLoginId: userInfo?.UserLoginId,
                        UserMobileNo: formData.mobile,
                    }}
                    contact={otpModal.contact}
                />
            )}
        </>
    );
};

export default ChangeMobile;