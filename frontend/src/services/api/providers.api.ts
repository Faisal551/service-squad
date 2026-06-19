import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants/api';
import {
  CreateProviderRequest,
  Provider,
  QueryProvidersRequest,
} from '../../types/marketplace.types';

export const providersApi = {
  getAll: async (query?: QueryProvidersRequest): Promise<Provider[]> => {
    const { data } = await apiClient.get<Provider[]>(API_ENDPOINTS.PROVIDERS, {
      params: query,
    });
    return data;
  },

  getById: async (id: string): Promise<Provider> => {
    const { data } = await apiClient.get<Provider>(
      `${API_ENDPOINTS.PROVIDERS}/${id}`,
    );
    return data;
  },

  getMine: async (): Promise<Provider> => {
    const { data } = await apiClient.get<Provider>(API_ENDPOINTS.PROVIDER_ME);
    return data;
  },

  create: async (payload: CreateProviderRequest): Promise<Provider> => {
    const { data } = await apiClient.post<Provider>(
      API_ENDPOINTS.PROVIDERS,
      payload,
    );
    return data;
  },

  updateMine: async (
    payload: Partial<CreateProviderRequest>,
  ): Promise<Provider> => {
    const { data } = await apiClient.patch<Provider>(
      `${API_ENDPOINTS.PROVIDERS}/me`,
      payload,
    );
    return data;
  },
};
