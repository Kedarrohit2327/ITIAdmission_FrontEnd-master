import React, { useState } from "react";
import { Download, DownloadCloud, X, Eye } from "lucide-react";
import { useTranslation } from "react-i18next";

const downloadsData = [
  {
    id: 1,
    titleKey: "Download_IntroductionToTrades",
    pdfUrl:
      " ",
  },
  {
    id: 2,
    titleKey: "Download_ITIBrochure",
    pdfUrl:
      "",
  },
  {
    id: 3,
    titleKey: "Download_RequiredDocuments",
    pdfUrl:
      "",
  },
  {
    id: 4,
    titleKey: "Download_TradeWiseEligibility",
    pdfUrl:
      "",
  },
  {
    id: 5,
    titleKey: "Download_TradeWiseCutoff",
    pdfUrl:
      "",
  },
  {
    id: 6,
    titleKey: "Download_GovtResolutions",
    pdfUrl:
      " ",
  },
];

function PDFModal({ item, onClose }) {
  const { t } = useTranslation();

  const handleDownload = async (url, titleKey) => {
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

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-7xl h-[92vh] bg-white rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#005f96] px-6 py-5 flex items-center justify-between shrink-0">
          <div>
            <div className="font-bold text-xl text-white leading-tight">
              {t(item.titleKey)}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleDownload(item.pdfUrl, item.titleKey)}
              className="flex items-center gap-2 bg-white text-[#005f96] text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-blue-50 transition-all shadow-lg"
            >
              <DownloadCloud size={18} /> {t("Download_Button_Download")}
            </button>
            <button
              onClick={onClose}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
            >
              <X size={24} color="white" />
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

function DownloadItem({ item, onView }) {
  const { t } = useTranslation();

  const handleDownload = async (url, titleKey) => {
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

  return (
    <div className="px-6 py-4 border-b border-gray-50 hover:bg-blue-50/20 transition-all group">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-blue-300 group-hover:bg-blue-500 transition-colors" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-slate-700 font-semibold text-sm md:text-[15px] group-hover:text-[#005f96] transition-colors leading-tight">
            {t(item.titleKey)}
          </h3>
        </div>

        <div className="flex items-center gap-2 ml-4">
          <button
            onClick={() => onView(item)}
            className="p-2 rounded-xl bg-white text-[#005f96] border border-gray-100 hover:border-[#005f96] hover:bg-blue-50 transition-all active:scale-95"
          >
            <Eye size={17} />
          </button>
          <button
            onClick={() => handleDownload(item.pdfUrl, item.titleKey)}
            className="p-2 rounded-xl bg-gray-50 text-gray-400 border border-gray-100 hover:bg-gray-800 hover:text-white transition-all active:scale-95"
          >
            <DownloadCloud size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DownloadsList() {
  const { t } = useTranslation();
  const [selectedItem, setSelectedItem] = useState(null);

  return (
    <>
      {selectedItem && (
        <PDFModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}

      <div className="bg-white rounded-[20px] border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
        <div className="bg-[#005f96] px-6 py-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg border border-white/20">
              <Download className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg tracking-tight leading-none">
                {t("Download_Title")}
              </h2>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-white text-[#005f96] px-2.5 py-1 rounded-md">
            {downloadsData.length} {t("Download_FilesCount")}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="divide-y divide-gray-50">
            {downloadsData.map((item) => (
              <DownloadItem
                key={item.id}
                item={item}
                onView={setSelectedItem}
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </>
  );
}