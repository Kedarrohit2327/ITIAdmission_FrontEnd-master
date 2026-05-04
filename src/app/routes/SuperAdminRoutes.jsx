import { Routes, Route } from "react-router-dom";
import RoleGuard from "./RoleGuard";
import Dashboard from "../../pages/dashboard/Dashboard";
import PageNotFound from "../../pages/errors/PageNotFound";
import VerifyApplication from '../../pages/application-verification/VerifyApplication';

export default function SuperAdminRoutes() {
    return (
        <Routes>
            <Route element={<RoleGuard allowedTypes={["superadmin"]} />}>
                <Route index element={<Dashboard />} />
                <Route path="/confirm-application" element={<VerifyApplication />} />

                <Route path="*" element={<PageNotFound />} />
            </Route>
        </Routes>
    );
}
