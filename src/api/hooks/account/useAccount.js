import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountServices } from "../../services/account/accountService";
import { useCallback } from "react";

const useAccount = () => {
  const queryClient = useQueryClient();

  const autoLoginMutation = useMutation({
    mutationFn: accountServices.autoLoginApi,
  });

  const logoutMutation = useMutation({
    mutationFn: accountServices.userLogoutApi,
  });

  const autoLogin = (request) => autoLoginMutation.mutateAsync(request);

  const userLogout = (request) => logoutMutation.mutateAsync(request);

  const getTransferToken = useCallback(
    async () => {
      const data = await queryClient.fetchQuery({
        queryKey: ["transferToken"],
        queryFn: () => accountServices.getTransferTokenApi(),
        staleTime: 0,
        gcTime: 0,
      });

      return data;
    },
    [queryClient],
  );

  const getLoggedInUser = useCallback(
    async (userLoginId) => {
      const data = await queryClient.fetchQuery({
        queryKey: ["loggedInUser", userLoginId],
        queryFn: () => accountServices.getLoggedInUserApi(userLoginId),
        staleTime: 0,
        gcTime: 0,
      });

      return data;
    },
    [queryClient],
  );


  return {
    autoLogin,
    userLogout,

    getTransferToken,
    getLoggedInUser,
  };
};

export default useAccount;
