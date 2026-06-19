import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { providersApi } from '../services/api/providers.api';
import { QueryProvidersRequest, CreateProviderRequest, Provider } from '../types/marketplace.types';
import { useAuthContext } from '../context/AuthContext';

export function useProviders(query?: QueryProvidersRequest) {
  return useQuery({
    queryKey: ['providers', query],
    queryFn: () => providersApi.getAll(query),
  });
}

export function useProvider(id: string) {
  return useQuery({
    queryKey: ['provider', id],
    queryFn: () => providersApi.getById(id),
    enabled: !!id,
  });
}

export function useMyProvider(enabled = true) {
  const { user } = useAuthContext();
  return useQuery({
    queryKey: ['my-provider'],
    queryFn: async (): Promise<Provider | null> => {
      try {
        return await providersApi.getMine();
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: enabled && !!user,
    retry: false,
  });
}

export function useCreateProvider() {
  const queryClient = useQueryClient();
  const { setUser, user } = useAuthContext();

  return useMutation({
    mutationFn: (data: CreateProviderRequest) => providersApi.create(data),
    onSuccess: (provider) => {
      queryClient.setQueryData(['my-provider'], provider);
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      if (user) {
        setUser({ ...user, role: 'provider' });
      }
    },
  });
}

export function useUpdateProvider() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CreateProviderRequest>) =>
      providersApi.updateMine(data),
    onSuccess: (provider) => {
      queryClient.setQueryData(['my-provider'], provider);
      void queryClient.invalidateQueries({ queryKey: ['providers'] });
    },
  });
}
