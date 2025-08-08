export const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api',
  getFullUrl: (endpoint: string) => `${API_CONFIG.BASE_URL}${endpoint}`
};
