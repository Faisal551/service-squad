export type UserRole = 'customer' | 'provider' | 'admin';

export interface User {
  _id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  phoneVerified?: boolean;
  emailVerified?: boolean;
  role: UserRole;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  password: string;
  email?: string;
  phone?: string;
  otp: string;
  avatar?: string;
}

export interface SendOtpRequest {
  phone?: string;
  email?: string;
}

export interface SendOtpResponse {
  message: string;
  devMode: boolean;
}

export interface VerifyPhoneRequest {
  phone: string;
  otp: string;
}

export interface UpdateProfileRequest {
  name?: string;
  avatar?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  path?: string;
  timestamp?: string;
}
