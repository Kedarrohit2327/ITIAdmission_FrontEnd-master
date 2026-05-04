import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEntity } from '../../hooks/EntityProvider';
import useDashboard from "../../api/hooks/dashboard/useDashboard";
import EntityGuard from '../../components/base/EntityGuard';

export default function CandidateDashboard({ userInfo, activeEntityId }) {
    const [applicationList, setApplicationList] = useState([]);
    const [selectingId, setSelectingId] = useState(null);
    const { setActiveApplication } = useEntity();
    const navigate = useNavigate();
    const { getCandidateDashboard } = useDashboard();

    useEffect(() => {
        const fetchApplicationList = async () => {
            try {
                const result = await getCandidateDashboard(activeEntityId, userInfo.UserLoginId);
                if (result.Success)
                    setApplicationList(Array.isArray(result.Data) ? result.Data : []);
            } catch (error) {
                console.error("Failed to fetch dashboard:", error);
            }
        };

        if (activeEntityId && userInfo.UserLoginId) fetchApplicationList();

    }, [activeEntityId, userInfo.UserLoginId]);

    const handleApplicationSelect = useCallback((app, flag) => {
        if (selectingId) return;

        setSelectingId(app.ApplicationId);
        setActiveApplication(app.ApplicationId, app.ApplicationIdDisplay);

        navigate(`/candidate/${flag}`);

        setSelectingId(null);
    }, [selectingId, setActiveApplication, navigate]);

    const SectionHeader = ({ label }) => (
        <div className="flex items-center px-1">
            <h2 className="font-display text-sm md:text-base font-bold text-slate-600 tracking-tight whitespace-nowrap">
                {label}
            </h2>
            <div className="flex-1 h-px opacity-20" style={{ background: "linear-gradient(90deg,#3730a3,transparent)" }} />
        </div>
    );

    return (
        <div>
            <EntityGuard requiredEntityType="candidate">
                <div>
                    <SectionHeader label="Candidate Dashboard" />
                    <div className="overflow-x-auto mb-3 mt-2">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="px-3 py-2 text-[12px] md:text-[14px] text-center font-semibold text-slate-500 w-[8%] border border-gray-200 whitespace-nowrap">#</th>
                                    <th className="px-3 py-2 text-[12px] md:text-[14px] text-center font-semibold text-slate-500 w-[15%] border border-gray-200 whitespace-nowrap">Application ID</th>
                                    <th className="px-3 py-2 text-[12px] md:text-[14px] text-center font-semibold text-slate-500 w-[15%] border border-gray-200 whitespace-nowrap">Academic Year</th>
                                    <th className="px-3 py-2 text-[12px] md:text-[14px] text-center font-semibold text-slate-500 w-[45%] border border-gray-200 whitespace-nowrap">Current Status</th>
                                    <th className="px-3 py-2 text-[12px] md:text-[14px] text-center font-semibold text-slate-500 w-[17%] border border-gray-200 whitespace-nowrap">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {applicationList.length > 0 && (
                                    applicationList.map((app, idx) => (
                                        <tr key={app.ApplicationId || idx} className="hover:bg-gray-50">
                                            <td className="px-3 py-2 text-[14px] md:text-[16px] text-center font-medium text-slate-700 whitespace-nowrap border border-gray-200">{idx + 1}</td>
                                            <td className="px-3 py-2 text-[14px] md:text-[16px] text-center font-medium text-slate-700 whitespace-nowrap border border-gray-200">
                                                <button
                                                    onClick={() => handleApplicationSelect(app, 'application-print')}
                                                    disabled={selectingId === app.ApplicationId}
                                                    className="text-indigo-600 hover:text-indigo-800 hover:underline disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                                                >
                                                    {app.ApplicationIdDisplay}
                                                </button>
                                            </td>
                                            <td className="px-3 py-2 text-[14px] md:text-[16px] text-center text-slate-700 border border-gray-200 whitespace-nowrap">{app.AcademicYear}</td>
                                            <td className="px-3 py-2 text-[14px] md:text-[16px] text-slate-700 whitespace-nowrap border border-gray-200 whitespace-nowrap">{app.ApplicationFormStatus}</td>
                                            <td className="px-3 py-2 text-center border border-gray-200 whitespace-nowrap">
                                                {app.IsApplicationFeePaid && !app.IsEligibleToPayApplicationFee && (
                                                    <button
                                                        disabled={true}
                                                        className="px-2 py-1 mx-3 text-[14px] md:text-[16px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                                                    >
                                                        Application Fee Paid
                                                    </button>
                                                )}
                                                {!app.IsApplicationFeePaid && app.IsEligibleToPayApplicationFee && (
                                                    <button
                                                        onClick={() => handleApplicationSelect(app, 'verifying-institute')}
                                                        disabled={selectingId === app.ApplicationId}
                                                        className="px-2 py-1 mx-3 text-[14px] md:text-[16px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                                                    >
                                                        {selectingId === app.ApplicationId ? 'Proceeding...' : 'Pay Application Fee >'}
                                                    </button>
                                                )}
                                                {app.IsApplicationFeePaid && app.IsEligibleToPayApplicationFee && (
                                                    <button
                                                        onClick={() => handleApplicationSelect(app, 'verifying-institute')}
                                                        disabled={selectingId === app.ApplicationId}
                                                        className="px-2 py-1 mx-3 text-[14px] md:text-[16px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                                                    >
                                                        {selectingId === app.ApplicationId ? 'Proceeding...' : 'Pay Application Fee >'}
                                                    </button>
                                                )}
                                                {app.IsEligibleToUnlockProfile && (
                                                    <button
                                                        onClick={() => handleApplicationSelect(app, 'unlock-profile')}
                                                        disabled={selectingId === app.ApplicationId}
                                                        className="px-2 py-1 mx-3 text-[14px] md:text-[16px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                                                    >
                                                        {selectingId === app.ApplicationId ? 'Proceeding...' : 'Unlock Profile >'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}

                                {applicationList.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-3 py-2 text-[14px] md:text-[16px] text-slate-700 text-center border border-gray-200">
                                            No applications found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </EntityGuard>
        </div>
    );
}