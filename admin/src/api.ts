import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/login', { identifier: email, password });
  if (data.user.role !== 'admin') {
    throw new Error('Admin access only');
  }
  localStorage.setItem('admin_token', data.accessToken);
  localStorage.setItem('admin_refresh', data.refreshToken);
  return data.user;
}

export function logout() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_refresh');
}

export function isLoggedIn() {
  return !!localStorage.getItem('admin_token');
}
