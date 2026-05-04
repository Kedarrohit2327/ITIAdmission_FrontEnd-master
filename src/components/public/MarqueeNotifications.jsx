import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Megaphone,
  PauseCircle,
  PlayCircle,
  DownloadCloud,
  Eye,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

const updates = [
  {
    id: "2025-04",
    titleKey: "Notifications_RevisedAdmission",
    isNew: true,
    pdfUrl:
      "",
  },
  {
    id: "2025-03",
    titleKey: "Notifications_Admission",
    isNew: false,
    pdfUrl:
      "",
  },
  {
    id: "2025-02",
    titleKey: "Notifications_Admission",
    isNew: false,
    pdfUrl:
      "",
  },
  {
    id: "2025-01",
    titleKey: "Notifications_Admission",
    isNew: false,
    pdfUrl:
      "",
  },
];

const handleFileDownload = async (url, titleKey, t) => {
  try {
    const title = t(titleKey);
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = title.replace(/[^a-z0-9]/gi, "_").toLowerCase() + ".pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("Download failed:", error);
  }
};

function PDFModal({ item, onClose }) {
  const { t } = useTranslation();

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-[95vw] max-w-[1400px] h-[92vh] bg-white rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#0070ad] to-[#005a8c] px-6 py-5 flex items-center justify-between shrink-0">
          <div>
            <div className="font-bold text-lg md:text-xl text-white leading-tight">
              {t(item.titleKey)}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleFileDownload(item.pdfUrl, item.titleKey, t)}
              className="flex items-center gap-2 bg-white text-[#0070ad] text-sm font-bold px-5 py-2.5 rounded-lg hover:bg-blue-50 transition-all"
            >
              <DownloadCloud size={16} />{" "}
              {t("Notifications_Button_Download_Modal")}
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-white/15 hover:bg-white/25 rounded-lg transition-colors"
            >
              <X size={20} color="white" />
            </button>
          </div>
        </div>
        <iframe
          src={`${item.pdfUrl}#view=FitH`}
          className="flex-1 w-full border-none"
          title={t(item.titleKey)}
        />
      </div>
    </div>
  );
}

function UpdateItem({ item, onView }) {
  const { t } = useTranslation();

  return (
    <div className="px-4 py-5 border-b border-gray-200/60 hover:bg-white hover:shadow-md transition-all group">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <div
            className={`w-2.5 h-2.5 rounded-full ${item.isNew ? "bg-red-500 animate-ping" : "bg-gray-300"}`}
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {item.isNew && (
              <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded shrink-0">
                {t("Notifications_New")}
              </span>
            )}
            <h3 className="text-gray-800 font-bold text-sm md:text-[15px] group-hover:text-[#0070ad] transition-colors leading-tight">
              {t(item.titleKey)}
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onView(item)}
            className="p-2.5 rounded-xl bg-[#eef4fb] text-[#0070ad] hover:bg-[#0070ad] hover:text-white transition-all shadow-sm"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={() => handleFileDownload(item.pdfUrl, item.titleKey, t)}
            className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-800 hover:text-white transition-all shadow-sm"
          >
            <DownloadCloud size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MarqueeNotifications() {
  const { t } = useTranslation();
  const [isPaused, setIsPaused] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const duplicatedUpdates = [...updates, ...updates, ...updates];

  return (
    <>
      {selectedItem && (
        <PDFModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden flex flex-col h-[500px]">
        <div className="bg-gradient-to-r from-[#0070ad] to-[#005a8c] px-6 py-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2.5 rounded-xl">
              <Megaphone className="w-5 h-5 text-white" />
            </div>
            <h2 className="font-bold text-white text-lg tracking-tight leading-none">
              {t("Notifications_Title")}
            </h2>
          </div>
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            {isPaused ? (
              <PlayCircle size={24} className="text-white" />
            ) : (
              <PauseCircle size={24} className="text-white" />
            )}
          </button>
        </div>

        <div
          className="relative overflow-hidden bg-gray-50/30 flex-grow"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-gray-50 to-transparent z-10 pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent z-10 pointer-events-none" />

          <motion.div
            className="flex flex-col"
            animate={{ y: isPaused ? undefined : ["0%", "-50%"] }}
            transition={{
              duration: 25,
              ease: "linear",
              repeat: Infinity,
              repeatType: "loop",
            }}
          >
            {duplicatedUpdates.map((item, i) => (
              <UpdateItem
                key={`${item.id}-${i}`}
                item={item}
                onView={setSelectedItem}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </>
  );
}