import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants/api';
import { CreateReviewRequest, Review } from '../../types/marketplace.types';

export const reviewsApi = {
  getByProvider: async (providerId: string): Promise<Review[]> => {
    const { data } = await apiClient.get<Review[]>(
      API_ENDPOINTS.REVIEWS(providerId),
    );
    return data;
  },

  create: async (
    providerId: string,
    payload: CreateReviewRequest,
  ): Promise<Review> => {
    const { data } = await apiClient.post<Review>(
      API_ENDPOINTS.REVIEWS(providerId),
      payload,
    );
    return data;
  },

  update: async (
    id: string,
    payload: Partial<CreateReviewRequest>,
  ): Promise<Review> => {
    const { data } = await apiClient.patch<Review>(
      API_ENDPOINTS.REVIEW(id),
      payload,
    );
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.REVIEW(id));
  },
};
