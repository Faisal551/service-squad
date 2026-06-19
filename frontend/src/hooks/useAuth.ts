import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthContext } from '../context/AuthContext';
import { LoginRequest, RegisterRequest } from '../types/auth.types';
import { getErrorMessage } from '../utils/error';

export function useAuth() {
  const auth = useAuthContext();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => auth.login(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const registerMutation = useMutation({
    mutationFn: (params: { data: RegisterRequest; becomeProvider?: boolean }) =>
      auth.register(params.data, { becomeProvider: params.becomeProvider }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => auth.logout(),
    onSuccess: () => {
      queryClient.clear();
    },
  });

  return {
    ...auth,
    login: loginMutation.mutateAsync,
    register: (data: RegisterRequest, options?: { becomeProvider?: boolean }) =>
      registerMutation.mutateAsync({ data, becomeProvider: options?.becomeProvider }),
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    loginError: loginMutation.error
      ? getErrorMessage(loginMutation.error)
      : null,
    registerError: registerMutation.error
      ? getErrorMessage(registerMutation.error)
      : null,
  };
}
