import {useState, useContext} from "react";
import {FcGoogle} from "react-icons/fc";
import {FaGithub} from "react-icons/fa";
import {useNavigate} from "react-router-dom";
import axios from "axios";
import {AuthContext} from "../contexts/AuthContext";
import {useDispatch} from "react-redux";
import {setAuth} from "../redux/authSlice";
import {toast} from "react-toastify";

interface LoginPayload {
  email: string;
  password: string;
}

interface Tenant {
  id: string;
  companyName: string;
  logoUrl?: string;
  status?: string;
  modules?: string[];
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  userType: "admin" | "employee";
  phone?: string;
  jobTitle?: string;
  department?: string;
}

interface LoginResponse {
  token: string;
  user: User;
  tenant: Tenant;
  message?: string;
}

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<LoginPayload>({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const {setToken, setTenant, setUserType} = useContext(AuthContext);
  const dispatch = useDispatch();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value});
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const apiUrl = import.meta.env.VITE_API_URL;

    try {
      const response = await axios.post<LoginResponse>(
        `${apiUrl}/api/auth/unified-login`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      console.log("Login: Response received", response.data.tenant);

      // Validate response data
      if (
        response.data?.token &&
        response.data?.user &&
        response.data?.tenant
      ) {
        const {token, user, tenant} = response.data;
        console.log("Login: Setting auth data", {
          token,
          tenant,
          userType: user.userType,
        });
        toast.success(response.data.message || "Login Successful");
        // Update AuthContext
        setToken(token);
        setTenant(tenant);
        setUserType(user.userType);

        // Update Redux store
        dispatch(
          setAuth({token, tenantId: tenant.id, userType: user.userType})
        );

        // Update localStorage
        const loginData = {data: {token, user, tenant}};
        localStorage.setItem("loginData", JSON.stringify(loginData));
        localStorage.setItem("token", token);
        localStorage.setItem("tenant", JSON.stringify(tenant));
        localStorage.setItem("userType", user.userType);

        console.log("Login: Navigating to /dashboard");
        navigate("/dashboard", {replace: true});
      } else {
        toast.error(response.data.message || "Login Failed");
        console.log("Login: Invalid response structure", response.data);
        setError("Invalid login response");
      }
    } catch (err: any) {
      console.error("Login: Error", err.response?.data || err.message);
      toast.error(
        err.response?.data?.message || "An error occurred during login"
      );
      setError(err.response?.data?.message || "An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">
          Sign in to InduxCRM
        </h2>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <input
            type="email"
            name="email"
            placeholder="Email"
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
            <a
              href="#"
              className="underline"
            >
              Forgot your password?
            </a>
          </p>
          <button
            type="submit"
            className="w-full bg-black text-white py-1.5 rounded hover:bg-gray-900 transition disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <div className="my-6 flex items-center">
          <hr className="flex-grow border-t border-gray-300" />
          <span className="mx-4 text-gray-500 text-sm whitespace-nowrap">
            or continue with
          </span>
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
          Don't have an account?{" "}
          <a
            href="/register"
            className="text-black font-medium hover:underline"
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
