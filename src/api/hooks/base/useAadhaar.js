import { useCallback } from "react";
import { useNotification } from "../../../hooks/NotificationProvider";
import { aadhaarServices } from "../../services/base/aadhaarService";

const useAadhaar = ({ candidateId, userLoginId }) => {
  const { notify } = useNotification();

  const verifyAadhaar = useCallback(
    async (formData) => {
      try {
        const request = {
          CandidateId: candidateId,
          FirstName: formData.candidateFirstName,
          FatherName: formData.candidateMiddleName,
          LastName: formData.candidateLastName,
          Gender: formData.genderCode,
          Dob: formData.dob,
          AadhaarNo: formData.aadhaarNo,
          UserLoginId: userLoginId,
          IpAddress: "",
        };

        const res = await aadhaarServices.verifyAadhaarApi(request);
        
        if (res?.IsVerified) {
          notify(res?.Message || "Aadhaar verified successfully.", "success");
          return { ok: true };
        } else {
          notify(
            res?.Message || "Aadhaar verification failed. Please try again.",
            "error",
          );
          return { ok: false, error: res?.Message };
        }
      } catch (err) {
        notify(
          err.serverMessage || "Aadhaar verification failed. Please try again.",
          "error",
        );
        return { ok: false };
      }
    },
    [candidateId, userLoginId, notify],
  );

  return {
    verifyAadhaar,
  };
};

export default useAadhaar;
