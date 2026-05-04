import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ROLE_CONFIG } from "../../../config/roleConfig";

const useEntityLoader = () => {
  const queryClient = useQueryClient();

  // Load own profile (candidate/staff/college auto-load on login)
  const loadMyProfile = useCallback(
    async (role) => {
      const config = ROLE_CONFIG[role];
      if (!config?.myProfileFn || !config?.myProfileQueryKey) return null;

      const data = await queryClient.fetchQuery({
        queryKey: config.myProfileQueryKey,
        queryFn: config.myProfileFn,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 0, // don't keep after unmount
      });

      return data;
    },
    [queryClient],
  );

  // Admin: fetch any entity by type + ID
  // staleTime: 0 — always fetch fresh when admin searches
  // gcTime: 0 — don't linger in cache (admin may search many candidates)
  const fetchEntityById = useCallback(
    async (id, entityType) => {
      const config = Object.values(ROLE_CONFIG).find(
        (c) => c.entity === entityType,
      );
      if (!config?.fetchFn || !config?.fetchQueryKey) return null;

      const data = await queryClient.fetchQuery({
        queryKey: config.fetchQueryKey(id),
        queryFn: () => config.fetchFn(id),
        staleTime: 0,
        gcTime: 0,
      });

      return data;
    },
    [queryClient],
  );

  // Invalidate cached profile
  const invalidateMyProfile = useCallback(
    (role) => {
      const config = ROLE_CONFIG[role];
      if (config?.myProfileQueryKey) {
        queryClient.invalidateQueries({ queryKey: config.myProfileQueryKey });
      }
    },
    [queryClient],
  );

  // Clear entity cache (call on admin clear / logout)
  const clearEntityCache = useCallback(
    (id, entityType) => {
      const config = Object.values(ROLE_CONFIG).find(
        (c) => c.entity === entityType,
      );
      if (config?.fetchQueryKey && id) {
        queryClient.removeQueries({ queryKey: config.fetchQueryKey(id) });
      }
    },
    [queryClient],
  );

  return {
    loadMyProfile,
    fetchEntityById,
    invalidateMyProfile,
    clearEntityCache,
  };
};

export default useEntityLoader;
