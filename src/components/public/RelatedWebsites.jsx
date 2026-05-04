import React, { useState, useEffect } from "react";
import {
  ExternalLink,
  Globe,
  ArrowRight,
  Sparkles,
  Shield,
} from "lucide-react";
import { useTranslation } from "react-i18next";

const websitesData = [
  {
    nameKey: "Websites_DVET_Name",
    url: "https://www.dvet.gov.in/mr/",
    shortKey: "Websites_DVET_Short",
    color: "#005f96",
    bg: "#eef2ff",
  },
  {
    nameKey: "Websites_DGT_Name",
    url: "https://dgt.gov.in/hi",
    shortKey: "Websites_DGT_Short",
    color: "#005f96",
    bg: "#eef2ff",
  },
  {
    nameKey: "Websites_NCVT_Name",
    url: "https://www.ncvtmis.gov.in/Pages/Home.aspx",
    shortKey: "Websites_NCVT_Short",
    color: "#005f96",
    bg: "#eef2ff",
  },
  {
    nameKey: "Websites_ATP_Name",
    url: "http://www.apprenticeship.gov.in/pages/Apprenticeship/home.aspx",
    shortKey: "Websites_ATP_Short",
    color: "#005f96",
    bg: "#eef2ff",
  },
];

export default function RelatedWebsitesSection() {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const openLink = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      style={{
        width: "100%",
        background: "#fff",
        borderRadius: 20,
        overflow: "hidden",
        border: "1px solid #e5e7eb",
        fontFamily: "'Inter', system-ui, sans-serif",
        boxShadow: "0 20px 35px -10px rgba(0, 0, 0, 0.1)",
      }}
    >
      {/* Header Section */}
      <div
        style={{
          background: "#005f96",
          padding: isMobile ? "16px 18px" : "20px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <div
            style={{
              width: isMobile ? 36 : 42,
              height: isMobile ? 36 : 42,
              borderRadius: 10,
              background: "rgba(255,255,255,0.24)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "0.5px solid rgba(255,255,255,0.18)",
            }}
          >
            <Globe size={isMobile ? 18 : 20} color="white" />
          </div>
          <div>
            <div
              style={{
                fontSize: isMobile ? 16 : 18,
                fontWeight: 600,
                color: "#fff",
              }}
            >
              {t("Websites_Title")}
            </div>
          </div>
        </div>

        {!isMobile && (
          <div
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.7)",
              background: "rgba(255,255,255,0.15)",
              border: "0.5px solid rgba(255,255,255,0.2)",
              padding: "5px 12px",
              borderRadius: 20,
            }}
          >
            {websitesData.length} {t("Websites_Sites")}
          </div>
        )}
      </div>

      <div
        style={{
          height: 3,
          background: "#1a6a9a",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: "100%",
            background: "linear-gradient(90deg, #5bbdff, #0088c7, #5bbdff)",
            backgroundSize: "200%",
            animation: "shimmer 2s ease infinite",
          }}
        />
      </div>

      {/* Main Content */}
      <div
        style={{
          padding: isMobile ? "15px" : "20px 22px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          background: "#fafbfc",
        }}
      >
        {websitesData.map((site, i) => (
          <div
            key={i}
            onClick={() => openLink(site.url)}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? 12 : 16,
              padding: isMobile ? "14px" : "18px 20px",
              borderRadius: 16,
              background: hovered === i ? site.bg : "#ffffff",
              border:
                hovered === i
                  ? `2px solid ${site.color}30`
                  : "1px solid #e5e7eb",
              transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: "pointer",
              transform: hovered === i ? "translateX(6px)" : "translateX(0)",
              boxShadow:
                hovered === i
                  ? "0 8px 20px -8px rgba(0,95,150,0.3)"
                  : "0 2px 5px rgba(0,0,0,0.02)",
            }}
          >
            <div
              style={{
                width: isMobile ? 44 : 52,
                height: isMobile ? 44 : 52,
                borderRadius: 12,
                flexShrink: 0,
                background:
                  hovered === i
                    ? `linear-gradient(135deg, ${site.color}, #003d66)`
                    : "#f1f5f9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.35s ease",
              }}
            >
              <span
                style={{
                  fontSize: isMobile ? 12 : 14,
                  fontWeight: 800,
                  color: hovered === i ? "#fff" : site.color,
                  letterSpacing: "0.5px",
                }}
              >
                {t(site.shortKey)}
              </span>
            </div>

            <div style={{ flex: 1, overflow: "hidden" }}>
              <div
                style={{
                  fontSize: isMobile ? 14 : 15,
                  fontWeight: 700,
                  color: hovered === i ? site.color : "#1e293b",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t(site.nameKey)}
              </div>
            </div>

            {/* Visit Button with Translation */}
            <div
              style={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                width: isMobile ? 40 : "auto",
                height: isMobile ? 40 : "auto",
                padding: isMobile ? 0 : "8px 18px",
                borderRadius: isMobile ? "50%" : 30,
                fontSize: 12,
                fontWeight: 700,
                background: hovered === i ? site.color : "#f1f5f9",
                color: hovered === i ? "#fff" : "#64748b",
                transition: "all 0.35s ease",
                cursor: "pointer",
              }}
            >
              {/* Show "Visit" text on desktop only */}
              {!isMobile && (
                <span>{t("Websites_Visit")}</span>
              )}
              {/* Show icon on hover */}
              {hovered === i ? (
                <ArrowRight
                  size={isMobile ? 16 : 14}
                  style={{ animation: "slideRight 0.5s ease infinite" }}
                />
              ) : (
                <ExternalLink size={isMobile ? 16 : 12} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "12px 22px",
          background: "#f8fafc",
          borderTop: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: isMobile ? "center" : "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Shield size={14} color="#94a3b8" />
          <span style={{ fontSize: 10, color: "#94a3b8" }}>
            {t("Websites_Footer_Verified")}
          </span>
        </div>
        {!isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={12} color="#fbbf24" />
            <span style={{ fontSize: 10, color: "#94a3b8" }}>
              {t("Websites_Footer_Secure")}
            </span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes slideRight {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}