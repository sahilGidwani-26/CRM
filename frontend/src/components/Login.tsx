// LoginPage.tsx
import React, { useState, useContext, useEffect } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext'; // Adjust path as needed

interface LoginPayload {
  email: string;
  password: string;
  subdomain: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    message: string;
    data: {
      token: string;
      user: {
        id: string;
        name: string;
        email: string;
        role: string;
      };
      tenant: {
        id: string;
        companyName: string;
        subdomain: string;
        logoUrl: string;
        status: string;
        modules: string[];
      };
    } | null;
    error: string | null;
  } | null;
  error: string | null;
}

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<LoginPayload>({
    email: '',
    password: '',
    subdomain: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const { setToken, setTenant } = useContext(AuthContext); // Assume AuthContext has setters

  // Prefill subdomain if available from AuthContext
  const { subdomain: contextSubdomain } = useContext(AuthContext);
  useEffect(() => {
    if (contextSubdomain) {
      setFormData((prev) => ({ ...prev, subdomain: contextSubdomain }));
    }
  }, [contextSubdomain]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'; // Vite-specific
    console.log('Form Data:', formData);
    console.log('API URL:', apiUrl);

    try {
      const response = await axios.post<LoginResponse>(
        `${apiUrl}/api/auth/login`,
        formData,
        { headers: { 'x-tenant-subdomain': formData.subdomain } } // Optional header
      );
      console.log('Response:', response.data);

      if (response.data.success && response.data.data?.success) {
        const innerData = response.data.data.data;
        if (innerData) {
          const { token, user, tenant } = innerData;
          localStorage.setItem('token', token);
          localStorage.setItem('tenantId', tenant.id);
          localStorage.setItem('userRole', user.role);
          // Update AuthContext if setters are available
          if (setToken) setToken(token);
          if (setTenant) setTenant(tenant);
          navigate('/dashboard');
        } else {
          setError('Invalid response data structure');
        }
      } else {
        setError(response.data.data?.error || response.data.error || 'Login failed');
      }
    } catch (err: any) {
      console.error('Login Error:', err.response?.data || err.message);
      setError(err.response?.data?.error || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <div className="md:w-[50%] w-full h-[100vh]">
        <img
          src="https://bundui-images.netlify.app/extra/image4.jpg"
          alt="Login Illustration"
          className="w-full h-full object-cover mb-20"
        />
      </div>
      <div className="w-full flex items-center justify-center bg-white">
        <div className="w-full max-w-md ml-20">
          <p className="text-3xl font-bold text-center mb-1">Welcome back</p>
          <p className="text-center mb-5 text-sm">Please sign in to your account</p>
          {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              type="text"
              name="subdomain"
              placeholder="Subdomain (e.g., newcompany)"
              value={formData.subdomain}
              onChange={handleInputChange}
              className="w-full px-6 py-1.5 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-6 py-1.5 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full px-4 py-1.5 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <p className="text-right text-sm">
              <a href="#" className="underline">Forgot your password?</a>
            </p>
            <button
              type="submit"
              className="w-full bg-black text-white py-1.5 rounded hover:bg-gray-900 transition disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <div className="my-6 flex items-center">
            <hr className="flex-grow border-t border-gray-300" />
            <span className="mx-4 text-gray-500 text-sm whitespace-nowrap">or continue with</span>
            <hr className="flex-grow border-t border-gray-300" />
          </div>
          <div className="flex gap-4 justify-center">
            <button className="flex items-center gap-2 border px-4 py-2 rounded hover:bg-gray-100 transition">
              <FcGoogle className="w-5 h-5" />
              Google
            </button>
            <button className="flex items-center gap-2 border px-4 py-2 rounded hover:bg-gray-100 transition">
              <FaGithub className="w-5 h-5" />
              GitHub
            </button>
          </div>
          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <a href="/register" className="text-black font-medium hover:underline">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;