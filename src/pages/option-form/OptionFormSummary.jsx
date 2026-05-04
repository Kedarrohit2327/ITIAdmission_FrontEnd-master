import { useState, useEffect } from 'react';
import { ClipboardList, AlertCircle } from 'lucide-react';
import EntityGuard from '../../components/base/EntityGuard';
import FormCard from '../../components/base/FormCard';
import ConfirmBox from '../../components/base/ConfirmBox';
import AlertBox from '../../components/base/AlertBox';
import OptionFormSummaryForm from '../../components/option-form/OptionFormSummaryForm';
import useOptionFormSummary from '../../api/hooks/option-form/useOptionFormSummary';

const OptionFormSummary = ({
    applicationId,
    applicationIdDisplay,
    candidateName,
    userLoginId,
    userTypeId,
    dashboardUrl,
    pageCode,
    onSaved,
}) => {
    const {
        formData,
        canEdit,
        isLoading,
        pageError,
        isLocking,
        lockError,
        lockOptionForm,
    } = useOptionFormSummary({ applicationId, userLoginId, userTypeId, pageCode, dashboardUrl });

    const [error, setError] = useState('');
    const [showConfirm, setShowConfirm] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        if (pageError) setError(pageError);
    }, [pageError]);

    useEffect(() => {
        if (!showSuccess) return;
        const timer = setTimeout(() => {
            setShowSuccess(false);
            onSaved?.(pageCode, '/candidate/option-form-print');
        }, 5000);
        return () => clearTimeout(timer);
    }, [showSuccess]);

    const handleLockClick = () => {
        setError('');

        const { preferencedOptions, optionFormStatus } = formData;

        if (!optionFormStatus.isEligible) {
            setError(optionFormStatus.errMsg || 'You are not eligible to lock the option form.');
            return;
        }

        if (preferencedOptions.length === 0) {
            setError('Please add at least one preference before locking.');
            return;
        }

        setShowConfirm(true);
    };

    const handleConfirmLock = async () => {
        setShowConfirm(false);

        const result = await lockOptionForm();

        if (result.ok) {
            setShowSuccess(true);
            if (result.nextUrl) {
                setTimeout(() => onSaved?.(pageCode, result.nextUrl), 3500);
            }
        } else if (result.error) {
            setError(result.error);
        }
    };

    return (
        <EntityGuard requiredEntityType={['candidate']}>
            <FormCard
                title="Option Form Summary"
                subtitle="Review your preferenced options below. Once you are satisfied, accept the declaration and lock your option form."
                stepLabel={
                    formData.preferencedOptions.length > 0 ? (
                        <span style={{ fontSize: 18, fontWeight: 500 }}>
                            Total Preferences:{' '}
                            <strong style={{ fontSize: 20, fontWeight: 900 }}>
                                {formData.preferencedOptions.length}
                            </strong>
                        </span>
                    ) : undefined
                }
                icon={ClipboardList}
                isLoading={isLoading}
                loadingText="Loading option form summary..."
                onBack={() => window.history.back()}
                showFooter={false}
            >
                {isLoading && (
                    <div className="space-y-3 animate-pulse px-4 py-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-10 bg-gray-100 rounded-lg" />
                        ))}
                    </div>
                )}

                {!isLoading && error && (
                    <div className="mx-4 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            {error}
                        </p>
                    </div>
                )}

                {!isLoading && (
                    <OptionFormSummaryForm
                        formData={formData}
                        canEdit={canEdit}
                        isLoading={isLoading}
                        error={error}
                        isLocking={isLocking}
                        lockError={lockError}
                        onLock={handleLockClick}
                    />
                )}
            </FormCard>

            <ConfirmBox
                show={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={handleConfirmLock}
                onCancel={() => setShowConfirm(false)}
                title="Lock Option Form"
                message="Are you sure you want to lock your option form? Please ensure your preference order is correct before locking, as changes may not be possible after submission."
                type="question"
                confirmText="Yes, Lock"
                cancelText="No, Go Back"
                size="md"
                showIcon={true}
            />

            <AlertBox
                show={showSuccess}
                onClose={() => {
                    setShowSuccess(false);
                    onSaved?.(pageCode, '/candidate/option-form-print');
                }}
                title="Option Form Locked!"
                subtitle="Your options have been confirmed"
                type="success"
                size="sm"
                showHeader={true}
                showFooter={true}
                actionText="✓ Done"
                actionFullWidth={true}
                closeOnBackdrop={false}
                showCloseButton={false}
            >
                <div className="text-center py-2">
                    <span className="text-5xl mb-4 block">🔒</span>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        Your option form has been locked and confirmed.
                    </p>
                </div>
            </AlertBox>
        </EntityGuard>
    );
};

export default OptionFormSummary;