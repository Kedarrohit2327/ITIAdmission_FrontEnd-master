import { createContext, useContext, useState, useCallback } from "react";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import Loader from "../components/base/Loader";

const LoadingContext = createContext(null);

export const LoadingProvider = ({ children }) => {
    const [loaderCount, setLoaderCount] = useState(0);
    const [loaderText, setLoaderText] = useState("Loading...");

    // ── React Query global loading ────────────────────────────────────────
    const isFetching = useIsFetching({
        predicate: (query) => !query.meta?.hideLoader,  // skip flagged queries
    });
    const isMutating = useIsMutating();

    const showLoader = useCallback((text = "Loading...") => {
        setLoaderText(text);
        setLoaderCount((c) => c + 1);
    }, []);

    const hideLoader = useCallback(() => {
        setLoaderCount((c) => Math.max(0, c - 1));
    }, []);

    const withLoader = async (promise, text) => {
        showLoader(text);
        try {
            return await promise;
        } finally {
            hideLoader();
        }
    };

    // ── Any of these triggers the loader ─────────────────────────────────
    const isLoading = loaderCount > 0 || isFetching > 0 || isMutating > 0;

    // ── Loader text — query/mutation uses default, manual can override ────
    const activeText = loaderCount > 0 ? loaderText : "Loading...";

    return (
        <LoadingContext value={{
            showLoader,
            hideLoader,
            withLoader,
            isLoading,
        }}>
            {children}
            {isLoading && <Loader text={activeText} />}
        </LoadingContext>
    );
};

export const useLoader = () => {
    const ctx = useContext(LoadingContext);
    if (!ctx) throw new Error("useLoader must be used inside LoadingProvider");
    return ctx;
};