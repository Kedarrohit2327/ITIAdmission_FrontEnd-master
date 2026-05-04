import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../../hooks/NotificationProvider';
import { candidateServices } from '../../services/candidate/candidateService';

const toRoute = () => '/candidate/application-print';

export const mapApiToForm = (data, prev = {}) => {
    if (!data) return prev;

    const f = (pascal, camel, fallback = "") =>
        data[pascal] ?? data[camel] ?? fallback;
    const s = (pascal, camel) => String(f(pascal, camel));

    const hasSavedData = Number(s("InstituteId", "instituteId")) > 0;

    return {
        ...prev,

        districtId: hasSavedData ? s("DistrictId", "districtId") : "",
        talukaId: hasSavedData ? s("TalukaId", "talukaId") : "",
        instituteId: hasSavedData ? s("InstituteId", "instituteId") : "",
    };
};

const useVerifyingInstitute = ({ applicationId, userLoginId }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [canEdit, setCanEdit] = useState(false);
    const [pageError, setPageError] = useState('');
    const [rawData, setRawData] = useState(null);

    const { notify } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        if (!applicationId || !userLoginId) return;

        let cancelled = false;

        const init = async () => {
            setIsLoading(true);
            setPageError('');

            try {
                const check = await candidateServices.candidateCheckApplicationStatusApi({ applicationId, userLoginId });

                const isEligible = check?.IsEligibleToFillVerifyingInstitute ?? check?.isEligibleToFillVerifyingInstitute ?? true;

                if (!isEligible) {
                    navigate(toRoute(), { replace: true });
                    return;
                }

                if (!cancelled) setCanEdit(isEligible);

                const data = await candidateServices.getCandidateApplicationVerifyingInstituteDetailsApi({ applicationId, userLoginId });

                if (!cancelled) setRawData(data);
            } catch (err) {
                if (!cancelled)
                    setPageError(err.serverMessage || 'Failed to load institute details. Please try again.');
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        init();

        return () => { cancelled = true; };
    }, [applicationId, userLoginId, navigate]);

    const saveVerifyingInstitute = useCallback(
        async (payload) => {
            try {
                const res = await candidateServices.saveCandidateApplicationVerifyingInstituteDetailsApi({
                    applicationId,
                    districtId: payload.districtId,
                    talukaId: payload.talukaId,
                    instituteId: payload.instituteId,
                    userLoginId,
                });

                const isOk = res?.IsOk ?? res?.isOk;

                if (isOk === 'Y') {
                    notify('Verifying institute saved successfully.', 'success');
                    return { ok: true, nextUrl: toRoute() };
                }

                return {
                    ok: false,
                    error:
                        typeof isOk === 'string' && isOk !== 'N'
                            ? isOk
                            : 'Failed to save. Please try again.',
                };
            } catch (err) {
                return {
                    ok: false,
                    error:
                        err.serverMessage ||
                        'An error occurred while saving. Please try again.',
                };
            }
        },
        [applicationId, userLoginId, notify],
    );

    return {
        isLoading,
        canEdit,
        pageError,
        rawData,
        saveVerifyingInstitute,
    };
};

export default useVerifyingInstitute;