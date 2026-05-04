import { useEffect } from 'react';
import { Outlet } from "react-router-dom";
import ProtectedHeader from "./ProtectedHeader";
import Navigation from "../navigation/Navigation";
import ProtectedFooter from "./ProtectedFooter"
import {
    getDeviceId,
    getAccessToken,
    getTokenExpiresAt,
    scheduleSilentRefresh,
    invalidateSession,
} from "../../api/axios/tokenStore";
import TopHeader from './TopHeader';

export default function ProtectedLayout() {
    useEffect(() => {
        getDeviceId();

        // Validate existing token on load
        const existingToken = getAccessToken();
        if (existingToken) {
            // Schedule refresh if token exists
            const expiresAt = getTokenExpiresAt();
            if (expiresAt) {
                scheduleSilentRefresh(expiresAt);
            } else {
                // Token already expired
                invalidateSession("token_expired_on_load");
            }
        }
    }, []);

    return (
        <>
            <TopHeader />
            <ProtectedHeader />
            <Navigation />
            <main id="skipContent" tabIndex={-1} className="outline-none">
                <Outlet />
            </main>
            <ProtectedFooter />
        </>
    );
}
