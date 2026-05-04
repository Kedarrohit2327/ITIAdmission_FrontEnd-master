import { useState, useEffect } from 'react';
import { candidateServices } from '../../services/candidate/candidateService';
import { mapProfileSummary, mapDocument, mapFeePayment } from './applicationSummaryMapper';

const useApplicationSummary = ({ applicationId, userLoginId }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState('');
    const [profileSummary, setProfileSummary] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [feePayments, setFeePayments] = useState([]);

    useEffect(() => {
        if (!applicationId || !userLoginId) return;

        let cancelled = false;

        const init = async () => {
            setIsLoading(true);
            setPageError('');

            try {
                const data = await candidateServices.getCandidateApplicationSummaryApi({ applicationId, userLoginId });

                if (cancelled) return;

                const rawProfile = data?.ProfileDetails ?? data?.profileDetails ?? data ?? {};
                setProfileSummary(mapProfileSummary(rawProfile));

                const rawDocuments = data?.Documents ?? data?.documents ?? [];
                setDocuments(Array.isArray(rawDocuments) ? rawDocuments.map(mapDocument) : []);

                const rawFees = data?.FeePayments ?? data?.feePayments ?? [];
                setFeePayments(Array.isArray(rawFees) ? rawFees.map(mapFeePayment) : []);
            } catch (err) {
                if (!cancelled) {
                    setPageError(err.serverMessage ?? 'Failed to load application summary. Please try again.',);
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        init();

        return () => { cancelled = true; };
    }, [applicationId, userLoginId]);

    return {
        isLoading,
        pageError,
        profileSummary,
        documents,
        feePayments,
    };
};

export default useApplicationSummary;