import { useMutation } from "@tanstack/react-query";
import { candidateServices } from "../../services/candidate/candidateService";

const useChangeContact = () => {
  const changeCandidateContactMutation = useMutation({
    mutationFn: candidateServices.changeCandidateContactApi,
  });

  const changeCandidateContact = (request) =>
    changeCandidateContactMutation.mutateAsync(request);

  return {
    changeCandidateContact,
  };
};

export default useChangeContact;
