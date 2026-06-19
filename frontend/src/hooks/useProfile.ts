import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '../services/api/users.api';
import {
  ChangePasswordRequest,
  UpdateProfileRequest,
} from '../types/auth.types';
import { useAuthContext } from '../context/AuthContext';

export function useProfile() {
  const { isAuthenticated, setUser } = useAuthContext();

  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const profile = await usersApi.getProfile();
      setUser(profile);
      return profile;
    },
    enabled: isAuthenticated,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { setUser } = useAuthContext();

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => usersApi.updateProfile(data),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(['profile'], user);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      usersApi.changePassword(data),
  });
}
