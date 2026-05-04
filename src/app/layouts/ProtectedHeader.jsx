import { useState, useRef, useEffect } from "react";
import Logo4 from "../../assets/DVETLogo.png";
import { useUI } from "../../hooks/UIProvider";
import { WebsiteConfig } from "../../config/WebsiteConfig";
import { useAuth } from "../../hooks/AuthProvider";
import { useNavigate } from "react-router-dom";
import { UserRound, ShieldCheck, KeyRound, LogOut, Phone, ChevronDown } from "lucide-react";
import ConfirmBox from "../../components/base/ConfirmBox";

// Helpers
const getInitials = (name = "") =>
    name.trim().split(" ").filter(Boolean)
        .map((w) => w[0].toUpperCase()).slice(0, 2).join("");

const ProtectedHeader = () => {
    const { userInfo, logout } = useAuth();
    const navigate = useNavigate();
    const { language, t } = useUI();
    const [open, setOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const dropdownRef = useRef(null);
    const timerRef = useRef(null);

    // Two-phase open for CSS transition to fire
    const openMenu = () => {
        clearTimeout(timerRef.current);
        setOpen(true);
        requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    };
    const closeMenu = () => {
        setVisible(false);
        timerRef.current = setTimeout(() => setOpen(false), 250);
    };
    const toggle = () => (open ? closeMenu() : openMenu());

    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) closeMenu();
        };
        document.addEventListener("mousedown", handler);
        return () => {
            document.removeEventListener("mousedown", handler);
            clearTimeout(timerRef.current);
        };
    }, []);

    const user = {
        name: userInfo?.UserName ?? t("Header_DefaultUserName"),
        email: userInfo?.UserEMailId ?? "",
        role: userInfo?.UserTypeCode ?? t("Header_DefaultUserRole"),
        avatar: null,
        initials: getInitials(userInfo?.UserName ?? "U"),
    };

    const menuItems = [];

    const filtered = menuItems.filter((m) =>
        m.roles.includes("all") || m.roles.includes(user.role.toLowerCase())
    );

    return (
        <>
            <style>{`
                /* dropdown slide + scale */
                .ph-panel {
                    opacity: 0;
                    transform: translateY(-8px) scale(0.96);
                    transform-origin: top right;
                    transition: opacity .22s cubic-bezier(.16,1,.3,1),
                                transform .22s cubic-bezier(.16,1,.3,1);
                    pointer-events: none;
                }
                .ph-panel.ph-open {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                    pointer-events: auto;
                }
                /* left-bar spring on menu items */
                .ph-item { position: relative; overflow: hidden; }
                .ph-item-bar {
                    position: absolute; left: 0; top: 0; bottom: 0;
                    width: 3px; border-radius: 0 2px 2px 0;
                    transform: scaleY(0); transform-origin: center;
                    transition: transform .18s cubic-bezier(.34,1.56,.64,1);
                }
                .ph-item:hover .ph-item-bar { transform: scaleY(1); }
                /* avatar glow pulse when open */
                @keyframes ph-pulse {
                    0%,100% { box-shadow: 0 0 0 0   rgba(180,83,9,.50); }
                    50%     { box-shadow: 0 0 0 5px  rgba(180,83,9, 0); }
                }
                .ph-avatar-open { animation: ph-pulse 1.8s ease-in-out infinite; }
            `}</style>

            <header className="w-full bg-white border-b-2 border-amber-400 shadow-sm">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between py-1">
                        <div className="flex items-center gap-3 min-w-0">
                            {/* Logo1 + Logo2 */}
                            <div className="flex items-center gap-2 shrink-0">
                                <img
                                    src={Logo4}
                                    alt={t("Header_Logo_SatyaMevJayte")}
                                    className="h-10 sm:h-12 md:h-14 w-auto object-contain"
                                />
                            </div>

                            {/* Title */}
                            <div className="min-w-0">
                                <h1 className="text-gray-800 font-semibold text-[11px] md:text-base lg:text-lg leading-tight">
                                    {WebsiteConfig.header2[language]}
                                </h1>
                                <h2 className="text-gray-600 font-medium text-[10px] md:text-[16px] mt-1">
                                    {WebsiteConfig.header3[language]}
                                </h2>
                            </div>
                        </div>

                        {/* RIGHT — Profile trigger */}
                        <div className="relative shrink-0" ref={dropdownRef}>

                            {/* Trigger button */}
                            <button
                                onClick={toggle}
                                aria-expanded={open}
                                aria-haspopup="true"
                                className="group flex items-center gap-2 rounded-xl border border-gray-200 hover:border-amber-300 bg-gray-50 hover:bg-amber-50 px-1 py-1 shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1"
                            >
                                {/* Avatar square with initials */}
                                <div
                                    className={`relative shrink-0 select-none ${open ? "ph-avatar-open" : ""}`}
                                    style={{ width: 32, height: 32 }}
                                >
                                    <div className="w-full h-full rounded-lg overflow-hidden flex items-center justify-center font-black text-sm text-white bg-linear-to-br from-amber-500 to-orange-600 shadow-sm">
                                        {user.avatar
                                            ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                            : <span className="text-[13px] font-black leading-none">{user.initials}</span>
                                        }
                                    </div>
                                    {/* Online dot */}
                                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
                                </div>

                                {/* Name + role — md+ only */}
                                <div className="hidden md:flex flex-col text-left min-w-0">
                                    <span className="text-gray-800 text-xs font-bold truncate max-w-28 leading-none">
                                        {user.name}
                                    </span>
                                    <span className="text-amber-600 text-[10px] font-semibold mt-0.5 uppercase tracking-wider leading-none">
                                        {user.role}
                                    </span>
                                </div>

                                {/* Chevron */}
                                <span className="text-gray-400 group-hover:text-amber-500 transition-colors">
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? "rotate-180" : "rotate-0"}`} />
                                </span>
                            </button>

                            {/* Dropdown panel */}
                            {open && (
                                <div className={`ph-panel ${visible ? "ph-open" : ""} absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white z-50 overflow-hidden shadow-2xl ring-1 ring-black/8`}>

                                    {/* Top accent */}
                                    <div className="h-1 bg-linear-to-r from-[#0d0b2b] via-[#1a3a8f] to-amber-400" />

                                    {/* User banner */}
                                    <div className="bg-linear-to-br from-[#0d0b2b] to-[#1a3a8f] px-2 py-2 md:px-3 md:py-3 relative overflow-hidden">
                                        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full border-12 border-white/5 pointer-events-none" />
                                        <div className="flex items-center gap-3 relative z-10">
                                            <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-black text-lg text-white bg-linear-to-br from-amber-400 to-orange-500 shadow-lg ring-2 ring-amber-300/40 overflow-hidden select-none">
                                                {user.avatar
                                                    ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                                    : user.initials
                                                }
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-white font-bold text-sm truncate leading-tight">{user.name}</p>
                                                {user.email && (
                                                    <p className="text-white/50 text-xs truncate mt-0.5">{user.email}</p>
                                                )}
                                                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                                    {user.role}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Menu items */}
                                    <div className="py-1.5">
                                        {filtered.map((item, i) => (
                                            <button
                                                key={i}
                                                onClick={() => { item.onClick(); closeMenu(); }}
                                                className={`ph-item w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors duration-150 ${item.bg}`}
                                            >
                                                <span className={`ph-item-bar ${item.bar}`} />
                                                <span className={`shrink-0 ${item.accent}`}>{item.icon}</span>
                                                <span className="text-gray-700 text-sm font-medium">{item.label}</span>
                                            </button>
                                        ))}
                                    </div>

                                    {/* Divider */}
                                    <div className="h-px mx-4 bg-linear-to-r from-transparent via-gray-200 to-transparent" />

                                    {/* Logout */}
                                    <div className="py-1.5">
                                        <button
                                            onClick={() => { closeMenu(); setShowLogoutConfirm(true); }}
                                            className="ph-item w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-red-50 transition-colors duration-150"
                                        >
                                            <span className="ph-item-bar bg-red-500" />
                                            <span className="shrink-0 text-red-500"><LogOut className="w-4 h-4" /></span>
                                            <span className="text-red-600 text-sm font-semibold">{t("Header_Menu_Logout")}</span>
                                        </button>
                                    </div>

                                    {/* Bottom accent */}
                                    <div className="h-1 bg-linear-to-r from-amber-400 via-[#1a3a8f] to-[#0d0b2b]" />
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </header>

            <ConfirmBox
                show={showLogoutConfirm}
                onClose={() => setShowLogoutConfirm(false)}
                onCancel={() => setShowLogoutConfirm(false)}
                onConfirm={logout}
                type="warning"
                title={t("Header_Logout_Title")}
                message={t("Header_Logout_Message")}
                confirmText={t("Header_Logout_Confirm")}
                cancelText={t("Header_Logout_Cancel")}
                danger
            />
        </>
    );
};

export default ProtectedHeader;