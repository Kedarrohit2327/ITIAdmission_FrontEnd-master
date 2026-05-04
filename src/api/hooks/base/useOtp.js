import { useMutation } from "@tanstack/react-query";
import { otpServices } from "../../services/base/otpService";

const useOtp = () => {
  const sendOtpMutation = useMutation({
    mutationFn: otpServices.sendOtpApi,
  });

  const verifyOtpMutation = useMutation({
    mutationFn: otpServices.verifyOtpApi,
  });

  const sendOtp = (request) => sendOtpMutation.mutateAsync(request);
  const verifyOtp = (request) => verifyOtpMutation.mutateAsync(request);

  return {
    sendOtp,
    verifyOtp,
  };
};

export default useOtp;
