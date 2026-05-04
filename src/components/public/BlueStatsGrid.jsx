import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useInView,
  animate,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { Shield, Sparkles } from "lucide-react";

const Counter = ({ value }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });

  const numericValue = parseInt(value.replace(/,/g, ""), 10);
  const count = useMotionValue(0);

  const rounded = useSpring(count, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const displayValue = useTransform(rounded, (latest) =>
    Math.floor(latest).toLocaleString(),
  );

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, numericValue, {
        duration: 2.5,
        ease: [0.16, 1, 0.3, 1],
      });
      return controls.stop;
    }
  }, [isInView, count, numericValue]);

  return <motion.span ref={ref}>{displayValue}</motion.span>;
};

const DVETStatsGrid = () => {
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

  const stats = [
    {
      labelKey: "institutes",
      value: "2,232",
      icon: "🏛️",
      color: "#005f96",
      bg: "#eef2ff",
      descKey: "total_affiliated_institutes",
    },
    {
      labelKey: "trades",
      value: "1,614",
      icon: "📖",
      color: "#005f96",
      bg: "#eef2ff",
      descKey: "number_of_trades_offered",
    },
    {
      labelKey: "candidates",
      value: "211,427",
      icon: "👥",
      color: "#005f96",
      bg: "#eef2ff",
      descKey: "total_candidates_enrolled",
    },
  ];

  return (
    <div
      style={{
        width: "100%",
        background: "#fff",
        borderRadius: 20,
        overflow: "hidden",
        border: "1px solid #e5e7eb",
        fontFamily: "sans-serif",
        boxShadow: "0 20px 35px -10px rgba(0, 0, 0, 0.1)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header Section */}
      <div
        style={{
          background: "#005f96",
          padding: "20px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: "rgba(255,255,255,0.24)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: 24 }}>📊</span>
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#fff" }}>
              {t("Statistics of Admissions")}
            </div>
            {/* Subtitle removed from here */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{
          padding: isMobile ? "20px" : "34px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          background: "#fafbfc",
        }}
      >
        {stats.map((stat, i) => (
          <div
            key={i}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: isMobile ? "18px 16px" : "24px 20px",
              borderRadius: 16,
              background: hovered === i ? stat.bg : "#ffffff",
              border:
                hovered === i
                  ? `1.5px solid ${stat.color}40`
                  : "1px solid #e5e7eb",
              transition: "all 0.3s ease",
              transform: hovered === i ? "translateY(-2px)" : "translateY(0)",
              boxShadow:
                hovered === i
                  ? "0 10px 15px -5px rgba(0,95,150,0.1)"
                  : "0 2px 4px rgba(0,0,0,0.02)",
            }}
          >
            {/* Icon Box */}
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 12,
                background: hovered === i ? stat.color : "#f1f5f9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.3s ease",
              }}
            >
              <span
                style={{
                  fontSize: 22,
                  filter: hovered === i ? "brightness(0) invert(1)" : "none",
                }}
              >
                {stat.icon}
              </span>
            </div>

            {/* Content */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: isMobile ? 22 : 26,
                    fontWeight: 800,
                    color: "#1e293b",
                    letterSpacing: "-0.5px",
                  }}
                >
                  <Counter value={stat.value} />
                </span>
                <span
                  style={{ fontSize: 20, fontWeight: 700, color: "#cbd5e1" }}
                >
                  +
                </span>
              </div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: hovered === i ? stat.color : "#64748b",
                  marginTop: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span style={{ opacity: 0.7 }}>{t(stat.labelKey)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "20px 22px",
          background: "#f8fafc",
          borderTop: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Shield size={14} color="#94a3b8" />
          <span style={{ fontSize: 10, color: "#94a3b8" }}>
            {t("verified_government_data")}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={12} color="#fbbf24" />
          <span style={{ fontSize: 10, color: "#94a3b8" }}>
            {t("updated_regularly")}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DVETStatsGrid;