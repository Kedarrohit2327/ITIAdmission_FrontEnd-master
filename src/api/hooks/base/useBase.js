import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { baseServices } from "../../services/base/baseService";

const useBase = () => {
  const { data: isNewCandidateRegistrationStarted } = useQuery({
    queryKey: ["is-new-candidate-registration-started"],
    queryFn: async () => {
      return baseServices.isNewCandidateRegistrationStartedApi();
    },
    staleTime: 0,
    gcTime: 0,
  });

  const getPincodeDetails = useCallback(async (pincode) => {
    try {
      const res = await baseServices.getPincodeDetailsApi({ pincode });
      return res ?? null;
    } catch {
      return null;
    }
  }, []);

  return {
    isNewCandidateRegistrationStarted,
    getPincodeDetails,
  };
};

export default useBase;
