import { useUI } from '../../hooks/UIProvider';

function MetaItem({ icon, label, value, highlight }) {
    return (
        <div className="flex items-center gap-3 rounded-xl px-3 py-3 border border-white/20 bg-white/10 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center text-sm shrink-0">
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-widest text-blue-200 leading-none mb-1">{label}</p>
                <p className={`text-xs font-bold leading-none truncate ${highlight ? "text-white font-mono" : "text-blue-100"}`}>{value}</p>
            </div>
        </div>
    );
}

function LoginItem({ label, time, active }) {
    return (
        <div className={`flex items-center gap-3 rounded-xl px-3 py-3 border backdrop-blur-sm ${active ? "bg-emerald-400/15 border-emerald-300/40" : "bg-white/10 border-white/20"}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? "bg-emerald-400/20 border border-emerald-300/40" : "bg-white/15 border border-white/20"}`}>
                {active
                    ? <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse block" />
                    : <span className="text-xs">🕐</span>
                }
            </div>
            <div className="min-w-0">
                <p className={`text-[9px] font-bold uppercase tracking-widest leading-none mb-1 ${active ? "text-emerald-300" : "text-blue-200"}`}>{label}</p>
                <p className={`text-xs font-semibold leading-none ${active ? "text-emerald-100" : "text-blue-100"}`}>{time}</p>
            </div>
        </div>
    );
}

const SessionInfo = ({ userInfo }) => {
    const { t } = useUI();
    const avatar = userInfo.UserName?.trim().split(" ").filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join("") || "?";

    return (
        <>
            <div className="rounded-xl shadow-xl shadow-indigo-900/25 mb-5 overflow-hidden">
                <div className="px-3 md:px-5 py-3 md:py-5 [background:var(--header-gradient-1)]">
                    <div className="flex flex-wrap items-center gap-4 mb-4">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-2xl md:text-3xl font-black text-white backdrop-blur-sm shadow-lg">
                                {avatar}
                            </div>
                            <span className="absolute -bottom-1 -right-1 w-3 h-3 md:w-4 md:h-4 bg-emerald-400 rounded-full border-2 border-white shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                        </div>

                        {/* Identity */}
                        <div className="flex-1 min-w-0">
                            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-blue-200 mb-0.5">{userInfo.UserLoginId}</p>
                            <h1 className="font-display text-base md:text-xl font-black text-white tracking-tight leading-tight mb-1">{userInfo.UserName}</h1>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                        <MetaItem icon="🪪" label={t('Dashboard_SessionInfo_UserType')} value={userInfo.UserTypeCode} highlight />
                        <MetaItem icon="🌐" label={t('Dashboard_SessionInfo_IPAddress')} value={userInfo.IpAddress} highlight />
                        <LoginItem label={t('Dashboard_SessionInfo_CurrentLogin')} time={userInfo.CurrentLoginDateTime} active={true} />
                        <LoginItem label={t('Dashboard_SessionInfo_PreviousLogin')} time={userInfo.LastLoginDateTime} active={false} />
                    </div>
                </div>
            </div>
        </>
    );
};

export default SessionInfo;