import { motion } from "framer-motion";
import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/AuthProvider';
import useAccount from '../../api/hooks/account/useAccount';
import { useEntity } from '../../hooks/EntityProvider';
import Loader from '../../components/base/Loader';
import SessionInfo from '../../components/dashboard/SessionInfo';
import CandidateDashboard from '../../components/dashboard/CandidateDashboard';

const POPUP_STORAGE_KEY = 'candidateOptionForm_welcomePopupSeen';

export default function Dashboard() {
        const { userInfo, clearSession } = useAuth();
        const { getTransferToken } = useAccount();
        const { activeEntityId, loading: entityLoading, setActiveProgram } = useEntity();
        const [showSessionInfo, setShowSessionInfo] = useState(true);
        const [proceeding, setProceeding] = useState(false);
        const [proceedError, setProceedError] = useState('');

        localStorage.removeItem(POPUP_STORAGE_KEY);

        const proceedButtonText = '< Back to Main Application';

        useEffect(() => {
                const timer = setTimeout(() => setShowSessionInfo(false), 15000);
                return () => clearTimeout(timer);
        }, []);

        useEffect(() => {
                setActiveProgram(import.meta.env.VITE_PROGRAM_ID, import.meta.env.VITE_PROGRAM_NAME);
        }, []);


        const handleProceed = async () => {
                setProceeding(true);
                setProceedError('');

                const externalUrl = import.meta.env.VITE_ADMISSION_BASE_URL ?? null;

                if (externalUrl) {
                        const tokenResult = await getTransferToken();

                        if (!tokenResult?.Success || !tokenResult?.Data) {
                                setProceedError(t('Dashboard_Error_TransferFailed')); // was setSelectError
                                setProceeding(false);
                                return;
                        }

                        clearSession(false); // Clear session without calling logout API since we're transferring session to another app
                        window.location.href = `${externalUrl}/auto-login?sessionId=${userInfo.LoggedInSessionId}&token=${tokenResult.Data}`;
                        return;
                }

                setProceeding(false);
        };

        if (entityLoading) return <Loader />;

        return (
                <>
                        {proceedError && (
                                <div className="mb-3 rounded-md bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-600">
                                        {proceedError}
                                </div>
                        )}

                        <div className="min-h-screen relative overflow-x-hidden bg-slate-50">
                                <div className="relative z-10 w-full max-w-full mx-auto px-3 md:px-5 py-4">
                                        {showSessionInfo && <SessionInfo userInfo={userInfo} />}

                                        {(userInfo?.UserTypeCode?.toLowerCase() === "candidate") && (
                                                <CandidateDashboard userInfo={userInfo} activeEntityId={activeEntityId} />
                                        )}
                                </div>

                                <div>
                                        <div className="shrink-0 flex flex-row gap-2 md:gap-3 px-3 md:px-4">
                                                <motion.button
                                                        whileHover={{ scale: 1.03 }}
                                                        whileTap={{ scale: 0.97 }}
                                                        onClick={handleProceed}
                                                        disabled={proceeding}
                                                        className="relative inline-flex items-center gap-3 px-5 md:px-7 py-2 md:py-3 rounded-xl overflow-hidden text-xs md:text-sm font-black tracking-wide transition-all duration-300 group"
                                                        style={{
                                                                background: "#fef2f2",
                                                                color: "#b91c1c",
                                                                border: "1px solid #fecaca",
                                                        }}
                                                >
                                                        <span className="relative z-10">{proceeding ? 'Proceeding…' : proceedButtonText}</span>
                                                </motion.button>
                                        </div>
                                </div>
                        </div>
                </>
        );
}