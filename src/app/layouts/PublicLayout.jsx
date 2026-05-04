import { useEffect } from 'react';
import { Outlet } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/AuthProvider";
import PublicHeader from "./PublicHeader";
import Navigation from "../navigation/Navigation";
import PublicFooter from "./PublicFooter"
import TopHeader from "./TopHeader";
import Loader from "../../components/base/Loader";

export default function PublicLayout() {
    const { isLoggedIn, logout, loading } = useAuth();
    const navigate = useNavigate();

    if (loading) {
        return <Loader />;
    }

    useEffect(() => {
        if (isLoggedIn) {
            logout();
            navigate("/", { replace: true });
        }
    }, []);

    return (
        <>
            <TopHeader />
            <PublicHeader />
            <Navigation />
            <main id="skipContent" tabIndex={-1} className="outline-none">
                <Outlet />
            </main>
            <PublicFooter />
        </>
    );
}