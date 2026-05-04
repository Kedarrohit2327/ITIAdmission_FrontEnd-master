import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { dashboardServices } from "../../services/dashboard/dashboardService";
import { allParamsDefined } from "../../../utils/queryHelpers";

const useDashboard = () => {
  const queryClient = useQueryClient();

  const getCandidateDashboard = useCallback(
    async (candidateId, userLoginId) => {
      if (!allParamsDefined(candidateId, userLoginId)) return null;

      return queryClient.fetchQuery({
        queryKey: ["candidate-dashboard", candidateId, userLoginId],
        queryFn: () =>
          dashboardServices.getCandidateDashboardApi(candidateId, userLoginId),
        staleTime: 0,
        gcTime: 0,
      });
    },
    [queryClient],
  );

  return {
    getCandidateDashboard,
  };
};

export default useDashboard;