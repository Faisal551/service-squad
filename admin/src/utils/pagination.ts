import { api } from '../api';
import { DEFAULT_PAGE_SIZE, PaginatedResponse } from '../types/pagination';

export async function fetchPaginated<T>(
  endpoint: string,
  page: number,
  limit = DEFAULT_PAGE_SIZE,
  extraParams?: Record<string, string | number | undefined>,
): Promise<PaginatedResponse<T>> {
  const params: Record<string, string | number> = { page, limit };

  Object.entries(extraParams ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params[key] = value;
    }
  });

  const res = await api.get<PaginatedResponse<T>>(endpoint, { params });
  return res.data;
}
