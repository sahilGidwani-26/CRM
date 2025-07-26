// Register.tsx
import React, { useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface RegisterPayload {
  companyName: string;
  subdomain: string;
  subscriptionPlanId: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  billingCycle: string;
}

interface SubscriptionPlan {
  _id: string;
  name: string;
}

interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      jobTitle: string;
      department: string;
    };
    tenant: {
      id: string;
      companyName: string;
      subdomain: string;
      logoUrl: string;
      modules: string[];
    };
  } | null;
  error: string | null;
}

const Register: React.FC = () => {
  const [formData, setFormData] = useState<RegisterPayload>({
    companyName: '',
    subdomain: '',
    subscriptionPlanId: '',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    billingCycle: 'monthly',
  });
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  // Fetch subscription plans
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axios.get<SubscriptionPlan[]>(
          `${import.meta.env.VITE_API_URL}/api/superadmin/subscription-plan`
        );
        console.log('API Response:', response.data);
        if (Array.isArray(response.data)) {
          setPlans(
            response.data.map((plan) => ({
              _id: plan._id,
              name: plan.name,
            }))
          );
        } else {
          setError('Unexpected API response format for plans');
          console.error('Unexpected response:', response.data);
        }
      } catch (err) {
        setError('Failed to load subscription plans');
        console.error('Fetch error:', err);
      }
    };
    fetchPlans();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    console.log('Submitting form data:', formData); // Debug log

    try {
      const response = await axios.post<RegisterResponse>(
        `${import.meta.env.VITE_API_URL}/api/tenants/register-tenant`,
        formData
      );

      if (response.data.success) {
        localStorage.setItem('token', response.data.data!.token);
        localStorage.setItem('tenantId', response.data.data!.tenant.id);
        localStorage.setItem('userRole', response.data.data!.user.role);
        navigate('/dashboard');
      } else {
        setError(response.data.error || 'Registration failed');
      }
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('Subdomain already taken. Please choose another.');
      } else if (err.response?.status === 400) {
        setError('Invalid input data. Please check your details.');
      } else {
        setError('An error occurred. Please try again.');
      }
      console.error('Submission error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <div className="md:w-[50%] w-full h-[100vh]">
        <img
          src="https://bundui-images.netlify.app/extra/image4.jpg"
          alt="Register Illustration"
          className="w-full h-full object-cover mb-20"
        />
      </div>
      <div className="md:w-[50%] w-full flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-md ml-20">
          <h2 className="text-3xl font-bold text-center mb-6">Create New Account</h2>
          {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              type="text"
              name="companyName"
              placeholder="Company Name"
              value={formData.companyName}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="text"
              name="subdomain"
              placeholder="Subdomain (e.g., induxit)"
              value={formData.subdomain}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="text"
              name="adminName"
              placeholder="Admin Name"
              value={formData.adminName}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="email"
              name="adminEmail"
              placeholder="Admin Email Address"
              value={formData.adminEmail}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="password"
              name="adminPassword"
              placeholder="Admin Password"
              value={formData.adminPassword}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <select
              name="billingCycle"
              value={formData.billingCycle}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            >
              <option key="1" value="">Select Billing Cycle</option>
              <option key="2" value="monthly">Monthly</option>
              <option key="3" value="quarterly">Quarterly</option>
              <option key="4" value="half-yearly">Half-Yearly</option>
              <option key="5" value="yearly">Yearly</option>
            </select>
            <select
              name="subscriptionPlanId"
              value={formData.subscriptionPlanId}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-black"
              required
            >
              <option value="">Select a plan</option>
              {plans.length > 0 ? (
                plans.map((plan) => (
                  <option key={plan._id} value={plan._id}>
                    {plan.name}
                  </option>
                ))
              ) : (
                <option disabled>Loading plans...</option>
              )}
            </select>
            <button
              type="submit"
              className="w-full bg-black text-white py-2 rounded hover:bg-gray-900 transition disabled:opacity-50"
              disabled={loading || !plans.length || !formData.subscriptionPlanId}
            >
              {loading ? 'Registering...' : 'Register'}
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
            Already have an account?{' '}
            <a href="/login" className="text-black font-medium hover:underline">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;