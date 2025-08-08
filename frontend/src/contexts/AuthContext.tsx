import { createContext, useState, useEffect, type ReactNode } from 'react';
import axios from 'axios';

interface Tenant {
  id: string;
  companyName: string;
  logoUrl?: string;
  status?: string;
  modules?: string[];
  primaryColor?: string;
  secondaryColor?: string;
}

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  tenant: Tenant | null;
  setTenant: (tenant: Tenant | null) => void;
}

export const AuthContext = createContext<AuthContextType>({
  token: null,
  setToken: () => {},
  tenant: null,
  setTenant: () => {},
});

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [tenant, setTenant] = useState<Tenant | null>(() => {
    const tenantData = localStorage.getItem('tenant');
    return tenantData ? JSON.parse(tenantData) : null;
  });

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      // If tenant is already set from login, no need to fetch
      if (!tenant) {
        const fetchTenant = async () => {
          try {
            const tenantId = localStorage.getItem('tenantId');
            if (!tenantId) {
              throw new Error('No tenantId found in localStorage');
            }
            const response = await axios.get<{ success: boolean; data: Tenant } | { tenant: Tenant }>(
              `${apiUrl}/api/tenants/me`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  'x-tenant-id': tenantId,
                },
              }
            );
            let tenantData: Tenant;
            if ('success' in response.data && response.data.success && response.data.data) {
              tenantData = response.data.data;
            } else if ('tenant' in response.data) {
              tenantData = response.data.tenant;
            } else {
              throw new Error('No tenant data returned');
            }
            setTenant(tenantData);
            localStorage.setItem('tenant', JSON.stringify(tenantData));
          } catch (error: any) {
            console.error('Failed to fetch tenant:', error.response?.data || error.message);
            // Don't clear token unless critical (e.g., unauthorized)
            if (error.response?.status === 401 || error.response?.status === 403) {
              setToken(null);
              setTenant(null);
              localStorage.removeItem('token');
              localStorage.removeItem('tenantId');
              localStorage.removeItem('tenant');
            }
          }
        };
        fetchTenant();
      }
    } else {
      setTenant(null);
      localStorage.removeItem('token');
      localStorage.removeItem('tenantId');
      localStorage.removeItem('tenant');
    }
  }, [token, apiUrl]);

  return (
    <AuthContext.Provider value={{ token, setToken, tenant, setTenant }}>
      {children}
    </AuthContext.Provider>
  );
};