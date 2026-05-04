import { useState, useEffect } from 'react';
import { ClipboardList, AlertCircle } from 'lucide-react';
import EntityGuard from '../../components/base/EntityGuard';
import FormCard from '../../components/base/FormCard';
import ConfirmBox from '../../components/base/ConfirmBox';
import AlertBox from '../../components/base/AlertBox';
import OptionFormUnlockForm from '../../components/option-form/OptionFormUnlockForm';
import useOptionFormUnlock from '../../api/hooks/option-form/useOptionFormUnlock';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';
import { useNavigate } from 'react-router-dom';

const OptionFormUnlock = () => {
    const { activeEntityId, activeApplicationId } = useEntity();
    const { userInfo } = useAuth();
    const navigate = useNavigate();

    const {
        formData,
        isLoading,
        pageError,
        isUnlocking,
        unlockError,
        unlockOptionForm,
    } = useOptionFormUnlock({
        applicationId: activeApplicationId,
        userLoginId: userInfo ? userInfo.UserLoginId : null,
        userTypeId: userInfo ? userInfo.UserTypeId : null,
        pageCode: 'OPTIONFORMUNLOCK',
        dashboardUrl: userInfo?.DashboardUrl || '/',
    });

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
            navigate('/candidate/option-form/option-summary');
        }, 5000);
        return () => clearTimeout(timer);
    }, [showSuccess]);

    const handleUnlockClick = () => {
        setError('');

        const { optionFormStatus } = formData;

        if (optionFormStatus.formStatus !== "A") {
            setError(optionFormStatus.errMsg || 'You are not eligible to unlock the option form.');
            return;
        }

        setShowConfirm(true);
    };

    const handleConfirmUnlock = async () => {
        setShowConfirm(false);

        const result = await unlockOptionForm();

        if (result.ok) {
            setShowSuccess(true);
            if (result.nextUrl) {
                setTimeout(() => navigate(result.nextUrl), 3500);
            }
        } else if (result.error) {
            setError(result.error);
        }
    };

    return (
        <EntityGuard requiredEntityType={['candidate']}>
            <FormCard
                title="Unlock Option Form"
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
                    <OptionFormUnlockForm
                        formData={formData}
                        canEdit={formData.optionFormStatus.formStatus === "A"}
                        isLoading={isLoading}
                        error={error}
                        isUnlocking={isUnlocking}
                        unlockError={unlockError}
                        onUnlock={handleUnlockClick}
                    />
                )}
            </FormCard>

            <ConfirmBox
                show={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={handleConfirmUnlock}
                onCancel={() => setShowConfirm(false)}
                title="Unlock Option Form"
                message="Are you sure you want to unlock your option form?"
                type="question"
                confirmText="Yes, Unlock"
                cancelText="No, Go Back"
                size="md"
                showIcon={true}
            />

            <AlertBox
                show={showSuccess}
                onClose={() => {
                    setShowSuccess(false);
                    navigate('/candidate/option-form/option-summary');
                }}
                title="Option Form Unlocked!"
                subtitle="Your options have been unlocked successfully."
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
                    <span className="text-5xl mb-4 block">�</span>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        Your option form has been unlocked successfully.
                    </p>
                </div>
            </AlertBox>
        </EntityGuard>
    );
};

export default OptionFormUnlock;