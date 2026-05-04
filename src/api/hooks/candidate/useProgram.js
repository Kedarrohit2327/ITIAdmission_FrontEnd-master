import { useCallback } from "react";
import { candidateServices } from "../../services/candidate/candidateService";

const useProgram = () => {
  const getCandidateProgramDetails = useCallback(
    async (candidateId, programId, userLoginId) => {
      try {
        const res = await candidateServices.getCandidateProgramDetailsApi(
          candidateId,
          programId,
          userLoginId,
        );
        return res ?? null;
      } catch {
        return null;
      }
    },
    [],
  );

  return {
    getCandidateProgramDetails,
  };
};

export default useProgram;
