import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants/api';
import { Category } from '../../types/marketplace.types';

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const { data } = await apiClient.get<Category[]>(API_ENDPOINTS.CATEGORIES);
    return data;
  },
};
