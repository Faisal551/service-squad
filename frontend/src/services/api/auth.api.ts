import {
  AuthResponse,
  AuthTokens,
  LoginRequest,
  RegisterRequest,
  SendOtpRequest,
  SendOtpResponse,
} from '../../types/auth.types';
import { API_ENDPOINTS } from '../../constants/api';
import { apiClient } from './client';

export const authApi = {
  sendOtp: async (data: SendOtpRequest): Promise<SendOtpResponse> => {
    const response = await apiClient.post<SendOtpResponse>(
      API_ENDPOINTS.AUTH.SEND_OTP,
      data,
    );
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REGISTER,
      data,
    );
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      data,
    );
    return response.data;
  },

  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await apiClient.post<AuthTokens>(
      API_ENDPOINTS.AUTH.REFRESH,
      { refreshToken },
    );
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },
};
