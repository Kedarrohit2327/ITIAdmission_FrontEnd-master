import { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import EntityGuard from '../../components/base/EntityGuard';
import FormCard from '../../components/base/FormCard';
import ApplicationSummaryForm from '../../components/candidate/ApplicationSummaryForm';
import useApplicationSummary from '../../api/hooks/candidate/useApplicationSummary';
import config from '../../config/candidateApplicationSummaryConfig';
import { useUI } from '../../hooks/UIProvider';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';

const ApplicationSummary = () => {
    const { t } = useUI();
    const { activeEntityId, activeApplicationId } = useEntity();
    const { userInfo } = useAuth();
    const userLoginId = userInfo ? userInfo.UserLoginId : null;
    const { isLoading, pageError, profileSummary, documents, feePayments } = useApplicationSummary({ candidateId: activeEntityId, applicationId: activeApplicationId, userLoginId });
    const [error, setError] = useState('');

    useEffect(() => {
        if (pageError) setError(pageError);
    }, [pageError]);

    return (
        <EntityGuard requiredEntityType="candidate">
            <FormCard
                title={`${t('ApplicationSummary_Page_Title')} - ${profileSummary?.applicationIdDisplay ?? 'N/A'}`}
                subtitle={t('ApplicationSummary_Page_Subtitle')}
                icon={ClipboardList}
                isLoading={isLoading}
                loadingText={t('ApplicationSummary_Page_LoadingText')}
                showFooter={false}
                className="m-1"
            >
                <ApplicationSummaryForm
                    profileSummary={profileSummary}
                    documents={documents}
                    feePayments={feePayments}
                    config={config}
                    isLoading={isLoading}
                    error={error}
                />
            </FormCard>
        </EntityGuard>
    );
};

export default ApplicationSummary;