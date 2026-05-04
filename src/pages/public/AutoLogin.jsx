import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useAccount from '../../api/hooks/account/useAccount';
import { useAuth } from "../../hooks/AuthProvider";

export default function AutoLogin() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [errorMsg, setErrorMsg] = useState('');
    const { autoLogin } = useAccount();
    const { login } = useAuth();
    const hasCalledRef = useRef(false);

    useEffect(() => {
        if (hasCalledRef.current) return;
        hasCalledRef.current = true;

        const handleAutoLogin = async () => {
            const token = searchParams.get('token');
            const loggedInSessionId = searchParams.get('sessionId');

            if (!token || !loggedInSessionId) {
                setErrorMsg('No sign-in token found. Please go back and try again.');
                setTimeout(() => navigate('/', { replace: true }), 2000);
                return;
            }

            try {
                const userData = await autoLogin({
                    Token: token,
                    LoggedInSessionId: loggedInSessionId
                });

                if (userData.Success) {
                    if (userData.Data.IsLoginAllowed) {
                        const newUser = {
                            UserId: userData.Data.UserId,
                            UserTypeId: userData.Data.UserTypeId,
                            UserTypeCode: userData.Data.UserTypeCode,
                            UserRoleIds: userData.Data.UserRoleIds,
                            UserLoginId: userData.Data.UserLoginId,
                            UserName: userData.Data.UserName,
                            DashboardUrl: userData.Data.DashboardUrl,
                            PhotoUrl: userData.Data.PhotoUrl,
                            CurrentLoginDateTime: userData.Data.CurrentLoginDateTime,
                            LastLoginDateTime: userData.Data.LastLoginDateTime,
                            LoggedInSessionId: userData.Data.LoggedInSessionId,
                            IpAddress: userData.Data.IpAddress,
                            AccessToken: userData.Data.AccessToken,
                            AccessTokenExpiresDateTime: userData.Data.AccessTokenExpiresDateTime
                        };

                        login(newUser);

                        setTimeout(() => {
                            navigate(userData.Data.DashboardUrl, { replace: true });
                        }, 0);
                    } else {
                        setErrorMsg(userData.Data.ErrorMessage || 'Sign-in failed. Please go back and try again.');
                        setTimeout(() => navigate('/', { replace: true }), 2000);
                    }
                } else {
                    setErrorMsg(userData.Message || 'Sign-in failed. Please go back and try again.');
                    setTimeout(() => navigate('/', { replace: true }), 2000);
                }
            } catch (error) {
                setErrorMsg(error.message || 'Sign-in failed. Please go back and try again.');
                setTimeout(() => navigate('/', { replace: true }), 2000);
            }
        };

        handleAutoLogin();
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4">
            {errorMsg ? (
                /* Error state */
                <div className="flex flex-col items-center gap-3 max-w-sm text-center">
                    <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                        <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <p className="text-sm text-slate-600">{errorMsg}</p>
                    <p className="text-xs text-slate-400">Redirecting to login…</p>
                </div>
            ) : (
                /* Loading state */
                <div className="flex flex-col items-center gap-3">
                    <div className="w-7 h-7 border-2 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
                    <p className="text-slate-400 text-xs tracking-widest uppercase">Signing you in…</p>
                </div>
            )}
        </div>
    );
}