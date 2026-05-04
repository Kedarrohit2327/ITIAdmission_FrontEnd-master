import { createContext, useContext, useEffect, useState } from "react";
import "../i18n/index";
import { useTranslation } from "react-i18next";

const UIContext = createContext(null);

const Themes = [
    { id: "", color: "bg-white" },
    { id: "theme-dark", color: "bg-black" },
    { id: "theme-red", color: "bg-red-600" },
    { id: "theme-green", color: "bg-green-600" },
    { id: "theme-orange", color: "bg-orange-600" },
];

const Languages = [
    { id: "en", language: "English" },
    { id: "mr", language: "मराठी" },
];

export function UIProvider({ children }) {
    const [theme, setTheme] = useState(localStorage.getItem("theme") || "");
    const [fontSize, setFontSize] = useState(Number(localStorage.getItem("fontSize")) || 100);
    const [language, setLanguage] = useState(localStorage.getItem("language") || "en");
    const { t, i18n } = useTranslation();

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.style.fontSize = `${fontSize}%`;
        localStorage.setItem("fontSize", fontSize);
    }, [fontSize]);

    useEffect(() => {
        localStorage.setItem("language", language);
        i18n.changeLanguage(language);
    }, [language]);

    return (
        <UIContext value={{
            theme,
            setTheme,
            Themes,
            fontSize,
            setFontSize,
            language,
            setLanguage,
            Languages,
            t
        }}>
            <div className={`${theme} transition-colors duration-300`}>
                {children}
            </div>
        </UIContext>
    );
}

export const useUI = () => useContext(UIContext);
