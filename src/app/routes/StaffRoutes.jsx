import { Routes, Route } from 'react-router-dom';
import RoleGuard from './RoleGuard';

import Dashboard from "../../pages/dashboard/Dashboard";
import VerifyApplication from '../../pages/application-verification/VerifyApplication';

import PageNotFound from "../../pages/errors/PageNotFound";

export default function StaffRoutes() {
    return (
        <Routes>
            <Route element={<RoleGuard allowedTypes={["staff"]} />}>
                <Route index element={<Dashboard />} />
                <Route path="/confirm-application" element={<VerifyApplication />} />
            </Route>

            <Route path="*" element={<PageNotFound />} />
        </Routes>
    );
}