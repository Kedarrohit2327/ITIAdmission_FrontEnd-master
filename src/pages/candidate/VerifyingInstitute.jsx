import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { School } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FormCard from '../../components/base/FormCard';
import EntityGuard from '../../components/base/EntityGuard';
import ValidationSummary from '../../components/base/ValidationSummary';
import VerifyingInstituteForm from '../../components/candidate/VerifyingInstituteForm';
import useVerifyingInstitute, { mapApiToForm } from '../../api/hooks/candidate/useVerifyingInstitute';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';

const INITIAL_FORM = {
    districtId: '',
    talukaId: '',
    instituteId: '',
};

const VerifyingInstitute = () => {
    const { activeApplicationId } = useEntity();
    const { userInfo } = useAuth();
    const userLoginId = userInfo ? userInfo.UserLoginId : null;
    const { isLoading, canEdit, pageError, rawData, saveVerifyingInstitute } = useVerifyingInstitute({ applicationId: activeApplicationId, userLoginId });

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [fieldLabels, setFieldLabels] = useState({});
    const [validationErrors, setValidationErrors] = useState({});
    const [forceShowErrors, setForceShowErrors] = useState(false);
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const validationErrorsRef = useRef({});
    const fieldOrder = useMemo(() => Object.keys(INITIAL_FORM).filter(k => k !== 'isBankSkipped'), []);

    useEffect(() => {
        if (rawData) setFormData((prev) => mapApiToForm(rawData, prev));
    }, [rawData]);

    useEffect(() => {
        if (pageError) setError(pageError);
    }, [pageError]);

    const handleValidationChange = useCallback((fieldName, err, fieldLabel) => {
        setValidationErrors((prev) => ({ ...prev, [fieldName]: err }));
        validationErrorsRef.current = { ...validationErrorsRef.current, [fieldName]: err };
        if (fieldLabel) setFieldLabels((prev) => ({ ...prev, [fieldName]: fieldLabel }));
    }, []);

    const clearErrors = useCallback(
        (fields) => fields.forEach((f) => handleValidationChange(f, null)),
        [handleValidationChange],
    );

    const handleChange = useCallback((field) => (value) => {
        setError('');

        const cascades = {
            districtId: ['talukaId', 'instituteId'],
            talukaId: ['instituteId'],
        };

        if (cascades[field]) {
            const clears = Object.fromEntries(cascades[field].map((f) => [f, '']));
            setFormData((prev) => ({ ...prev, [field]: value, ...clears }));
            clearErrors(cascades[field]);
            return;
        }

        setFormData((prev) => ({ ...prev, [field]: value }));
    }, [clearErrors]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setShowValidationSummary(false);
        setForceShowErrors(true);
        setIsSubmitting(true);

        await new Promise((resolve) => setTimeout(resolve, 300));

        const hasErrors = Object.values(validationErrorsRef.current).some(Boolean);

        if (hasErrors) {
            setShowValidationSummary(true);
            setIsSubmitting(false);
            return;
        }

        const result = await saveVerifyingInstitute(formData);

        if (result.ok) {
            navigate('/candidate/pay-application-fee', { replace: true });
        } else if (result.error) {
            setError(result.error);
        }
    };

    return (
        <EntityGuard requiredEntityType="candidate">
            <form onSubmit={handleSubmit} className="m-1">
                <FormCard
                    title="Verifying Institute"
                    subtitle="Select the institute, where you want to confirm your application form"
                    icon={School}
                    isLoading={isLoading}
                    loadingText="Loading institute details..."
                    saveLabel="Save & Continue"
                    isSaving={isSubmitting}
                    saveDisabled={isSubmitting || isLoading || !canEdit}
                >
                    <VerifyingInstituteForm
                        formData={formData}
                        onChange={handleChange}
                        onValidationChange={handleValidationChange}
                        forceShowErrors={forceShowErrors}
                        isSubmitting={isSubmitting}
                        isLoading={isLoading}
                        canEdit={canEdit}
                        error={error}
                    />
                </FormCard>
            </form>

            <ValidationSummary
                mode="popup"
                errors={validationErrors}
                fieldLabels={fieldLabels}
                fieldOrder={fieldOrder}
                show={showValidationSummary}
                onClose={() => setShowValidationSummary(false)}
            />
        </EntityGuard>
    );
};

export default VerifyingInstitute;