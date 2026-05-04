import { useMemo, useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import RoleGuard from './RoleGuard';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from "../../hooks/EntityProvider";
import { useUI } from '../../hooks/UIProvider';
import useOptionForm from '../../api/hooks/option-form/useOptionForm';

import CandidateOptionFormLayout from '../layouts/CandidateOptionFormLayout';
import ShortlistOptions from '../../pages/option-form/ShortlistOptions';
import SetPreferences from '../../pages/option-form/SetPreferences';
import AlertBox from '../../components/base/AlertBox';

import PageNotFound from "../../pages/errors/PageNotFound";
import OptionFormSummary from '../../pages/option-form/OptionFormSummary';

const POPUP_STORAGE_KEY = 'candidateOptionForm_welcomePopupSeen';

export default function CandidateOptionFormRoutes() {
    const { userInfo } = useAuth();
    const { activeEntityId, entityInfo, activeApplicationId, activeApplicationIdDisplay } = useEntity();
    const { language } = useUI();
    const location = useLocation();
    const {
        steps,
        completedSteps,
        progress,
        isLoading: stepsLoading,
        error: stepsError,
        markStepComplete,
        goToStep,
        goToNextUrl,
    } = useOptionForm({
        applicationId: activeApplicationId,
        userLoginId: userInfo?.UserLoginId,
        userTypeId: userInfo?.UserTypeId,
        languageCode: language,
    });

    const [showPopup, setShowPopup] = useState(false);

    useEffect(() => {
        const alreadySeen = localStorage.getItem(POPUP_STORAGE_KEY);
        if (!alreadySeen) {
            setShowPopup(true);
        }
    }, []);

    const handleClosePopup = () => {
        localStorage.setItem(POPUP_STORAGE_KEY, 'true');
        setShowPopup(false);
    };

    const currentStep = useMemo(() => {
        if (!steps.length) return '';
        const matched = steps.find((s) =>
            location.pathname === s.path ||
            location.pathname.startsWith(s.path + '/')
        );
        return matched?.pageCode ?? '';
    }, [steps, location.pathname]);

    const sharedProps = {
        applicationId: activeApplicationId,
        applicationIdDisplay: activeApplicationIdDisplay,
        candidateName: entityInfo?.CandidateName ?? '',
        userLoginId: userInfo?.UserLoginId,
        userTypeId: userInfo?.UserTypeId,
        dashboardUrl: userInfo?.DashboardUrl,

        onSaved: (pageCode, nextUrl) => {
            markStepComplete(pageCode);
            goToNextUrl(nextUrl);
        },
    };

    return (
        <>
            <AlertBox
                show={showPopup}
                onClose={handleClosePopup}
                type="info"
                title="CONFIRMATION"
                subtitle="Important Notice"
                actionText="Get Started"
                closeOnBackdrop={false}
                showCloseButton={false}
                actionFullWidth
                size="lg"
            >
                <p className="text-sm font-semibold text-gray-700 mb-3">
                    Important notice while selecting options:-
                </p>
                <ol className="list-decimal list-outside pl-4 space-y-3 text-sm text-gray-600 leading-relaxed">
                    <li className="text-justify">
                        If <span className="font-semibold text-gray-800">IMC</span> is mentioned against the selected trade, the candidate will have to pay training fees as per the IMC rules of the concerned institute. Candidates should inquire at the concerned institute before selecting such an option.
                    </li>
                    <li className="text-justify">
                        If <span className="font-semibold text-gray-800">Dual Training System</span> is mentioned against the selected trade, the candidate will have to undergo 6 months of On Job Training in the industry as per the curriculum. Candidates should inquire at the concerned institute before selecting such an option.
                    </li>
                </ol>
            </AlertBox>

            <CandidateOptionFormLayout
                steps={steps}
                currentStep={currentStep}
                completedSteps={completedSteps}
                onStepClick={goToStep}
                candidateName={entityInfo?.CandidateName ?? ''}
                progress={progress}
                isLoading={stepsLoading}
                error={stepsError}
            >
                <Routes>
                    <Route element={<RoleGuard allowedTypes={['candidate']} />}>
                        <Route path="/shortlist-options" element={<ShortlistOptions {...sharedProps} pageCode="SHORTLISTOPTIONS" />} />
                        <Route path="/set-preferences" element={<SetPreferences {...sharedProps} pageCode="SETPREFERENCES" />} />
                        <Route path="/option-summary" element={<OptionFormSummary {...sharedProps} pageCode="OPTIONSUMMARY" />} />
                    </Route>

                    <Route path="*" element={<PageNotFound />} />
                </Routes>
            </CandidateOptionFormLayout>
        </>
    );
}
