import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

const videos = [
  { id: 1, titleKey: "Videos_ITIPromotionalSong", categoryKey: "Videos_Promotion", thumb: "https://img.youtube.com/vi/Z1brQYurtic/maxresdefault.jpg", videoId: "Z1brQYurtic" },
  { id: 2, titleKey: "Videos_ITIAdmissionGuide", categoryKey: "Videos_Academics", thumb: "https://img.youtube.com/vi/rLXldaMFYJU/maxresdefault.jpg", videoId: "rLXldaMFYJU" },
  { id: 3, titleKey: "Videos_VocationalTrainingTips", categoryKey: "Videos_Training", thumb: "https://img.youtube.com/vi/U0EIIq9T6aE/maxresdefault.jpg", videoId: "U0EIIq9T6aE" },
  { id: 4, titleKey: "Videos_CareerOpportunities", categoryKey: "Videos_Career", thumb: "https://img.youtube.com/vi/DxzJIK_Jckw/maxresdefault.jpg", videoId: "DxzJIK_Jckw"},
  { id: 5, titleKey: "Videos_ITISuccessStories", categoryKey: "Videos_Alumni", thumb: "https://img.youtube.com/vi/xoI7zF3KE-U/maxresdefault.jpg", videoId: "xoI7zF3KE-U" },
  { id: 6, titleKey: "Videos_PromotionalVideoForWomen", categoryKey: "Videos_Inclusion", thumb: "https://img.youtube.com/vi/V-8Foz2U2iE/maxresdefault.jpg", videoId: "V-8Foz2U2iE"},
  { id: 7, titleKey: "Videos_HowToFillOnlineOptionForm", categoryKey: "Videos_Admission", thumb: "https://img.youtube.com/vi/U0EIIq9T6aE/maxresdefault.jpg", videoId: "U0EIIq9T6aE" },
];

