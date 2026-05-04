import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../../hooks/NotificationProvider";
import { optionFormServices } from "../../services/option-form/optionFormService";

const toRoute = (url, dashboardUrl) => url || dashboardUrl;

export const INITIAL_SHORTLIST_FORM = {
    searchBy: 'I',
    instituteManagementTypeId: '',
    districtId: '',
    talukaId: '',
    instituteId: '',
    tradeId: '',
};

const useShortlistOptions = ({ applicationId, userLoginId, userTypeId, pageCode, dashboardUrl, }) => {
    const [formData, setFormData] = useState(INITIAL_SHORTLIST_FORM);
    const [instituteList, setInstituteList] = useState([]);
    const [preferencedOptionsCount, setPreferencedOptionsCount] = useState(0);
    const [canEdit, setCanEdit] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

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

                const data = await optionFormServices.getPreferencedOptionsCountApi({ applicationId });

                if (!state.cancelled) setPreferencedOptionsCount(data ?? 0);
            } catch (err) {
                if (!state.cancelled)
                    setPageError(err.serverMessage || "Failed to load page. Please try again.",);
            } finally {
                if (!state.cancelled) setIsLoading(false);
            }
        };

        init();

        return () => {
            state.cancelled = true;
        };
    }, [applicationId, userLoginId, userTypeId, pageCode]);

    const handleChange = useCallback((field) => (value) => {
        setSearchError('');
        setSaveError('');

        // searchBy reset — clear everything below
        if (field === 'searchBy') {
            setFormData({
                ...INITIAL_SHORTLIST_FORM,
                searchBy: value,
            });
            setInstituteList([]);
            setHasSearched(false);
            return;
        }

        // instituteManagementTypeId — clear district → taluka → trade/institute
        if (field === 'instituteManagementTypeId') {
            setFormData((prev) => ({
                ...prev,
                instituteManagementTypeId: value,
                districtId: '',
                talukaId: '',
                tradeId: '',
                instituteId: '',
            }));
            setInstituteList([]);
            setHasSearched(false);
            return;
        }

        // districtId — clear taluka → trade/institute
        if (field === 'districtId') {
            setFormData((prev) => ({
                ...prev,
                districtId: value,
                talukaId: '',
                tradeId: '',
                instituteId: '',
            }));
            setInstituteList([]);
            setHasSearched(false);
            return;
        }

        // talukaId — clear trade/institute
        if (field === 'talukaId') {
            setFormData((prev) => ({
                ...prev,
                talukaId: value,
                tradeId: '',
                instituteId: '',
            }));
            setInstituteList([]);
            setHasSearched(false);
            return;
        }

        // tradeId — clear instituteId
        if (field === 'tradeId') {
            setFormData((prev) => ({
                ...prev,
                tradeId: value,
                instituteId: '',
            }));
            setInstituteList([]);
            setHasSearched(false);
            return;
        }

        // instituteId — clear tradeId
        if (field === 'instituteId') {
            setFormData((prev) => ({
                ...prev,
                tradeId: '',
                instituteId: value,
            }));
            setInstituteList([]);
            setHasSearched(false);
            return;
        }

        setFormData((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleReset = useCallback(() => {
        setFormData(INITIAL_SHORTLIST_FORM);
        setInstituteList([]);
        setHasSearched(false);
        setSearchError('');
        setSaveError('');
    }, []);

    const handleSearch = useCallback(async () => {
        setSearchError('');
        setIsSearching(true);
        setHasSearched(false);

        try {
            const request = {
                applicationId,
                searchBy: formData.searchBy,
                instituteManagementTypeId: Number(formData.instituteManagementTypeId) || -1,
                districtId: Number(formData.districtId) || -1,
                talukaId: Number(formData.talukaId) || -1,
                tradeId: Number(formData.tradeId) || -1,
                instituteId: Number(formData.instituteId) || -1,
                userLoginId,
                userTypeId,
                pageCode,
            };

            const data = await optionFormServices.getAvailableOptionsListApi(request);

            const list = (data?.Data ?? data?.data ?? data ?? []).map((item) => ({
                instituteId: item.InstituteId ?? item.instituteId,
                instituteName: item.InstituteName ?? item.instituteName ?? '',
                tradeId: item.TradeId ?? item.tradeId,
                trade: item.Trade ?? item.trade ?? '',
                district: item.District ?? item.district ?? '',
                isImc: item.IsImc ?? item.isImc ?? 0,
                imcNote: item.ImcNote ?? item.imcNote ?? '',
                isPreferenceGiven: item.IsPreferenceGiven ?? item.isPreferenceGiven ?? 0,
            }));

            setInstituteList(list);
            setHasSearched(true);

            if (list.length === 0) {
                setSearchError('No institutes found for the selected criteria.');
            }
        } catch (err) {
            setSearchError(
                err.serverMessage || 'Failed to fetch institutes. Please try again.',
            );
            setInstituteList([]);
            setHasSearched(true);
        } finally {
            setIsSearching(false);
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, dashboardUrl, formData]);

    const handleAddPreference = useCallback(async (instituteId, tradeId, isImc) => {
        try {
            const res = await optionFormServices.saveOptionDetailsApi({
                applicationId,
                instituteId,
                tradeId,
                isImc,
                userLoginId,
                userTypeId,
                pageCode,
            });

            const isOk = res?.IsOk ?? res?.isOk ?? '';

            if (isOk === 'Y') {
                setInstituteList((prev) =>
                    prev.map((item) =>
                        item.instituteId === instituteId && item.tradeId === tradeId && item.isImc === isImc
                            ? { ...item, isPreferenceGiven: 1 }
                            : item,
                    ),
                );
                setPreferencedOptionsCount((prev) => prev + 1);
                notify('Added to preference list.', 'success');
            } else {
                const errorMessage = typeof isOk === 'string' && isOk !== 'N'
                    ? isOk
                    : 'Failed to add preference. Please try again.';

                notify(errorMessage, 'error');
                setSaveError(errorMessage);
            }
        } catch (err) {
            notify(
                err.serverMessage || 'Failed to add preference. Please try again.',
                'error',
            );
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, dashboardUrl, notify]);

    const handleRemovePreference = useCallback(async (instituteId, tradeId, isImc) => {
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

            const isOk = res?.IsOk ?? res?.isOk ?? '';

            if (isOk === 'Y') {
                setInstituteList((prev) =>
                    prev.map((item) =>
                        item.instituteId === instituteId && item.tradeId === tradeId && item.isImc === isImc
                            ? { ...item, isPreferenceGiven: 0 }
                            : item,
                    ),
                );
                setPreferencedOptionsCount((prev) => Math.max(0, prev - 1));
                notify('Removed from preference list.', 'error');
            } else {
                const errorMessage = typeof isOk === 'string' && isOk !== 'N'
                    ? isOk
                    : 'Failed to remove preference. Please try again.';

                notify(errorMessage, 'error');
                setSaveError(errorMessage);
            }
        } catch (err) {
            notify(
                err.serverMessage || 'Failed to remove preference. Please try again.',
                'error',
            );
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, dashboardUrl, notify]);

    const handleSave = useCallback(async (onSaved) => {
        setSaveError('');
        setIsSaving(true);

        try {
            const request = { applicationId, userLoginId, userTypeId, pageCode };

            const res = await optionFormServices.saveShortlistedOptionsDetailsApi(request);

            const isOk = res?.IsOk ?? res?.isOk ?? '';
            const nextUrl = res?.NextUrl ?? res?.nextUrl ?? '';

            if (isOk === 'Y') {
                notify('Shortlist options saved successfully.', 'success');
                onSaved?.(pageCode, nextUrl);
            } else {
                setSaveError(
                    typeof isOk === 'string' && isOk !== 'N'
                        ? isOk
                        : 'Failed to save. Please try again.',
                );
            }
        } catch (err) {
            setSaveError(
                err.serverMessage || 'An error occurred while saving. Please try again.',
            );
        } finally {
            setIsSaving(false);
        }
    }, [applicationId, userLoginId, userTypeId, pageCode, dashboardUrl, notify]);

    const canSearch =
        formData.searchBy === 'I'
            ? !!formData.instituteId
            : formData.searchBy === 'T'
                ? !!formData.tradeId
                : false;

    return {
        formData,
        instituteList,
        preferencedOptionsCount,
        canEdit,
        isLoading,
        pageError,
        isSearching,
        searchError,
        isSaving,
        saveError,
        hasSearched,
        canSearch,
        handleChange,
        handleReset,
        handleSearch,
        handleAddPreference,
        handleRemovePreference,
        handleSave,
    };
};

export default useShortlistOptions;