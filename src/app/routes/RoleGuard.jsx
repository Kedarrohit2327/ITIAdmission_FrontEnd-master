import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/AuthProvider";

export default function RoleGuard({ allowedTypes }) {
    const { userInfo } = useAuth();

    if (
        allowedTypes &&
        !allowedTypes.includes(userInfo?.UserTypeCode?.toLowerCase())
    ) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}
