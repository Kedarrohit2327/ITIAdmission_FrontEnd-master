import React, { useState } from "react";
import { motion } from "framer-motion";
import { Megaphone, PauseCircle, PlayCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

function NoticeItem({ item, t }) {
  const getTranslatedRef = (refKey) => t(refKey);
  const getTranslatedTitle = (titleKey) => t(titleKey);

  return (
    <div className="p-4 relative flex flex-col gap-1 hover:bg-gray-50 cursor-pointer border-b border-gray-100">
      <div className="absolute left-4 top-7 w-2 h-2 bg-gray-300 rounded-full" />
      <div className="pl-6">
        <span className="inline-block bg-[#f1f5f9] text-[#64748b] text-[10px] font-bold px-2 py-0.5 rounded uppercase">
          {getTranslatedRef(item.refKey)}
        </span>
        <h3 className="text-[#1e293b] font-bold text-sm leading-snug mt-1">
          {getTranslatedTitle(item.titleKey)}
        </h3>
      </div>
    </div>
  );
}

export default function LatestNotifications() {
  const { t } = useTranslation();
  const [isNoticePaused, setIsNoticePaused] = useState(false);

  const notices = [
    {
      id: 1,
      refKey: "Notifications_New",
      titleKey: "Notifications_NewCourses_Title",
    },
    {
      id: 2,
      refKey: "Notifications_Admission",
      titleKey: "Notifications_Admission_Title",
    },
    {
      id: 3,
      refKey: "Notifications_Notice",
      titleKey: "Notifications_RevisedNotice_Title",
    },
    {
      id: 4,
      refKey: "Notifications_Notice",
      titleKey: "Notifications_SpecialRound_Title",
    },
    {
      id: 5,
      refKey: "Notifications_Notice",
      titleKey: "Notifications_Instructions_Title",
    },
  ];

  const duplicatedNotices = [...notices, ...notices, ...notices];

  return (
    <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-[500px]">
      {/* Header - Subtitle removed and padding adjusted for a cleaner look */}
      <div className="bg-[#005f96] p-4 flex items-center justify-between text-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <Megaphone size={20} className="transform -rotate-12" />
          </div>
          <h2 className="text-md font-bold leading-none">
            {t("Notifications_Latest_Title")}
          </h2>
        </div>

        <button
          onClick={() => setIsNoticePaused(!isNoticePaused)}
          className="hover:opacity-80 transition-opacity p-1"
          aria-label={isNoticePaused ? t("Play") : t("Pause")}
        >
          {isNoticePaused ? (
            <PlayCircle size={22} />
          ) : (
            <PauseCircle size={22} />
          )}
        </button>
      </div>

      <div
        className="relative overflow-hidden bg-gray-50/50 flex-grow"
        onMouseEnter={() => setIsNoticePaused(true)}
        onMouseLeave={() => setIsNoticePaused(false)}
      >
        {/* Gradients for smooth fade effect */}
        <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-gray-50 to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-gray-50 to-transparent z-10 pointer-events-none" />

        <motion.div
          className="flex flex-col"
          animate={{ y: isNoticePaused ? 0 : ["0%", "-50%"] }}
          transition={{
            duration: 30,
            ease: "linear",
            repeat: Infinity,
            repeatType: "loop",
          }}
        >
          {duplicatedNotices.map((item, i) => (
            <NoticeItem key={`${item.id}-${i}`} item={item} t={t} />
          ))}
        </motion.div>
      </div>
    </div>
  );
}