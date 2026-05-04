import { motion } from "framer-motion";
import {
    CheckCircle, Clock, AlertCircle, Lock, ChevronRight,
    FileText,
    ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEntity } from "../../hooks/EntityProvider";
import useDashboard from "../../api/hooks/dashboard/useDashboard";
import { useEffect, useRef, useState } from "react";
import EntityGuard from "../base/EntityGuard";
import { useUI } from "../../hooks/UIProvider";

const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
});

const getStepStatus = (status, t) => {
    const map = {
        completed: {
            icon: CheckCircle,
            text: "text-emerald-600",
            cardBg: "bg-emerald-50 border-emerald-200",
            badgeBg: "bg-emerald-100 text-emerald-700",
            iconBg: "bg-emerald-100",
            label: t('Dashboard_StepStatus_Completed_Label'),
        },
        "in-progress": {
            icon: Clock,
            text: "text-amber-600",
            cardBg: "bg-amber-50 border-amber-200",
            badgeBg: "bg-amber-100 text-amber-700",
            iconBg: "bg-amber-100",
            label: t('Dashboard_StepStatus_InProgress_Label'),
        },
        pending: {
            icon: AlertCircle,
            text: "text-gray-400",
            cardBg: "bg-gray-50 border-gray-200",
            badgeBg: "bg-gray-100 text-gray-500",
            iconBg: "bg-gray-100",
            label: t('Dashboard_StepStatus_Pending_Label'),
        },
        locked: {
            icon: Lock,
            text: "text-gray-300",
            cardBg: "bg-gray-50 border-gray-100",
            badgeBg: "bg-gray-100 text-gray-400",
            iconBg: "bg-gray-100",
            label: t('Dashboard_StepStatus_Locked_Label'),
        },
    };
    return map[status] ?? map["pending"];
};

