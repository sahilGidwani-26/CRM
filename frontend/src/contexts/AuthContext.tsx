// AuthContext.tsx
import { createContext, useState, useEffect, type ReactNode } from 'react';
import axios from 'axios';

interface Tenant {
  id: string;
  companyName: string;
  subdomain: string;
  logoUrl?: string;
  status?: string;
  modules?: string[];
  primaryColor?: string;
  secondaryColor?: string;
}

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  subdomain: string;
  tenant: Tenant | null;
  setTenant: (tenant: Tenant | null) => void;
}

export const AuthContext = createContext<AuthContextType>({
  token: null,
  setToken: () => {},
  subdomain: '',
  tenant: null,
  setTenant: () => {},
});

interface AuthProviderProps {
  children: ReactNode;
  subdomain: string;
}

export const AuthProvider = ({ children, subdomain }: AuthProviderProps) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [tenant, setTenant] = useState<Tenant | null>(null);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      const fetchTenant = async () => {
        try {
          const response = await axios.get<{ tenant: Tenant }>(`${apiUrl}/api/tenants/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'x-tenant-subdomain': subdomain,
            },
          });
          // Handle the response structure { tenant }
          if (response.data.tenant) {
            setTenant(response.data.tenant);
          } else {
            throw new Error('No tenant data returned');
          }
        } catch (error: any) {
          console.error('Failed to fetch tenant:', error.response?.data || error.message);
          setToken(null);
          setTenant(null);
          localStorage.removeItem('token');
        }
      };
      fetchTenant();
    } else {
      localStorage.removeItem('token');
      setTenant(null);
    }
  }, [token, subdomain, apiUrl]);

  return (
    <AuthContext.Provider value={{ token, setToken, subdomain, tenant, setTenant }}>
      {children}
    </AuthContext.Provider>
  );
};