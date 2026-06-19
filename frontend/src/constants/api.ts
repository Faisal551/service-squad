export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000',
  TIMEOUT: 15000,
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: '/auth/send-otp',
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
  USERS: {
    ME: '/users/me',
    VERIFY_PHONE: '/users/verify-phone',
    CHANGE_PASSWORD: '/users/change-password',
  },
  CATEGORIES: '/categories',
  PROVIDERS: '/providers',
  PROVIDER_ME: '/providers/me/profile',
  REVIEWS: (providerId: string) => `/providers/${providerId}/reviews`,
  REVIEW: (id: string) => `/reviews/${id}`,
} as const;