const StepCard = ({ step, index, onClick }) => {
    const { t } = useUI();
    const cfg = getStepStatus(step.status, t);
    const StepIcon = cfg.icon;
    const clickable = step.status === "completed" || step.status === "in-progress";

    return (
        <div className="flex gap-3">
            <motion.div
                {...fadeUp(0.35 + index * 0.07)}
                whileHover={clickable ? { x: 4, scale: 1.008 } : {}}
                onClick={() => clickable && onClick?.(step)}
                className={`flex-1 mx-2 my-2 rounded-xl border transition-all duration-200 group min-w-0
                    ${cfg.cardBg}
                    ${clickable ? "cursor-pointer hover:shadow-md active:scale-[0.99]" : "opacity-55 cursor-not-allowed"}
                `}
            >
                <div className="relative overflow-hidden rounded-xl p-2 md:p-2.5">
                    <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r-full transition-all duration-200
                        ${step.status === "completed" ? "bg-emerald-400 opacity-100" :
                            step.status === "in-progress" ? "bg-amber-400 opacity-100" : "opacity-0"}
                    `} />

                    <div className="flex items-center justify-between gap-2 pl-1">
                        {/* Icon + text */}
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.iconBg}`}>
                                <StepIcon className={`w-4 h-4 ${cfg.text}`} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs md:text-sm font-bold text-gray-700 leading-normal truncate py-0.5">
                                    {step.title}
                                </p>
                            </div>
                        </div>

                        {/* Badge + chevron */}
                        <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${cfg.badgeBg}`}>
                                {cfg.label}
                            </span>
                            {clickable && (
                                <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 transition-colors" />
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

const AUTO_COLLAPSE_SECS = 20;

// Only used for the collapsed header summary pills
const getSummaryPills = (steps) => {
    const completedCount = steps.filter((s) => s.status === "completed").length;
    const pendingCount = steps.filter((s) => s.status !== "completed").length;
    return { completedCount, pendingCount };
};

const CandidateDashboardProfile = ({ program, onStepClick }) => {
    const [applicationSteps, setApplicationSteps] = useState([]);
    const [isExpanded, setIsExpanded] = useState(true);
    const [countdown, setCountdown] = useState(AUTO_COLLAPSE_SECS);
    const { activeEntityId } = useEntity();
    const { getCandidateDashboard } = useDashboard();
    const { language, t } = useUI();
    const navigate = useNavigate();
    const collapseTimerRef = useRef(null);
    const countdownIntervalRef = useRef(null);

    const clearTimers = () => {
        if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };

    const startAutoCollapse = () => {
        clearTimers();
        setCountdown(AUTO_COLLAPSE_SECS);

        countdownIntervalRef.current = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(countdownIntervalRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        collapseTimerRef.current = setTimeout(() => {
            setIsExpanded(false);
        }, AUTO_COLLAPSE_SECS * 1000);
    };

    useEffect(() => {
        if (isExpanded) {
            startAutoCollapse();
        } else {
            clearTimers();
        }
        return () => clearTimers();
    }, [isExpanded]);

    useEffect(() => {
        const fetchApplicationSteps = async () => {
            try {
                const result = await getCandidateDashboard(activeEntityId, language);
                if (result.Success)
                    setApplicationSteps(Array.isArray(result.Data) ? result.Data : []);
            } catch (error) {
                console.error("Failed to fetch dashboard:", error);
            }
        };
        if (activeEntityId) fetchApplicationSteps();
    }, [activeEntityId, language]);

    const handleStepClick = (step) => {
        if (step.status === "pending" || step.status === "locked") return;
        if (step.status === "completed" || step.status === "in-progress") {
            if (onStepClick && program) onStepClick(program, step);
            else navigate(step.route);
        }
    };

    const handleContinue = () => {
        const nextStep =
            applicationSteps.find((s) => s.status === "in-progress" || s.status === "pending") ??
            applicationSteps[applicationSteps.length - 1];
        if (nextStep) {
            if (onStepClick && program) onStepClick(program, nextStep);
            else navigate(nextStep.route);
        }
    };

    const toggleExpanded = () => setIsExpanded((prev) => !prev);

    const { completedCount, pendingCount } = getSummaryPills(applicationSteps);

    return (
        <EntityGuard requiredEntityType="candidate">
            <div className="space-y-4">
                <motion.div
                    {...fadeUp(0.12)}
                    className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
                >
                    {/* Collapsible Header */}
                    <button
                        onClick={toggleExpanded}
                        className="w-full flex items-center justify-between px-4 py-3 bg-blue-100 hover:bg-blue-200 transition-colors duration-150 group"
                        aria-expanded={isExpanded}
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-[14px] md:text-[18px] font-semibold text-blue-800">
                                {t('Dashboard_ProfileSteps_Title')}
                            </span>
                            {/* Summary pills — only shown when collapsed, non-completed grouped as Pending */}
                            <div className="flex items-center gap-1.5">
                                {completedCount > 0 && (
                                    <span className="text-[11px] md:text-[14px] font-bold px-2 py-1 rounded-full bg-emerald-100 text-emerald-700">
                                        {completedCount} {t('Dashboard_ProfileSteps_Completed')}
                                    </span>
                                )}
                                {pendingCount > 0 && (
                                    <span className="text-[11px] md:text-[14px] font-bold px-4 py-1 rounded-full bg-red-100 text-red-700">
                                        {pendingCount} {t('Dashboard_ProfileSteps_Pending')}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Countdown ring */}
                            {isExpanded && countdown > 0 && (
                                <div className="relative w-6 h-6 shrink-0" title={`Auto-collapse in ${countdown}s`}>
                                    <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="9" fill="none" stroke="#bfdbfe" strokeWidth="2.5" />
                                        <circle
                                            cx="12" cy="12" r="9"
                                            fill="none"
                                            stroke="#3b82f6"
                                            strokeWidth="2.5"
                                            strokeDasharray={`${2 * Math.PI * 9}`}
                                            strokeDashoffset={`${2 * Math.PI * 9 * (1 - countdown / AUTO_COLLAPSE_SECS)}`}
                                            strokeLinecap="round"
                                            className="transition-all duration-1000 ease-linear"
                                        />
                                    </svg>
                                    <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-blue-600">
                                        {countdown}
                                    </span>
                                </div>
                            )}

                            <motion.div
                                animate={{ rotate: isExpanded ? 90 : 0 }}
                                transition={{ duration: 0.2, ease: "easeInOut" }}
                            >
                                <ChevronRight className="w-4 h-4 text-blue-400 group-hover:text-blue-600 transition-colors" />
                            </motion.div>
                        </div>
                    </button>

                    {/* Collapsible Steps Content */}
                    <motion.div
                        initial={false}
                        animate={isExpanded ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="px-2 py-2 grid grid-cols-1 md:grid-cols-3 border-t border-blue-100">
                            {applicationSteps.map((step, i) => (
                                <StepCard
                                    key={i}
                                    step={step}
                                    index={i}
                                    total={applicationSteps.length}
                                    onClick={handleStepClick}
                                />
                            ))}
                        </div>
                    </motion.div>

                    {/* Always-visible Footer */}
                    <div className="flex items-center justify-center px-4 py-2.5 border-t border-gray-100 bg-gray-50">
                        <motion.button
                            whileHover={{ scale: 1.03, boxShadow: "0 16px 36px rgba(13,11,43,0.22)" }}
                            whileTap={{ scale: 0.97 }}
                            onClick={handleContinue}
                            className="relative inline-flex items-center gap-3 px-5 md:px-7 py-2 md:py-3 rounded-xl overflow-hidden text-white text-xs md:text-sm font-black tracking-wide shadow-lg transition-all duration-300 group"
                            style={{ background: "linear-gradient(120deg, #1d4ed8 0%, #3730a3 50%, #4f46e5 100%)" }}
                        >
                            {/* Shimmer sweep */}
                            <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

                            <FileText className="w-4 h-4 relative z-10" />
                            <span className="relative z-10">{t('Dashboard_ViewProfile_Button')}</span>
                            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform duration-200" />
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </EntityGuard>
    );
};

export default CandidateDashboardProfile;