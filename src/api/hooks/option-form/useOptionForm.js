import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { optionFormServices } from "../../services/option-form/optionFormService";

const normaliseStep = (row) => ({
    linkId: row.LinkId ?? row.linkId ?? null,
    label: row.LinkName ?? row.linkName ?? "",
    path: row.LinkUrl ?? row.linkUrl ?? "",
    pageCode: row.PageCode ?? row.pageCode ?? "",
    description: row.LinkDescription ?? row.linkDescription ?? "",
    icon: row.LinkIcon ?? row.linkIcon,
});

const useOptionForm = ({ applicationId, userLoginId, userTypeId, languageCode } = {}) => {
    const [steps, setSteps] = useState([]);
    const [stepId, setStepId] = useState(0);
    const [formStatus, setFormStatus] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [sessionCompleted, setSessionCompleted] = useState(new Set());

    const navigate = useNavigate();

    useEffect(() => {
        if (!applicationId || !userLoginId || !userTypeId) return;

        const load = async () => {
            setIsLoading(true);
            setError("");
            try {
                const result = await optionFormServices.getOptionFormStepsApi({ applicationId, languageCode });

                setSteps((result.steps ?? []).map(normaliseStep));
                setStepId(result.stepId ?? 0);
                setFormStatus(result.formStatus ?? "");
            } catch (err) {
                console.error("[useOptionForm]", err);
                setError("Failed to load form steps. Please refresh.");
            } finally {
                setIsLoading(false);
            }
        };

        load();
    }, [applicationId, userLoginId, userTypeId, languageCode]);

    const completedSteps = useMemo(() => {
        const fromDb = new Set(
            steps
                .filter((s) => s.linkId != null && s.linkId < stepId)
                .map((s) => s.pageCode),
        );
        return new Set([...fromDb, ...sessionCompleted]);
    }, [steps, stepId, sessionCompleted]);

    const markStepComplete = useCallback((pageCode) => {
        setSessionCompleted((prev) => new Set([...prev, pageCode]));
        setSteps((prev) => {
            const step = prev.find((s) => s.pageCode === pageCode);
            if (step?.linkId != null) {
                setStepId((curr) => Math.max(curr, step.linkId + 1));
            }
            return prev;
        });
    }, []);

    const goToStep = useCallback(
        (step) => {
            navigate(step.path);
        },
        [navigate],
    );

    const goToNextUrl = useCallback(
        (nextUrl) => {
            if (nextUrl) navigate(nextUrl);
        },
        [navigate],
    );

    const progress = useMemo(() => {
        if (!steps.length) return 0;
        return Math.round((completedSteps.size / (steps.length)) * 100);
    }, [completedSteps.size, steps.length]);

    return {
        steps,
        completedSteps,
        progress,
        formStatus,
        isLoading,
        error,
        markStepComplete,
        goToStep,
        goToNextUrl,
    };
};

export default useOptionForm;
