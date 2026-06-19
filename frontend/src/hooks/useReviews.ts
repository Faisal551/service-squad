import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewsApi } from '../services/api/reviews.api';
import { CreateReviewRequest } from '../types/marketplace.types';

export function useReviews(providerId: string) {
  return useQuery({
    queryKey: ['reviews', providerId],
    queryFn: () => reviewsApi.getByProvider(providerId),
    enabled: !!providerId,
  });
}

export function useCreateReview(providerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReviewRequest) =>
      reviewsApi.create(providerId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews', providerId] });
      void queryClient.invalidateQueries({ queryKey: ['provider', providerId] });
      void queryClient.invalidateQueries({ queryKey: ['providers'] });
    },
  });
}
