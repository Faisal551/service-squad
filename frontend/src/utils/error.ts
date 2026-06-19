import { ApiError } from '../types/auth.types';

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object' && 'response' in error) {
    const apiError = (error as { response?: { data?: ApiError } }).response?.data;

    if (apiError?.message) {
      return Array.isArray(apiError.message)
        ? apiError.message.join(', ')
        : apiError.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
