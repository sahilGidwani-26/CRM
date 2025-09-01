import { createContext, useState, useEffect, type ReactNode, useRef } from 'react';
import { type Tenant } from '@/types/tenant';

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  tenant: Tenant | null;
  setTenant: (tenant: Tenant | null) => void;
  userType: 'admin' | 'employee' | null;
  setUserType: (userType: 'admin' | 'employee' | null) => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  token: null,
  setToken: () => {},
  tenant: null,
  setTenant: () => {},
  userType: null,
  setUserType: () => {},
  isLoading: true,
});

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [token, setToken] = useState<string | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [userType, setUserType] = useState<'admin' | 'employee' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  //create a ref to track if this is the initial component mount
  const isInitialMount = useRef(true);
  useEffect(() => {
    // Initialize from localStorage
    const loginData = localStorage.getItem('loginData');
    if (loginData) {
      try {
        const parsed = JSON.parse(loginData);
        if (parsed?.data?.token && parsed?.data?.user && parsed?.data?.tenant) {
          console.log('AuthContext: Initializing from loginData', parsed.data);
          setToken(parsed.data.token);
          setTenant(parsed.data.tenant);
          setUserType(parsed.data.user.userType);
          // Ensure localStorage is consistent
          // localStorage.setItem('token', parsed.data.token);
          // localStorage.setItem('tenant', JSON.stringify(parsed.data.tenant));
          // localStorage.setItem('userType', parsed.data.user.userType);
        } else {
          console.log('AuthContext: Invalid loginData structure, clearing');
          // localStorage.removeItem('loginData');
          // localStorage.removeItem('token');
          // localStorage.removeItem('tenant');
          // localStorage.removeItem('userType');
          localStorage.clear();
        }
      } catch (error) {
        console.error('AuthContext: Failed to parse loginData', error);
        // localStorage.removeItem('loginData');
        // localStorage.removeItem('token');
        // localStorage.removeItem('tenant');
        // localStorage.removeItem('userType');
        localStorage.clear();
      }
    } else {
      console.log('AuthContext: No loginData found');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Sync localStorage when state changes
    if(isInitialMount.current){
      isInitialMount.current = false;
      return;
    }
    if (token && tenant && userType) {
      console.log('AuthContext: Syncing localStorage with state');
      const loginData ={
        data: {
          token,
          tenant,
          user: { userType },
        },
      };
      // localStorage.setItem('token', token);
      // localStorage.setItem('tenant', JSON.stringify(tenant));
      // localStorage.setItem('userType', userType);
      // localStorage.setItem('loginData', JSON.stringify({
      //   data: {
      //     token,
      //     tenant,
      //     user: { userType },
      //   },
      // }));
      localStorage.setItem('loginData', JSON.stringify(loginData));
    }else{
      console.log('AuthContext: Clearing local storage due to missing auth state');
      localStorage.removeItem('loginData')
    }
    // } else if (!token) {
    //   console.log('AuthContext: No token, ensuring localStorage is clear');
    //   localStorage.removeItem('token');
    //   localStorage.removeItem('tenant');
    //   localStorage.removeItem('userType');
    //   localStorage.removeItem('loginData');
    // }
  }, [token, tenant, userType]);

  return (
    <AuthContext.Provider value={{ token, setToken, tenant, setTenant, userType, setUserType, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};