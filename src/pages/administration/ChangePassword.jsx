import { useState, useEffect } from 'react';
import { Lock, CheckCircle } from 'lucide-react';
import InputText from '../../components/base/InputText';
import ValidationSummary from '../../components/base/ValidationSummary';
import Validator from '../../utils/validator';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthProvider';
import FormCard from '../../components/base/FormCard';
import useAccount from '../../api/hooks/account/useAccount';
import { notify } from "../../utils/notificationService";
import { useUI } from '../../hooks/UIProvider';

const CHANGE_PASSWORD_THEME = {
    headerFrom: '#4f46e5', headerMid: '#7c3aed', headerTo: '#9333ea',
    footerBg: '#1e1b4b', footerBorder: '#7c3aed',
    saveBtnFrom: '#4f46e5', saveBtnTo: '#9333ea', saveBtnColor: '#ffffff',
    accentStar: '#a78bfa',
};

const SUCCESS_THEME = {
    headerFrom: '#16a34a', headerMid: '#059669', headerTo: '#10b981',
    footerBg: '#14532d', footerBorder: '#16a34a',
    saveBtnFrom: '#16a34a', saveBtnTo: '#10b981', saveBtnColor: '#ffffff',
    accentStar: '#4ade80',
};

const ChangePassword = () => {
    const { t } = useUI();
    const { userInfo } = useAuth();
    const [formData, setFormData] = useState({ newPassword: '', confirmPassword: '' });
    const [fieldLabels, setFieldLabels] = useState({});
    const [forceShowErrors, setForceShowErrors] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isChanging, setIsChanging] = useState(false);
    const [changeSuccess, setChangeSuccess] = useState(false);
    const navigate = useNavigate();

    const { changePassword } = useAccount();

    useEffect(() => {
        if (isChanging && forceShowErrors) {
            const timer = setTimeout(() => {
                const hasErrors = Object.values(validationErrors).some(
                    (e) => e !== null && e !== undefined && e !== ''
                );
                if (hasErrors) {
                    setShowValidationSummary(true);
                    setIsChanging(false);
                } else {
                    handleChangePassword();
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [isChanging, forceShowErrors, validationErrors]);

    useEffect(() => {
        if (changeSuccess) {
            const timer = setTimeout(() => navigate('/'), 5000);
            return () => clearTimeout(timer);
        }
    }, [changeSuccess, navigate]);

    const handleFieldChange = (field) => (value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleValidationChange = (fieldName, error, fieldLabel) => {
        setValidationErrors((prev) => ({ ...prev, [fieldName]: error }));
        if (fieldLabel) setFieldLabels((prev) => ({ ...prev, [fieldName]: fieldLabel }));
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        setShowValidationSummary(false);
        setForceShowErrors(true);
        setIsChanging(true);
    };

    const handleChangePassword = async () => {
        try {
            const result = await changePassword({
                UserId: userInfo?.UserId,
                NewPassword: formData.newPassword,
                UserLoginId: userInfo?.UserLoginId,
            });

            if (!result?.Data?.Success) {
                notify(result?.Data?.Message, 'error');
                return;
            }

            setChangeSuccess(true);
        } catch (error) {
            console.error('Change password error:', error);
            notify(t('ChangePassword_Notify_Error'), 'error');
        } finally {
            setIsChanging(false);
        }
    };

    const getPasswordStrength = (pwd) => {
        if (!pwd) return { strength: 0, label: '', color: '' };
        let strength = 0;
        if (pwd.length >= 8) strength++;
        if (pwd.length >= 12) strength++;
        if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
        if (/\d/.test(pwd)) strength++;
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)) strength++;
        if (strength <= 2) return { strength, label: t('Registration_NewRegistration_Password_Strength_Weak'), color: 'bg-red-500' };
        if (strength <= 3) return { strength, label: t('Registration_NewRegistration_Password_Strength_Fair'), color: 'bg-yellow-500' };
        if (strength <= 4) return { strength, label: t('Registration_NewRegistration_Password_Strength_Good'), color: 'bg-blue-500' };
        return { strength, label: t('Registration_NewRegistration_Password_Strength_Strong'), color: 'bg-green-500' };
    };

    const passwordStrength = getPasswordStrength(formData.newPassword);

    const REQUIREMENTS = [
        [formData.newPassword.length >= 8, t('ChangePassword_Requirements_MinLength')],
        [formData.newPassword.length === 15, t('ChangePassword_Requirements_MaxLength')],
        [/[A-Z]/.test(formData.newPassword), t('ChangePassword_Requirements_Uppercase')],
        [/[a-z]/.test(formData.newPassword), t('ChangePassword_Requirements_Lowercase')],
        [/\d/.test(formData.newPassword), t('ChangePassword_Requirements_Number')],
        [/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.newPassword), t('ChangePassword_Requirements_Special')],
    ];

    if (changeSuccess) {
        return (
            <FormCard
                title={t('ChangePassword_Success_Title')}
                subtitle={t('ChangePassword_Success_Subtitle')}
                icon={CheckCircle}
                size="sm"
                theme={SUCCESS_THEME}
                showHint={false}
                onBack={null}
            >
                <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full">
                        <CheckCircle className="w-12 h-12 text-green-600" />
                    </div>
                    <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                        {t('ChangePassword_Success_Description')}<br />
                        <span className="font-semibold text-gray-800">
                            {t('ChangePassword_Success_Instruction')}
                        </span>
                    </p>
                    <div className="inline-flex items-center gap-2 text-green-600 font-medium text-sm">
                        <CheckCircle className="w-4 h-4" />
                        {t('ChangePassword_Success_Redirecting')}
                    </div>
                </div>
            </FormCard>
        );
    }

    return (
        <>
            <form onSubmit={handleSubmit}>
                <FormCard
                    title={t('ChangePassword_Page_Title')}
                    subtitle={t('ChangePassword_Page_Subtitle')}
                    icon={Lock}
                    size="sm"
                    theme={CHANGE_PASSWORD_THEME}
                    saveLabel={isChanging ? t('ChangePassword_Page_Saving') : t('ChangePassword_Page_SaveLabel')}
                    isSaving={isChanging}
                    saveDisabled={isChanging}
                    showHint={false}
                >
                    <div className="px-4 py-4 md:py-5 space-y-5">
                        <InputText
                            label={t('ChangePassword_Field_NewPassword_Label')}
                            name="newPassword"
                            type="password"
                            placeholder={t('ChangePassword_Field_NewPassword_Placeholder')}
                            value={formData.newPassword}
                            onChange={handleFieldChange('newPassword')}
                            validators={[
                                Validator.isRequired(t('ChangePassword_Validation_NewPassword_Required')),
                                Validator.password({
                                    minLength: 8, maxLength: 15,
                                    requireUppercase: true, requireLowercase: true,
                                    requireNumber: true, requireSpecial: true,
                                }),
                            ]}
                            onValidationChange={handleValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={isChanging}
                            maxLength={15}
                            required
                            showPasswordToggle
                            clearable
                        />

                        {/* Password Strength Indicator */}
                        {formData.newPassword && (
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-medium text-gray-700">
                                        {t('ChangePassword_PasswordStrength_Label')}
                                    </span>
                                    <span className={`text-xs font-semibold ${passwordStrength.strength <= 2 ? 'text-red-600' :
                                            passwordStrength.strength <= 3 ? 'text-yellow-600' :
                                                passwordStrength.strength <= 4 ? 'text-blue-600' :
                                                    'text-green-600'
                                        }`}>
                                        {passwordStrength.label}
                                    </span>
                                </div>
                                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                        style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        <InputText
                            label={t('ChangePassword_Field_ConfirmPassword_Label')}
                            name="confirmPassword"
                            type="password"
                            placeholder={t('ChangePassword_Field_ConfirmPassword_Placeholder')}
                            value={formData.confirmPassword}
                            onChange={handleFieldChange('confirmPassword')}
                            validators={[
                                Validator.isRequired(t('ChangePassword_Validation_ConfirmPassword_Required')),
                                Validator.custom(
                                    (value) => value === formData.newPassword,
                                    t('ChangePassword_Validation_ConfirmPassword_Mismatch')
                                ),
                            ]}
                            onValidationChange={handleValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={isChanging}
                            maxLength={15}
                            required
                            showPasswordToggle
                            clearable
                        />

                        {/* Password Requirements */}
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <h3 className="text-xs font-semibold text-blue-900 mb-2">
                                {t('ChangePassword_Requirements_Title')}
                            </h3>
                            <ul className="space-y-1 text-xs text-blue-800">
                                {REQUIREMENTS.map(([met, label]) => (
                                    <li key={label} className="flex items-center gap-2">
                                        <span className={met ? 'text-green-600' : 'text-gray-400'}>{met ? '✓' : '○'}</span>
                                        {label}
                                    </li>
                                ))}
                            </ul>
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
        </>
    );
};

export default ChangePassword;