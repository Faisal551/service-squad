import {
  ChangePasswordRequest,
  UpdateProfileRequest,
  User,
  VerifyPhoneRequest,
} from '../../types/auth.types';
import { API_ENDPOINTS } from '../../constants/api';
import { apiClient } from './client';

export const usersApi = {
  getProfile: async (): Promise<User> => {
    const response = await apiClient.get<User>(API_ENDPOINTS.USERS.ME);
    return response.data;
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
    const response = await apiClient.patch<User>(API_ENDPOINTS.USERS.ME, data);
    return response.data;
  },

  verifyPhone: async (data: VerifyPhoneRequest): Promise<User> => {
    const response = await apiClient.patch<User>(
      API_ENDPOINTS.USERS.VERIFY_PHONE,
      data,
    );
    return response.data;
  },

  changePassword: async (
    data: ChangePasswordRequest,
  ): Promise<{ message: string }> => {
    const response = await apiClient.patch<{ message: string }>(
      API_ENDPOINTS.USERS.CHANGE_PASSWORD,
      data,
    );
    return response.data;
  },
};
