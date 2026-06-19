import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authApi } from '../services/api/auth.api';
import {
  clearAuthStorage,
  getAccessToken,
  getUser,
  saveTokens,
  saveUser,
} from '../services/storage/tokenStorage';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types/auth.types';
import { getErrorMessage } from '../utils/error';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  postRegisterIntent: 'provider-onboarding' | null;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest, options?: { becomeProvider?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  clearPostRegisterIntent: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function persistAuth(response: AuthResponse): Promise<void> {
  await saveTokens(response.accessToken, response.refreshToken);
  await saveUser(response.user);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [postRegisterIntent, setPostRegisterIntent] = useState<
    'provider-onboarding' | null
  >(null);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [token, storedUser] = await Promise.all([
          getAccessToken(),
          getUser(),
        ]);

        if (token && storedUser) {
          setUserState(storedUser);
        }
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, []);

  const setUser = useCallback((updatedUser: User) => {
    setUserState(updatedUser);
    void saveUser(updatedUser);
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const response = await authApi.login(data);
    await persistAuth(response);
    setUserState(response.user);
  }, []);

  const register = useCallback(async (data: RegisterRequest, options?: { becomeProvider?: boolean }) => {
    const response = await authApi.register(data);
    await persistAuth(response);
    setUserState(response.user);
    if (options?.becomeProvider) {
      setPostRegisterIntent('provider-onboarding');
    }
  }, []);

  const clearPostRegisterIntent = useCallback(() => {
    setPostRegisterIntent(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.warn('Logout API failed:', getErrorMessage(error));
    } finally {
      await clearAuthStorage();
      setUserState(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      postRegisterIntent,
      login,
      register,
      logout,
      setUser,
      clearPostRegisterIntent,
    }),
    [user, isLoading, postRegisterIntent, login, register, logout, setUser, clearPostRegisterIntent],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }

  return context;
}
