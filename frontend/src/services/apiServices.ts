import axios from 'axios';
import type { AxiosRequestConfig, Method } from 'axios';

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const tenantId = localStorage.getItem('tenantId');

  // Only add headers for non-login requests
  if (token && config.url !== '/auth/unified-login') {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (tenantId && config.url !== '/auth/unified-login') {
    config.headers['x-tenant-id'] = tenantId;
  }

  return config;
});

export async function apiService<T>(
  method: Method,
  endpoint: string,
  payload?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await API.request<T>({
    url: endpoint,
    method,
    data: payload,
    ...config,
  });
  return response.data;
}

export default API;