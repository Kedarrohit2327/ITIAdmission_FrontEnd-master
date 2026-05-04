import { useEffect } from "react";
import { useAuth } from "../../hooks/AuthProvider";
import Loader from "../../components/base/Loader";
import AppRoutes from "../routes/AppRoutes";
import NotificationRenderer from "../../components/base/NotificationRenderer";
import { useNotification } from "../../hooks/NotificationProvider";
import { setNotifier } from "../../utils/notificationService";

export default function AppContent() {
    const { loading, login, logout } = useAuth();
    const { notify } = useNotification();

    useEffect(() => {
        setNotifier(notify);
    }, [notify]);

    if (loading) {
        return <Loader />;
    }

    return (
        <>
            <NotificationRenderer />
            <AppRoutes />
        </>
    );
}
