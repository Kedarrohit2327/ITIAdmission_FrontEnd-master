import React, { useState, useEffect } from "react";
import { Facebook, Youtube, Clock, MapPin, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

const DVETFooter = () => {
  const currentYear = new Date().getFullYear();
  const { t, i18n } = useTranslation();
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const formatDate = () => {
      const now = new Date();
      const day = String(now.getDate()).padStart(2, "0");
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const year = now.getFullYear();
      
      if (i18n.language === 'mr') {
        const marathiMonthsFull = [
          'जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
          'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'
        ];
        return `${day} ${marathiMonthsFull[now.getMonth()]} ${year}`;
      }
      return `${day}-${month}-${year}`;
    };
    setCurrentDate(formatDate());
  }, [i18n.language]);

  return (
    <footer className="w-full bg-[#002b5c] text-white pt-4 pb-2 px-4 overflow-hidden border-t-2 border-blue-500/30">
      <div className="max-w-7xl mx-auto">
        {/* Top Section: Title and Stats */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4 border-b border-white/10 pb-4">
          <div className="text-center md:text-left">
            <span className="text-blue-400 font-bold tracking-widest text-[10px] md:text-xs uppercase leading-none">
              {t("centralized_title")}
            </span>
            <h2 className="text-lg md:text-2xl font-bold mt-1 leading-tight">
              <span dangerouslySetInnerHTML={{ __html: t("dvet_title") }} />
            </h2>
          </div>

          {/* Ultra-Compact Stats */}
          <div className="flex items-center justify-center gap-1 bg-white/5 p-1.5 rounded-lg border border-white/10 w-full md:w-auto">
            <div className="text-center px-4 border-r border-white/10 flex-1 md:flex-none">
              <div className="text-lg md:text-2xl font-black text-blue-400 leading-none">455,531</div>
              <div className="text-[8px] md:text-[10px] mt-1 uppercase font-medium opacity-70 tracking-wider">{t("total_visitors")}</div>
            </div>
            <div className="text-center px-4 border-r border-white/10 flex-1 md:flex-none">
              <div className="text-lg md:text-2xl font-black text-blue-400 leading-none">50</div>
              <div className="text-[8px] md:text-[10px] mt-1 uppercase font-medium opacity-70 tracking-wider">{t("today")}</div>
            </div>
            <div className="text-center px-4 flex-1 md:flex-none">
              <div className="text-sm md:text-xl font-black text-blue-400 leading-none">{currentDate || "17-04-2026"}</div>
              <div className="text-[8px] md:text-[10px] mt-1 uppercase font-medium opacity-70 tracking-wider">{t("updated")}</div>
            </div>
          </div>
        </div>

        {/* Middle Section: Links */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 items-start pb-4">
          {/* Quick Links */}
          <div className="flex flex-col">
            <h3 className="text-blue-400 font-bold text-[10px] md:text-xs uppercase tracking-widest mb-2.5">{t("quick_links")}</h3>
            <ul className="space-y-1.5 text-xs md:text-sm opacity-90">
              <li className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><ChevronRight size={12} className="text-blue-500 shrink-0" /> {t("about_us")}</li>
              <li className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><ChevronRight size={12} className="text-blue-500 shrink-0" /> {t("admission")}</li>
              <li className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><ChevronRight size={12} className="text-blue-500 shrink-0" /> {t("iti_directory")}</li>
            </ul>
          </div>

          {/* Resources */}
          <div className="flex flex-col">
            <h3 className="text-blue-400 font-bold text-[10px] md:text-xs uppercase tracking-widest mb-2.5">{t("resources")}</h3>
            <ul className="space-y-1.5 text-xs md:text-sm opacity-90">
              <li className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><ChevronRight size={12} className="text-blue-500 shrink-0" /> {t("downloads")}</li>
              <li className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><ChevronRight size={12} className="text-blue-500 shrink-0" /> {t("notifications")}</li>
              <li className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><ChevronRight size={12} className="text-blue-500 shrink-0" /> {t("faqs")}</li>
            </ul>
          </div>

          {/* Get In Touch */}
          <div className="col-span-2 md:col-span-1 border-t md:border-t-0 border-white/10 pt-4 md:pt-0">
            <div className="flex flex-row md:flex-col items-center md:items-start justify-between md:justify-start gap-4">
              <div className="flex flex-col gap-2 text-xs md:text-sm opacity-90">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-blue-400" /> <span>{t("office_hours")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-blue-400" /> <span>{t("location")}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-blue-600 transition-all cursor-pointer"><Facebook size={16} /></div>
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-red-600 transition-all cursor-pointer"><Youtube size={16} /></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-3 flex flex-col md:flex-row justify-between items-center gap-2 text-[10px] md:text-xs opacity-60">
          <p className="font-medium">{t("copyright").replace("2026", currentYear)}</p>
          <div className="flex items-center gap-4">
            <span className="font-mono bg-black/20 px-2 py-0.5 rounded">Current Login IP : 49.36.101.107</span>
            <span className="uppercase tracking-widest font-bold text-blue-400/80">{t("secured_connection")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default DVETFooter;