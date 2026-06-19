import axios from 'axios';

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(err)) {
    const message = err.response?.data?.message;
    if (Array.isArray(message)) {
      return message.join('. ');
    }
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
    if (err.response?.status === 401) {
      return 'Session expired. Please sign in again.';
    }
    if (err.response?.status === 403) {
      return 'You do not have permission for this action.';
    }
    if (err.response?.status === 404) {
      return 'The requested item was not found.';
    }
    if (!err.response) {
      return 'Cannot reach server. Check your connection and API URL.';
    }
    return fallback;
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return fallback;
}
