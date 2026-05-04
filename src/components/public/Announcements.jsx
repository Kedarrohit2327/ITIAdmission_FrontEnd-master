import { useEffect, useRef, useState } from "react";
import { Circle, Megaphone, PauseCircle, PlayCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function AnnouncementBar() {
  const { t, i18n } = useTranslation();
  const [ready, setReady] = useState(false);
  const marqueeRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const speed = 40; // Seconds for one full loop

  // Announcements with translation keys
  const announcements = [
    { textKey: "Announcement_OnlineApplication", isNew: true },
    { textKey: "Announcement_LastDate", isNew: true },
    { textKey: "Announcement_ReadBrochure", isNew: false },
    { textKey: "Announcement_Helpline", isNew: false },
  ];

  useEffect(() => {
    setReady(true);
  }, []);

  const pause = () => {
    setPaused(true);
  };

  const play = () => {
    setPaused(false);
  };

  return (
    <>
      {/* Injecting Keyframes directly */}
      <style>
        {`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .custom-marquee {
            animation: marquee ${speed}s linear infinite;
          }
        `}
      </style>

      <section
        className="relative z-0 flex items-center bg-slate-50 border-y border-slate-200 text-sm overflow-hidden"
        aria-label={t("Announcement_Label")}
      >
        {/* Left Icon Section */}
        <div className="flex items-center bg-sky-100 text-sky-800 h-10 shrink-0 px-4 relative z-20 border-r border-sky-200">
          <Megaphone className="w-4 h-4 md:w-5 md:h-5" />
          <span className="hidden md:flex pl-2 text-sm font-semibold tracking-tight uppercase">
            {t("Announcement_Label")}
          </span>
        </div>

        {/* Marquee Area */}
        <div className="relative z-10 flex-1 min-w-0 overflow-hidden bg-slate-50">
          <div 
            className="relative w-full flex items-center" 
            onMouseEnter={pause} 
            onMouseLeave={play}
          >
            <div
              ref={marqueeRef}
              className={`inline-flex gap-12 whitespace-nowrap py-2 text-slate-600 font-medium ${ready ? "custom-marquee" : ""}`}
              style={{ 
                animationPlayState: paused ? "paused" : "running" 
              }}
              aria-live="polite"
            >
              {/* Double the list for seamless looping */}
              {[...announcements, ...announcements].map((item, index) => (
                <span key={index} className="inline-flex items-center gap-2">
                  <Circle className="w-1.5 h-1.5 fill-sky-400 text-sky-400 shrink-0" />
                  <span className="leading-snug">{t(item.textKey)}</span>
                  {item.isNew && (
                    <span className="inline-block px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-amber-100 text-amber-700 border border-amber-200">
                      {t("Announcement_New")}
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="flex items-center bg-slate-50 text-slate-400 h-10 shrink-0 px-3 relative z-20 border-l border-slate-200">
          <button 
            onClick={paused ? play : pause} 
            className="hover:text-sky-600 transition-colors focus:outline-none"
            aria-label={paused ? t("Play") : t("Pause")}
          >
            {paused ? (
              <PlayCircle className="w-5 h-5 md:w-6 md:h-6" />
            ) : (
              <PauseCircle className="w-5 h-5 md:w-6 md:h-6" />
            )}
          </button>
        </div>
      </section>
    </>
  );
}