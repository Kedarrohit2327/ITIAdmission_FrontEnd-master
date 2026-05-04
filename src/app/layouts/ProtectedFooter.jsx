import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Link as LinkIcon, ArrowRight, Copyright, Eye } from "lucide-react";
import { WebsiteConfig } from "../../config/WebsiteConfig";
import { useUI } from "../../hooks/UIProvider";

const ProtectedFooter = () => {
    const { language, t } = useUI();
    const addressPhone = import.meta.env.VITE_ADDRESSPHONE;
    const addressEMail = import.meta.env.VITE_ADDRESSEMAIL;
    const helplinePhone = import.meta.env.VITE_HELPLINEPHONE;
    const helplineEMail = import.meta.env.VITE_HELPLINEEMAIL;

    return (
        <footer className="bg-gray-50 text-gray-600 shadow-inner relative">
            {/* Bottom Bar */}
            <div className="border-t border-gray-200 py-4 text-center text-xs md:text-sm
                flex flex-wrap items-center justify-center gap-2">
                <Copyright size={14} className="shrink-0 text-gray-400" />
                <span className="leading-snug">
                    {WebsiteConfig.copyright[language]}
                    <span className="ml-1">{t("Footer_AllRightsReserved")}</span>
                </span>
            </div>
        </footer>
    );
};

export default ProtectedFooter;