const catStyles = {
  Promotion: { background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", color: "#fff", icon: "🎬" },
  Academics: { background: "linear-gradient(135deg, #3b82f6, #1e40af)", color: "#fff", icon: "📚" },
  Training: { background: "linear-gradient(135deg, #10b981, #065f46)", color: "#fff", icon: "⚙️" },
  Career: { background: "linear-gradient(135deg, #f59e0b, #b45309)", color: "#fff", icon: "💼" },
  Alumni: { background: "linear-gradient(135deg, #ec4899, #be185d)", color: "#fff", icon: "⭐" },
  Inclusion: { background: "linear-gradient(135deg, #14b8a6, #0f766e)", color: "#fff", icon: "🤝" },
  Admission: { background: "linear-gradient(135deg, #ef4444, #b91c1c)", color: "#fff", icon: "📝" },
};

export default function RelatedVideosSection() {
  const { t } = useTranslation();
  const [cur, setCur] = useState(2);
  const [hovered, setHovered] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const intervalRef = useRef(null);
  const n = videos.length;

  const resetInactivityTimer = () => setAutoScrollEnabled(false);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!hovered && autoScrollEnabled) {
      intervalRef.current = setInterval(() => {
        setCur((c) => (c + 1) % n);
      }, 5000);
    }
    return () => clearInterval(intervalRef.current);
  }, [hovered, n, autoScrollEnabled]);

  const handlePrev = () => { resetInactivityTimer(); setCur((c) => (c - 1 + n) % n); };
  const handleNext = () => { resetInactivityTimer(); setCur((c) => (c + 1) % n); };
  const handleVideoClick = (index) => { resetInactivityTimer(); if (index !== cur) setCur(index); };

  const getCategoryStyle = (categoryKey) => {
    const categoryMap = { "Videos_Promotion": "Promotion", "Videos_Academics": "Academics", "Videos_Training": "Training", "Videos_Career": "Career", "Videos_Alumni": "Alumni", "Videos_Inclusion": "Inclusion", "Videos_Admission": "Admission" };
    return catStyles[categoryMap[categoryKey]] || catStyles.Promotion;
  };

  const getVideoUrl = (videoId) => `https://www.youtube.com/embed/${videoId}?autoplay=0&controls=1&modestbranding=1&rel=0&showinfo=0&playsinline=1&enablejsapi=0`;

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", borderRadius: isMobile ? 16 : 24, overflow: "hidden", background: "#fff", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)", border: "1px solid rgba(0,0,0,0.05)", position: "relative" }}>
      {/* Header */}
      <div style={{ background: "#005f96", padding: isMobile ? "12px 16px" : "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: isMobile ? 32 : 48, height: isMobile ? 32 : 48, borderRadius: 10, background: "rgba(255,255,255,0.24)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles size={isMobile ? 16 : 22} color="white" />
          </div>
          <div style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, color: "#fff" }}>{t("Videos_Title")}</div>
        </div>
        <div style={{ padding: "3px 10px", borderRadius: 30, background: "rgba(255,0,0,0.15)", color: "#ff6b6b", fontSize: 10, fontWeight: 600 }}>YouTube</div>
      </div>

      <div style={{ background: "#f8fafc", padding: isMobile ? "12px" : "24px 20px" }}>
        {isMobile ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            {/* Player Container */}
            <div style={{ position: "relative", width: "90%", maxWidth: "320px", aspectRatio: "16/9", borderRadius: 12, overflow: "hidden", background: "#000", boxShadow: "0 8px 20px rgba(0,0,0,0.1)" }} onClick={resetInactivityTimer}>
              <iframe key={videos[cur].videoId} width="100%" height="100%" src={getVideoUrl(videos[cur].videoId)} title={t(videos[cur].titleKey)} frameBorder="0" allowFullScreen style={{ position: "absolute", top: 0, left: 0 }} />
            </div>
            
            {/* Centered Details - Icons Removed Here */}
            <div style={{ marginTop: 12, textAlign: "center", width: "100%" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, marginBottom: 8, ...getCategoryStyle(videos[cur].categoryKey), fontSize: 9, fontWeight: 700 }}>
                {getCategoryStyle(videos[cur].categoryKey).icon} {t(videos[cur].categoryKey)}
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 12, padding: "0 20px", lineHeight: 1.2 }}>{t(videos[cur].titleKey)}</h3>
            </div>

            {/* More Videos Section */}
            <div style={{ width: "100%", marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#475569" }}>More Videos</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={handlePrev} style={{ padding: "4px 10px", background: "#005f96", color: "#fff", border: "none", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>Prev</button>
                  <button onClick={handleNext} style={{ padding: "4px 10px", background: "#005f96", color: "#fff", border: "none", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>Next</button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6 }}>
                {videos.map((v, i) => (
                  <div key={v.id} onClick={() => handleVideoClick(i)} style={{ flex: "0 0 120px", cursor: "pointer", opacity: i === cur ? 1 : 0.6 }}>
                    <div style={{ position: "relative", aspectRatio: "16/9", borderRadius: 6, overflow: "hidden", border: i === cur ? "2px solid #005f96" : "1px solid #e2e8f0" }}>
                      <img src={v.thumb} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
                    </div>
                    <p style={{ fontSize: 9, marginTop: 4, color: i === cur ? "#005f96" : "#475569", fontWeight: i === cur ? 700 : 400, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.1 }}>{t(v.titleKey)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Desktop layout remains unchanged */
          <div style={{ position: "relative", height: 310, display: "flex", alignItems: "center", justifyContent: "center", perspective: 1500 }}>
             <div style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", zIndex: 100, pointerEvents: "none" }}>
              <button onClick={handlePrev} style={{ pointerEvents: "auto", width: 40, height: 40, borderRadius: "50%", background: "#fff", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#005f96", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
                <ChevronLeft size={20} />
              </button>
              <button onClick={handleNext} style={{ pointerEvents: "auto", width: 40, height: 40, borderRadius: "50%", background: "#fff", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#005f96", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
                <ChevronRight size={20} />
              </button>
            </div>
            {videos.map((v, i) => {
              const off = i - cur; if (Math.abs(off) > 2) return null;
              const isA = i === cur;
              const sc = isA ? 1 : Math.abs(off) === 1 ? 0.7 : 0.5;
              const tx = off * 320;
              const op = isA ? 1 : Math.abs(off) === 1 ? 0.5 : 0.25;
              return (
                <div key={v.id} onClick={() => !isA && handleVideoClick(i)} style={{ position: "absolute", width: 360, borderRadius: 18, overflow: "hidden", background: "#fff", border: isA ? "2px solid #005f96" : "1px solid #eee", zIndex: 10 - Math.abs(off), opacity: op, transform: `translateX(${tx}px) scale(${sc})`, transition: "all 0.5s ease" }}>
                  <div style={{ position: "relative", aspectRatio: "16/9", background: "#000" }}>
                    {isA ? <iframe width="100%" height="100%" src={getVideoUrl(v.videoId)} frameBorder="0" allowFullScreen /> : <img src={v.thumb} style={{ width: "100%" }} />}
                  </div>
                  <div style={{ padding: "12px 14px" }}>
                    <h3 style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", margin: 0 }}>{t(v.titleKey)}</h3>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}