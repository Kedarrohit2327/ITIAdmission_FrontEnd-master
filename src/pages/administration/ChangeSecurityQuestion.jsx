import { useState, useEffect } from 'react';
import { Shield, CheckCircle } from 'lucide-react';
import InputText from '../../components/base/InputText';
import InputSelectDynamic from '../../components/base/InputSelectDynamic';
import ValidationSummary from '../../components/base/ValidationSummary';
import Validator from '../../utils/validator';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthProvider';
import FormCard from '../../components/base/FormCard';
import useAccount from '../../api/hooks/account/useAccount';
import { notify } from '../../utils/notificationService';
import { useUI } from '../../hooks/UIProvider';

const CHANGE_SECURITY_QUESTION_THEME = {
    headerFrom: '#4f46e5', headerMid: '#7c3aed', headerTo: '#9333ea',
    footerBg: '#1e1b4b', footerBorder: '#7c3aed',
    saveBtnFrom: '#4f46e5', saveBtnTo: '#9333ea', saveBtnColor: '#ffffff',
    accentStar: '#a78bfa',
};

const ChangeSecurityQuestion = () => {
    const { t } = useUI();
    const { userInfo } = useAuth();
    const [formData, setFormData] = useState({
        securityQuestionId: '',
        securityQuestionAnswer: '',
    });
    const [fieldLabels, setFieldLabels] = useState({});
    const [forceShowErrors, setForceShowErrors] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isChanging, setIsChanging] = useState(false);
    const navigate = useNavigate();

    const { changeSecurityQuestion } = useAccount();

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
                    handleChangeSecurityQuestion();
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [isChanging, forceShowErrors, validationErrors]);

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

    const handleChangeSecurityQuestion = async () => {
        try {
            const result = await changeSecurityQuestion({
                UserId: userInfo?.UserId,
                UserLoginId: userInfo?.UserLoginId,
                SecurityQuestionId: formData.securityQuestionId,
                SecurityQuestionAnswer: formData.securityQuestionAnswer,
            });

            if (!result?.Data?.Success) {
                notify(result?.Data?.Message, 'error');
                return;
            }

            notify(t('ChangeSecurityQuestion_Notify_Success'), 'success');
            navigate(userInfo?.DashboardUrl, { replace: true });
        } catch (error) {
            console.error('Change security question error:', error);
            notify(t('ChangeSecurityQuestion_Notify_Error'), 'error');
        } finally {
            setIsChanging(false);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <FormCard
                    title={t('ChangeSecurityQuestion_Page_Title')}
                    subtitle={t('ChangeSecurityQuestion_Page_Subtitle')}
                    icon={Shield}
                    size="sm"
                    theme={CHANGE_SECURITY_QUESTION_THEME}
                    saveLabel={isChanging ? t('ChangeSecurityQuestion_Page_Saving') : t('ChangeSecurityQuestion_Page_SaveLabel')}
                    isSaving={isChanging}
                    saveDisabled={isChanging}
                    showHint={false}
                >
                    <div className="px-4 py-4 md:py-5 space-y-5">
                        <InputSelectDynamic
                            label={t('ChangeSecurityQuestion_Field_Question_Label')}
                            name="securityQuestionId"
                            placeholder={t('ChangeSecurityQuestion_Field_Question_Placeholder')}
                            value={formData.securityQuestionId}
                            onChange={handleFieldChange('securityQuestionId')}
                            validators={[
                                Validator.isRequired(t('ChangeSecurityQuestion_Validation_Question_Required')),
                            ]}
                            onValidationChange={handleValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={isChanging}
                            required
                            searchable
                            clearable
                            tableName="Master_SecurityQuestion"
                            valueField="SecurityQuestionId"
                            textField="SecurityQuestion"
                            orderBy="SecurityQuestion"
                            includeDefaultOption={false}
                            includeAllOption={false}
                            showRefreshButton={true}
                        />

                        <InputText
                            label={t('ChangeSecurityQuestion_Field_Answer_Label')}
                            name="securityQuestionAnswer"
                            type="text"
                            placeholder={t('ChangeSecurityQuestion_Field_Answer_Placeholder')}
                            value={formData.securityQuestionAnswer}
                            onChange={handleFieldChange('securityQuestionAnswer')}
                            validators={[
                                Validator.isRequired(t('ChangeSecurityQuestion_Validation_Answer_Required')),
                                Validator.minLength(2, t('ChangeSecurityQuestion_Validation_Answer_MinLength')),
                            ]}
                            onValidationChange={handleValidationChange}
                            forceShowError={forceShowErrors}
                            disabled={isChanging}
                            required
                            clearable
                        />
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

export default ChangeSecurityQuestion;