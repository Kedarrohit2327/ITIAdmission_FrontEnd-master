import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../../hooks/NotificationProvider";
import { optionFormServices } from "../../services/option-form/optionFormService";

const toRoute = (url, dashboardUrl) => url || dashboardUrl;

const AUTOSAVE_DEBOUNCE_MS = 400;

const useSetPreferences = ({ applicationId, userLoginId, userTypeId, pageCode, dashboardUrl }) => {
    const [preferenceList, setPreferenceList] = useState([]);
    const [canEdit, setCanEdit] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    // ── Autosave state (shown in the UI as a subtle status badge) ─────────────
    // 'idle'   — no pending changes
    // 'saving' — API call in flight
    // 'saved'  — last call succeeded  (auto-reverts to 'idle' after 3 s)
    // 'error'  — last call failed
    const [autoSaveStatus, setAutoSaveStatus] = useState("idle");
    const autoSaveTimer = useRef(null);   // debounce handle
    const savedBadgeTimer = useRef(null);   // "saved → idle" revert handle

    const { notify } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!applicationId || !userLoginId || !userTypeId || !pageCode) return;

        const state = { cancelled: false };

        const init = async () => {
            setIsLoading(true);
            setPageError("");

            try {
                const check = await optionFormServices.optionFormCheckUrlApi({ applicationId, userLoginId, userTypeId, pageCode });

                const canView = !!(check?.CanView ?? check?.canView);
                const canEdit = !!(check?.CanEdit ?? check?.canEdit);
                const rightUrl = check?.RightUrl ?? check?.rightUrl ?? "";

                if (!canView) {
                    navigate(toRoute(rightUrl, dashboardUrl), { replace: true });
                    return;
                }

                if (!state.cancelled) setCanEdit(canEdit);

                const data = await optionFormServices.getPreferencedOptionsListApi({ applicationId, userLoginId, userTypeId, pageCode });

                const list = (data?.Data ?? data?.data ?? data ?? []).map((item, idx) => ({
                    instituteId: item.InstituteId ?? item.instituteId,
                    instituteName: item.InstituteName ?? item.instituteName ?? "",
                    tradeId: item.TradeId ?? item.tradeId,
                    trade: item.Trade ?? item.trade ?? "",
                    district: item.District ?? item.district ?? "",
                    isImc: item.IsImc ?? item.isImc ?? 0,
                    imcNote: item.ImcNote ?? item.imcNote ?? "",
                    preferenceNo: item.PreferenceNo ?? item.preferenceNo ?? idx + 1,
                }));

                if (!state.cancelled) setPreferenceList(list);
            } catch (err) {
                if (!state.cancelled)
                    setPageError(err.serverMessage || "Failed to load preferences. Please try again.");
            } finally {
                if (!state.cancelled) setIsLoading(false);
            }
        };

        init();
        return () => { state.cancelled = true; };
    }, [applicationId, userLoginId, userTypeId, pageCode]);

    // Cleanup timers on unmount
    useEffect(() => () => {
        clearTimeout(autoSaveTimer.current);
        clearTimeout(savedBadgeTimer.current);
    }, []);

    const preferenceListRef = useRef([]);

    // Sync ref with state
    useEffect(() => {
        preferenceListRef.current = preferenceList;
    }, [preferenceList]);

    // ── Internal: fire the actual autosave API call ────────────────────────────
    const _fireAutoSave = useCallback(async () => {
        setAutoSaveStatus("saving");
        try {
            const res = await optionFormServices.autoSavePreferencedOptionsDetailsApi({
                applicationId, userLoginId, userTypeId, pageCode,
                preferencedOptions: preferenceListRef.current.map(item => ({
                    instituteId: item.instituteId,
                    tradeId: item.tradeId,
                    isImc: item.isImc,
                    preferenceNo: item.preferenceNo,
                })),
            });

            const isOk = res?.IsOk ?? res?.isOk ?? "";

            if (isOk === "Y") {
                setAutoSaveStatus("saved");
                clearTimeout(savedBadgeTimer.current);
                savedBadgeTimer.current = setTimeout(() => setAutoSaveStatus("idle"), 3000);
            } else {
                setAutoSaveStatus("error");
                const msg = typeof isOk === "string" && isOk !== "N"
                    ? isOk
                    : "Order could not be saved automatically. Use Save & Continue to retry.";
                notify(msg, "error");
            }
        } catch (err) {
            setAutoSaveStatus("error");
            notify(err.serverMessage || "Auto-save failed. Use Save & Continue to retry.", "error");
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, notify]);

    // ── Reorder (drag-and-drop) — updates state + schedules autosave ──────────
    const handleReorder = useCallback((reorderedList) => {
        // 1. Optimistically update local state immediately (UI feels instant)
        setPreferenceList(reorderedList);

        // 2. Debounce the API call — rapid sequential drags collapse into one
        setAutoSaveStatus("saving");          // show "saving…" right away
        clearTimeout(autoSaveTimer.current);
        clearTimeout(savedBadgeTimer.current);
        autoSaveTimer.current = setTimeout(_fireAutoSave, AUTOSAVE_DEBOUNCE_MS);
    }, [_fireAutoSave]);

    // ── Delete a single preference ─────────────────────────────────────────────
    const handleDeletePreference = useCallback(async (instituteId, tradeId, isImc) => {
        setDeleteError("");
        setIsDeleting(true);

        try {
            const res = await optionFormServices.deleteOptionDetailsApi({
                applicationId,
                instituteId,
                tradeId,
                isImc,
                userLoginId,
                userTypeId,
                pageCode,
            });

            const isOk = res?.IsOk ?? res?.isOk ?? "";

            if (isOk === "Y") {
                setPreferenceList((prev) => {
                    const filtered = prev.filter(
                        (item) => !(item.instituteId === instituteId && item.tradeId === tradeId && item.isImc === isImc)
                    );
                    return filtered.map((item, idx) => ({ ...item, preferenceNo: idx + 1 }));
                });
                notify("Preference removed successfully.", "success");
            } else {
                const msg = typeof isOk === "string" && isOk !== "N"
                    ? isOk
                    : "Failed to remove preference. Please try again.";
                notify(msg, "error");
                setDeleteError(msg);
            }
        } catch (err) {
            notify(err.serverMessage || "Failed to remove preference. Please try again.", "error");
        } finally {
            setIsDeleting(false);
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, notify]);

    // ── Manual save (Save & Continue button) ──────────────────────────────────
    const handleSave = useCallback(async (onSaved) => {
        clearTimeout(autoSaveTimer.current);
        setAutoSaveStatus("idle");
        setSaveError("");
        setIsSaving(true);

        try {
            const res = await optionFormServices.savePreferencedOptionsDetailsApi({
                applicationId, userLoginId, userTypeId, pageCode,
                preferencedOptions: preferenceListRef.current.map(item => ({
                    instituteId: item.instituteId,
                    tradeId: item.tradeId,
                    isImc: item.isImc,
                    preferenceNo: item.preferenceNo,
                })),
            });

            const isOk = res?.IsOk ?? res?.isOk ?? "";
            const nextUrl = res?.NextUrl ?? res?.nextUrl ?? "";

            if (isOk === "Y") {
                notify("Preferences saved successfully.", "success");
                onSaved?.(pageCode, nextUrl);
            } else {
                setSaveError(
                    typeof isOk === "string" && isOk !== "N"
                        ? isOk
                        : "Failed to save. Please try again."
                );
            }
        } catch (err) {
            setSaveError(err.serverMessage || "An error occurred while saving. Please try again.");
        } finally {
            setIsSaving(false);
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, notify]);

    return {
        preferenceList,
        canEdit,
        isLoading,
        pageError,
        isDeleting,
        deleteError,
        isSaving,
        saveError,
        autoSaveStatus,          // 'idle' | 'saving' | 'saved' | 'error'
        handleReorder,
        handleDeletePreference,
        handleSave,
    };
};

export default useSetPreferences;