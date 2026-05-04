import { Routes, Route } from 'react-router-dom';
import RoleGuard from './RoleGuard';

import Dashboard from "../../pages/dashboard/Dashboard";
 

import PageNotFound from "../../pages/errors/PageNotFound";
import InstituteManagement from "../../pages/institute/InstituteManagement";
export default function InstituteRoutes() {
    return (
        <Routes>
            <Route element={<RoleGuard allowedTypes={["institute"]} />}>
                <Route index element={<Dashboard />} />
 

                
            </Route>
            <Route path="/institute-management" element={<InstituteManagement />} />
            <Route path="*" element={<PageNotFound />} />
        </Routes>
    );
}