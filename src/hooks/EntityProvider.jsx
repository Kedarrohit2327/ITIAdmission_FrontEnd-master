import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/AuthProvider';
import { ROLE_CONFIG } from '../config/roleConfig';
import useEntityLoader from '../api/hooks/base/useEntityLoader';
import { encryptData, decryptData } from "../utils/encryptionService";

const ENTITY_SESSION_KEY = 'activeEntity';
const PROGRAM_SESSION_KEY = 'activeProgram';
const APPLICATION_SESSION_KEY = 'activeApplication';

const saveEntityToSession = ({ entityInfo, activeEntityId, activeEntityType }) => {
    try {
        const json = JSON.stringify({ entityInfo, activeEntityId, activeEntityType });
        sessionStorage.setItem(ENTITY_SESSION_KEY, encryptData(json));
    } catch (err) {
        console.warn('Failed to save entity to session:', err);
    }
};

const getEntityFromSession = () => {
    try {
        const encrypted = sessionStorage.getItem(ENTITY_SESSION_KEY);
        if (!encrypted) return null;
        return JSON.parse(decryptData(encrypted));
    } catch {
        return null;
    }
};

const clearEntitySession = () => sessionStorage.removeItem(ENTITY_SESSION_KEY);

const saveProgramToSession = (activeProgramId, activeProgramName) => {
    try {
        const json = JSON.stringify({ activeProgramId, activeProgramName });
        sessionStorage.setItem(PROGRAM_SESSION_KEY, encryptData(json));
    } catch (err) {
        console.warn('Failed to save program to session:', err);
    }
};

const getProgramFromSession = () => {
    try {
        const encrypted = sessionStorage.getItem(PROGRAM_SESSION_KEY);
        if (!encrypted) return null;
        return JSON.parse(decryptData(encrypted));
    } catch {
        return null;
    }
};

const clearProgramSession = () => sessionStorage.removeItem(PROGRAM_SESSION_KEY);

const saveApplicationToSession = (activeApplicationId, activeApplicationIdDisplay) => {
    try {
        const json = JSON.stringify({ activeApplicationId, activeApplicationIdDisplay });
        sessionStorage.setItem(APPLICATION_SESSION_KEY, encryptData(json));
    } catch (err) {
        console.warn('Failed to save application to session:', err);
    }
};

const getApplicationFromSession = () => {
    try {
        const encrypted = sessionStorage.getItem(APPLICATION_SESSION_KEY);
        if (!encrypted) return null;
        return JSON.parse(decryptData(encrypted));
    } catch {
        return null;
    }
};

const clearApplicationSession = () => sessionStorage.removeItem(APPLICATION_SESSION_KEY);

const EntityContext = createContext(null);

