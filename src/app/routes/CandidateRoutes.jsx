import { Routes, Route } from 'react-router-dom';
import RoleGuard from './RoleGuard';

import Dashboard from "../../pages/dashboard/Dashboard";
import VerifyingInstitute from '../../pages/candidate/VerifyingInstitute';
import PayApplicationFee from "../../pages/candidate/PayApplicationFee";
import ApplicationSummary from '../../pages/candidate/ApplicationSummary';
import ApplicationPrint from '../../pages/candidate/ApplicationPrint';
import ApplicationUnlock from '../../pages/candidate/ApplicationUnlock';
import ApplicationStatusSummary from '../../pages/candidate/ApplicationStatusSummary';
import OptionFormPrint from '../../pages/option-form/OptionFormPrint';
import OptionFormUnlock from '../../pages/option-form/OptionFormUnlock';

import PageNotFound from "../../pages/errors/PageNotFound";
import MenuApp from "../../pages/menu/MenuApp";

export default function CandidateRoutes() {
    return (
        <Routes>
            <Route element={<RoleGuard allowedTypes={["candidate"]} />}>
                <Route index element={<Dashboard />} />

                <Route path="/verifying-institute" element={<VerifyingInstitute />} />
                <Route path="/pay-application-fee" element={<PayApplicationFee />} />
                <Route path="/application-summary" element={<ApplicationSummary />} />
                <Route path="/application-print" element={<ApplicationPrint />} />
                <Route path="/unlock-profile" element={<ApplicationUnlock />} />
                <Route path="/application-status" element={<ApplicationStatusSummary />} />
                <Route path="/option-form-print" element={<OptionFormPrint />} />
                <Route path="/option-form-unlock" element={<OptionFormUnlock />} />

                <Route path="MenuApp" element={<MenuApp />} />
            </Route>

            <Route path="*" element={<PageNotFound />} />
        </Routes>
    );
}