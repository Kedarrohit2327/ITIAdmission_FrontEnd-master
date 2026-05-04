import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/AuthProvider";
import Loader from "../../components/base/Loader";

function ProtectedRoute({ allowedTypes }) {
    const { isLoggedIn, userInfo, loading } = useAuth();
    const location = useLocation();

    if (loading) return <Loader />;

    if (!isLoggedIn) {
        return <Navigate to="/" replace state={{ from: location.pathname }} />;
    }

    if (
        allowedTypes &&
        !allowedTypes.includes(userInfo?.UserTypeCode?.toLowerCase())
    ) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