export const EntityProvider = ({ children, onRegisterLogout }) => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();
    const { loadMyProfile, fetchEntityById, invalidateMyProfile } = useEntityLoader();

    const [activeEntityId, setActiveEntityId] = useState(null);
    const [activeEntityType, setActiveEntityType] = useState(null);
    const [entityInfo, setEntityInfo] = useState(null);
    const [activeProgramId, setActiveProgramId] = useState(null);
    const [activeProgramName, setActiveProgramName] = useState(null);
    const [activeApplicationId, setActiveApplicationId] = useState(null);
    const [activeApplicationIdDisplay, setActiveApplicationIdDisplay] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const roleConfig = userInfo?.UserTypeCode ? ROLE_CONFIG[userInfo?.UserTypeCode.toLowerCase()] : null;

    const applyResult = (data, entityType, idField) => {
        const id = data[idField];
        setActiveEntityId(id);
        setActiveEntityType(entityType);
        setEntityInfo(data);
        setError('');
        saveEntityToSession({ entityInfo: data, activeEntityId: id, activeEntityType: entityType });
    };

    const clearEntity = useCallback(() => {
        setActiveEntityId(null);
        setActiveEntityType(null);
        setEntityInfo(null);
        setError('');
        clearEntitySession();
    }, []);

    const setActiveProgram = useCallback((programId, programName) => {
        setActiveProgramId(programId);
        setActiveProgramName(programName);
        saveProgramToSession(programId, programName);
    }, []);

    const clearActiveProgram = useCallback(() => {
        setActiveProgramId(null);
        setActiveProgramName(null);
        clearProgramSession();
    }, []);

    const setActiveApplication = useCallback((applicationId, applicationIdDisplay) => {
        setActiveApplicationId(applicationId);
        setActiveApplicationIdDisplay(applicationIdDisplay);
        saveApplicationToSession(applicationId, applicationIdDisplay);
    }, []);

    const clearActiveApplication = useCallback(() => {
        setActiveApplicationId(null);
        setActiveApplicationIdDisplay(null);
        clearApplicationSession();
    }, []);

    // Explicit logout clears session — NOT triggered by userInfo being null on refresh
    const handleLogout = useCallback(() => {
        clearEntity();
        clearActiveProgram();
        clearActiveApplication();
    }, [clearEntity, clearActiveProgram, clearActiveApplication]);

    useEffect(() => {
        onRegisterLogout?.(handleLogout);
    }, [handleLogout, onRegisterLogout]);

    // Restore user's own profile from session on refresh
    useEffect(() => {
        if (!userInfo) return;

        const session = getEntityFromSession();
        if (!session) return;

        setActiveEntityId(session.activeEntityId);
        setActiveEntityType(session.activeEntityType);
        setEntityInfo(session.entityInfo);
    }, [userInfo?.UserId]);

    // Restore activeProgram from session on refresh
    useEffect(() => {
        if (!userInfo) return;

        const session = getProgramFromSession();
        if (!session) return;

        setActiveProgramId(session.activeProgramId);
        setActiveProgramName(session.activeProgramName);
    }, [userInfo?.UserId]);

    // Restore activeApplication from session on refresh
    useEffect(() => {
        if (!userInfo) return;

        const session = getApplicationFromSession();
        if (!session) return;

        setActiveApplicationId(session.activeApplicationId);
        setActiveApplicationIdDisplay(session.activeApplicationIdDisplay);
    }, [userInfo?.UserId]);

    // Auto-load own profile for self-managed roles (candidate / staff)
    useEffect(() => {
        if (!userInfo) return;
        if (!roleConfig?.selfManaged) return;
        if (entityInfo) return;

        const autoLoad = async () => {
            setLoading(true);
            setError('');
            try {
                const result = await loadMyProfile(userInfo.UserTypeCode.toLowerCase());

                if (result?.Success && result?.Data) {
                    const data = Array.isArray(result.Data) ? result.Data[0] : result.Data;
                    applyResult(data, roleConfig.entity, roleConfig.idField);
                } else {
                    setError('Could not load your profile. Please try again.');
                }
            } catch (err) {
                setError('Network error while loading your profile.');
            } finally {
                setLoading(false);
            }
        };

        autoLoad();
    }, [userInfo?.UserId]);

    // Admin: load any entity by ID + type
    const loadEntityById = useCallback(async (id, entityType, redirectPath) => {
        const config = Object.values(ROLE_CONFIG).find(c => c.entity === entityType);
        if (!config) return;

        setLoading(true);
        setError('');
        clearEntity();
        try {
            const result = await fetchEntityById(id, entityType);

            if (result?.Success && result?.Data) {
                applyResult(result.Data, entityType, config.idField);
                if (redirectPath) navigate(redirectPath);
            } else {
                setError(`${config.label} not found.`);
            }
        } catch {
            setError('Network error while fetching record.');
        } finally {
            setLoading(false);
        }
    }, [fetchEntityById, clearEntity, navigate]);

    // Expose invalidation so forms can refresh entity after saving
    const refreshMyProfile = useCallback(() => {
        if (userInfo?.UserTypeCode && roleConfig?.selfManaged) {
            invalidateMyProfile(userInfo.UserTypeCode.toLowerCase());
            clearEntitySession();
        }
    }, [userInfo?.UserTypeCode, roleConfig, invalidateMyProfile]);

    return (
        <EntityContext value={{
            activeEntityId,
            activeEntityType,
            entityInfo,
            isEntityLoaded: !!activeEntityId,
            loadEntityById,
            clearEntity,
            refreshMyProfile,
            handleLogout,

            activeProgramId,
            activeProgramName,
            setActiveProgram,
            clearActiveProgram,

            activeApplicationId,
            activeApplicationIdDisplay,
            setActiveApplication,
            clearActiveApplication,

            loading,
            error,
            roleConfig,
        }}>
            {children}
        </EntityContext>
    );
};

export const useEntity = () => {
    return useContext(EntityContext);
};