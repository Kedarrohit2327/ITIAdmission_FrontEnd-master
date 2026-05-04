import { useState, useEffect, useRef, useCallback } from "react";
import { useUI } from "../../hooks/UIProvider";
import { Volume2, VolumeX, Pause, Play } from "lucide-react";
import { WebsiteConfig } from "../../config/WebsiteConfig";
import { color } from "framer-motion";

const getMainContentText = () => {
    const main = document.getElementById("skipContent");
    if (!main) return "";
    const clone = main.cloneNode(true);
    clone.querySelectorAll("script, style, [aria-hidden='true'], [hidden], [data-noread]").forEach(el => el.remove());
    return clone.innerText || clone.textContent || "";
};

const TopHeader = () => {
    const { setTheme, Themes, fontSize, setFontSize, language, setLanguage, Languages, t } = useUI();
    const [readerState, setReaderState] = useState("idle"); // "idle" | "playing" | "paused"
    const utteranceRef = useRef(null);

    useEffect(() => {
        return () => { window.speechSynthesis?.cancel(); };
    }, []);

    const handleVolumeClick = useCallback(() => {
        const synth = window.speechSynthesis;
        if (!synth) return;

        if (readerState === "idle") {
            synth.cancel();
            const text = getMainContentText();
            if (!text.trim()) return;

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = language === "en" ? "en-IN" : "mr-IN";
            utterance.rate = 1;
            utterance.onstart = () => setReaderState("playing");
            utterance.onpause = () => setReaderState("paused");
            utterance.onresume = () => setReaderState("playing");
            utterance.onend = () => setReaderState("idle");
            utterance.onerror = () => setReaderState("idle");

            utteranceRef.current = utterance;
            synth.speak(utterance);

        } else if (readerState === "playing") {
            synth.pause();
            setReaderState("paused");

        } else if (readerState === "paused") {
            synth.resume();
            setReaderState("playing");
        }
    }, [readerState, language]);

    const handleStop = useCallback(() => {
        window.speechSynthesis?.cancel();
        setReaderState("idle");
    }, []);

    const VolumeIcon = readerState === "playing" ? Pause : readerState === "paused" ? Play : Volume2;
    const volumeTitle = readerState === "idle"
        ? (t("Header_StartScreenReader") || "Start Screen Reader")
        : readerState === "playing"
            ? (t("Header_PauseScreenReader") || "Pause Screen Reader")
            : (t("Header_ResumeScreenReader") || "Resume Screen Reader");

    return (
        <>
            <div className="hidden md:flex bg-(--bg-color-top-header) border-b border-(--border-color-top-header) text-sm">
                <div className="w-full mx-auto pl-1 pr-3">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <ul className="flex justify-center md:justify-start divide-x divide-(--border-color-top-header) font-medium text-(--font-color-top-header)">
                            <li className="px-3 py-1 leading-6 text-right">
                                {WebsiteConfig.header1[language]}
                            </li>
                        </ul>
                        <div className="flex flex-wrap justify-center md:justify-end divide-x divide-(--border-color-top-header) text-(--font-color-top-header)">
                            <a href="#skipContent" className="px-2 py-1 leading-6 font-medium hover:text-base hover:font-bold">
                                {t("Header_SkipToMainContent")}
                            </a>
                            {/* Screen Reader Button */}
                            <div className="flex items-center">
                                <button
                                    onClick={handleVolumeClick}
                                    title={volumeTitle}
                                    aria-label={volumeTitle}
                                    aria-pressed={readerState !== "idle"}
                                    className={`px-2 leading-6 transition-colors duration-200 ${readerState !== "idle" ? "text-blue-400" : ""}`}
                                >
                                    <VolumeIcon className="w-5 h-5 transition-all duration-200 hover:w-6 hover:h-6" />
                                </button>
                                {readerState !== "idle" && (
                                    <button
                                        onClick={handleStop}
                                        title={t("Header_StopScreenReader") || "Stop Screen Reader"}
                                        aria-label="Stop Screen Reader"
                                        className="px-1 leading-6 text-red-400"
                                    >
                                        <VolumeX className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                            <button onClick={() => setFontSize(fontSize > 70 ? fontSize - 10 : fontSize)} className="px-2 py-1 leading-6 font-medium hover:text-base hover:font-bold">
                                A-
                            </button>
                            <button onClick={() => setFontSize(100)} className="px-2 py-1 w-8 leading-6 font-medium hover:text-base hover:font-bold">
                                A
                            </button>
                            <button onClick={() => setFontSize(fontSize < 130 ? fontSize + 10 : fontSize)} className="px-2 py-1 leading-6 font-medium hover:text-base hover:font-bold">
                                A+
                            </button>
                            {/* <div className="px-2 leading-6 flex items-center gap-1">
                                {Themes.map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => {
                                            setTheme(t.id);
                                        }}
                                        className={`w-5 h-5 ${t.color} border border-(--border-color-top-header) transition-colors duration-200 hover:w-6 hover:h-6`}
                                    />
                                ))}
                            </div> */}
                            <div className="px-2 py-0.5">
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="appearance-none px-2 pt-1 bg-transparent outline-none font-medium"
                                >
                                    {
                                        Languages.map((t) => (
                                            <option key={t.id} value={t.id} style={{ color: "#1c1c1e" }}>
                                                {t.language}
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default TopHeader;