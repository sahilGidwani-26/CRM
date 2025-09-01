"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent, type ReactNode, useContext } from "react";
import axios from "axios";
import {
  Bell, Calendar, Edit, Mail, MapPin, Phone,
  User, Briefcase, Award, Shield, Eye, EyeOff, X, LogIn, UserCog
} from "lucide-react";
import { AuthContext } from "../contexts/AuthContext";
const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  CEO: "CEO",
  DIRECTOR: "DIRECTOR",
  SALES_DIRECTOR: "SALES_DIRECTOR",
  SALES_TEAM_LEADER: "SALES_TEAM_LEADER",
  SALES_TEAM_MEMBER: "SALES_TEAM_MEMBER",
  TELECALLER: "TELECALLER",
  BUYER: "BUYER",
} as const;

type Role = typeof ROLES[keyof typeof ROLES] | string;

type Activity = {
  action: string;
  details?: string;
  createdAt: string | Date;
};

type PersonalInfoState = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

type NotificationsState = { [key: string]: boolean };

type PasswordState = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type ShowPasswordState = { current: boolean; new: boolean; confirm: boolean };

type ErrorMap = { [key: string]: string };

type DisplayItem = {
  icon?: ReactNode;
  label: string;
  value: string;
  field?: keyof PersonalInfoState | "joinedDate";
  editable?: boolean;
};

type FormattedUserData = {
  personalInfo: DisplayItem[];
  workInfo: { label: string; value: string }[];
  skills: string[];
  notifications: NotificationsState;
};

type LoginUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: Role;
  createdAt?: string;
};

function ProfilePage() {
  // Load current user from localStorage loginData
  const [currentUser, setCurrentUser] = useState<LoginUser | null>(null);
  const auth = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");
  const [userData, setUserData] = useState<FormattedUserData | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [personalInfo, setPersonalInfo] = useState<PersonalInfoState>({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [, setNotifications] = useState<NotificationsState>({});
  const [passwordData, setPasswordData] = useState<PasswordState>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState<ShowPasswordState>({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState<ErrorMap>({});
  const [personalInfoErrors, setPersonalInfoErrors] = useState<ErrorMap>({});
  const [formSubmissionStatus, setFormSubmissionStatus] = useState({
    message: "",
    type: "",
  });
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const activitiesPerPage = 7;

  // Base API URL for all requests
  const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || "";

  // Initialize user from localStorage
  useEffect(() => {
    try {
      const loginDataStr = localStorage.getItem("loginData");
      let mappedFromStorage: LoginUser | null = null;
      if (loginDataStr) {
        const parsed = JSON.parse(loginDataStr);
        const rawUser = parsed?.data?.user as any;
        if (rawUser) {
          const ensuredId = rawUser._id || rawUser.id || 'self';
          mappedFromStorage = {
            _id: ensuredId,
            name: rawUser.name || 'User',
            email: rawUser.email || '',
            phone: rawUser.phone,
            address: rawUser.address,
            role: rawUser.role || rawUser.userType || 'USER',
            createdAt: rawUser.createdAt,
          } as LoginUser;
        }
      }

      if (mappedFromStorage) {
        setCurrentUser(mappedFromStorage);
        // If we only have local info, prefill a minimal profile immediately
        setUserData(prev => prev ?? {
          personalInfo: [
            { icon: <User className="h-5 w-5 text-primary/70" />, label: 'Full Name', value: mappedFromStorage.name, field: 'name' },
            { icon: <Mail className="h-5 w-5 text-primary/70" />, label: 'Email', value: mappedFromStorage.email || '', field: 'email' },
            { icon: <Phone className="h-5 w-5 text-primary/70" />, label: 'Phone Number', value: mappedFromStorage.phone || '', field: 'phone' },
            { icon: <MapPin className="h-5 w-5 text-primary/70" />, label: 'Address', value: mappedFromStorage.address || '', field: 'address' },
            { icon: <Calendar className="h-5 w-5 text-primary/70" />, label: 'Joined Date', value: mappedFromStorage.createdAt ? new Date(mappedFromStorage.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A', field: 'joinedDate', editable: false },
          ],
          workInfo: [
            { label: 'Department', value: getDepartmentByRole(mappedFromStorage.role) },
            { label: 'Position', value: String(mappedFromStorage.role) },
            { label: 'Employee ID', value: mappedFromStorage._id },
            { label: 'Reports To', value: getReportsToByRole(mappedFromStorage.role) },
          ],
          skills: getSkillsByRole(mappedFromStorage.role),
          notifications: { salesReports: true, newLeads: true, projectUpdates: true, teamMessages: true },
        });
        // Do not early-return; the fetch effect will try to enhance this data and fallback if APIs are missing
        setIsLoading(false);
        return;
      }

      // No valid user found
      setIsLoading(false);
    } catch (e) {
      setIsLoading(false);
    }
  }, [auth?.userType]);

  useEffect(() => {
    if (currentUser && currentUser._id) {
      const fetchUserData = async () => {
        setIsLoading(true);
        try {
          const token = localStorage.getItem("token");
          const headers = { Authorization: `Bearer ${token}` };
          // Fetch user data
          const userResponse = await axios.get(`${API_BASE_URL}/api/auth/users/${currentUser._id}`, {
            headers,
          });
          const fetchedUser: LoginUser = userResponse.data;

          // Fetch activities
          const activitiesResponse = await axios.get(
            `${API_BASE_URL}/api/auth/users/${currentUser._id}/activities`,
            { headers }
          );
          setActivities(activitiesResponse.data as Activity[]);

          // Fetch recent searches for buyers
          let fetchedTopCities: string[] = [];
          if (currentUser.role === ROLES.BUYER) {
            try {
              const searchesResponse = await axios.get(`${API_BASE_URL}/api/recent/`, {
                headers,
              });
              const searches = searchesResponse.data as { resentsearch: string }[];
              // Extract and count cities
              const cities = searches
                .map((search: { resentsearch: string }) => {
                  const match = search.resentsearch.match(/in\s+(.+)/i);
                  return match ? match[1].trim().toLowerCase().replace(/\(.*\)/, '').trim() : null;
                })
                .filter((city): city is string => Boolean(city));
              const cityCounts = cities.reduce((acc: Record<string, number>, city: string) => {
                acc[city] = (acc[city] || 0) + 1;
                return acc;
              }, {} as Record<string, number>);
              fetchedTopCities = Object.entries(cityCounts)
                .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
                .slice(0, 5)
                .map(([city]) => city.charAt(0).toUpperCase() + city.slice(1));
            } catch (error: any) {
              console.error("Error fetching recent searches:", error?.response?.data || error?.message);
              setFormSubmissionStatus({
                message: "Failed to fetch recent searches",
                type: "error",
              });
            }
          }

          const formattedUserData: FormattedUserData = {
            personalInfo: [
              { icon: <User className="h-5 w-5 text-primary/70" />, label: "Full Name", value: fetchedUser.name, field: "name" },
              { icon: <Mail className="h-5 w-5 text-primary/70" />, label: "Email", value: fetchedUser.email, field: "email" },
              { icon: <Phone className="h-5 w-5 text-primary/70" />, label: "Phone Number", value: fetchedUser.phone || "", field: "phone" },
              { icon: <MapPin className="h-5 w-5 text-primary/70" />, label: "Address", value: fetchedUser.address || "", field: "address" },
              { icon: <Calendar className="h-5 w-5 text-primary/70" />, label: "Joined Date", value: fetchedUser.createdAt ? new Date(fetchedUser.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A', field: "joinedDate", editable: false },
            ],
            workInfo: [
              { label: "Department", value: getDepartmentByRole(fetchedUser.role) },
              { label: "Position", value: String(fetchedUser.role) },
              { label: "Employee ID", value: fetchedUser._id },
              { label: "Reports To", value: getReportsToByRole(fetchedUser.role) },
            ],
            skills: currentUser.role === ROLES.BUYER ? fetchedTopCities : getSkillsByRole(fetchedUser.role),
            notifications: currentUser.role === ROLES.BUYER
              ? {
                  priceDrops: true,
                  newListings: true,
                  savedProperties: true,
                  promotionalOffers: false,
                }
              : {
                  salesReports: true,
                  newLeads: true,
                  projectUpdates: true,
                  teamMessages: true,
                },
          };

          setUserData(formattedUserData);
          setPersonalInfo({
            name: fetchedUser.name || "",
            email: fetchedUser.email || "",
            phone: fetchedUser.phone || "",
            address: fetchedUser.address || "",
          });
          setNotifications(formattedUserData.notifications);
        } catch (error: any) {
          // Fallback: build profile from currentUser when API endpoints are unavailable
          const fallback: FormattedUserData = {
            personalInfo: [
              { icon: <User className="h-5 w-5 text-primary/70" />, label: "Full Name", value: currentUser.name, field: "name" },
              { icon: <Mail className="h-5 w-5 text-primary/70" />, label: "Email", value: currentUser.email, field: "email" },
              { icon: <Phone className="h-5 w-5 text-primary/70" />, label: "Phone Number", value: currentUser.phone || "", field: "phone" },
              { icon: <MapPin className="h-5 w-5 text-primary/70" />, label: "Address", value: currentUser.address || "", field: "address" },
              { icon: <Calendar className="h-5 w-5 text-primary/70" />, label: "Joined Date", value: currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A', field: "joinedDate", editable: false },
            ],
            workInfo: [
              { label: "Department", value: getDepartmentByRole(currentUser.role) },
              { label: "Position", value: String(currentUser.role) },
              { label: "Employee ID", value: currentUser._id },
              { label: "Reports To", value: getReportsToByRole(currentUser.role) },
            ],
            skills: getSkillsByRole(currentUser.role),
            notifications: {
              salesReports: true,
              newLeads: true,
              projectUpdates: true,
              teamMessages: true,
            },
          };
          setUserData(fallback);
          setPersonalInfo({
            name: currentUser.name || "",
            email: currentUser.email || "",
            phone: currentUser.phone || "",
            address: currentUser.address || "",
          });
          setActivities([]);

          setFormSubmissionStatus({
            message: error?.response?.data?.message || "Using local profile data",
            type: "error",
          });
        } finally {
          setIsLoading(false);
        }
      };
      fetchUserData();
    }
  }, [currentUser, API_BASE_URL]);

  useEffect(() => {
    if (formSubmissionStatus.message) {
      const timer = setTimeout(() => {
        setFormSubmissionStatus({ message: "", type: "" });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [formSubmissionStatus.message]);

  function getDepartmentByRole(role: Role): string {
    switch (role) {
      case ROLES.SUPER_ADMIN:
      case ROLES.ADMIN:
        return "Administration";
      case ROLES.CEO:
        return "Executive";
      case ROLES.DIRECTOR:
        return "Management";
      case ROLES.SALES_DIRECTOR:
      case ROLES.SALES_TEAM_LEADER:
      case ROLES.SALES_TEAM_MEMBER:
        return "Sales";
      case ROLES.TELECALLER:
        return "Marketing";
      case ROLES.BUYER:
        return "Client";
      default:
        return "General";
    }
  }

  function getReportsToByRole(role: Role): string {
    switch (role) {
      case ROLES.SUPER_ADMIN:
      case ROLES.CEO:
        return "Board of Directors";
      case ROLES.ADMIN:
        return "CEO";
      case ROLES.DIRECTOR:
        return "CEO";
      case ROLES.SALES_DIRECTOR:
        return "Director";
      case ROLES.SALES_TEAM_LEADER:
        return "Sales Director";
      case ROLES.SALES_TEAM_MEMBER:
        return "Sales Team Leader";
      case ROLES.TELECALLER:
        return "Sales Team Leader";
      case ROLES.BUYER:
        return "N/A";
      default:
        return "Manager";
    }
  }

  function getSkillsByRole(role: Role): string[] {
    switch (role) {
      case ROLES.SUPER_ADMIN:
      case ROLES.ADMIN:
        return ["Leadership", "Management", "Administration", "Strategy", "Communication"];
      case ROLES.CEO:
        return ["Executive Leadership", "Strategic Planning", "Vision", "Management", "Business Development"];
      case ROLES.DIRECTOR:
        return ["Department Management", "Leadership", "Strategy", "Budgeting", "Team Development"];
      case ROLES.SALES_DIRECTOR:
        return ["Sales Leadership", "Strategy", "Market Analysis", "Team Management", "Revenue Growth"];
      case ROLES.SALES_TEAM_LEADER:
        return ["Team Leadership", "Sales Strategy", "Coaching", "Performance Management", "Client Relationships"];
      case ROLES.SALES_TEAM_MEMBER:
        return ["Sales", "Negotiation", "Client Communication", "Product Knowledge", "Closing"];
      case ROLES.TELECALLER:
        return ["Cold Calling", "Lead Generation", "Customer Service", "Communication", "CRM Software"];
      default:
        return ["Communication", "Teamwork", "Problem Solving", "Organization", "Time Management"];
    }
  }

  function getActivityIcon(action: string) {
    switch (action) {
      case "Logged in":
        return <LogIn className="h-5 w-5" />;
      case "Updated your profile":
        return <UserCog className="h-5 w-5" />;
      case "Changed password":
        return <Shield className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  }

  const tabs = [
    { id: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    { id: "activity", label: "Activity", icon: <Bell className="h-4 w-4" /> },
  ];

  const handlePersonalInfoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPersonalInfo(prev => ({ ...prev, [name]: value } as PersonalInfoState));
    if (value.trim() !== "") {
      setPersonalInfoErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validatePersonalInfo = () => {
    const errors: ErrorMap = {};
    if (!personalInfo.name || personalInfo.name.trim() === "") {
      errors.name = "Full name is required";
    }
    if (!personalInfo.email || personalInfo.email.trim() === "") {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(personalInfo.email)) {
      errors.email = "Email is invalid";
    }
    if (!personalInfo.phone || personalInfo.phone.trim() === "") {
      errors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(personalInfo.phone)) {
      errors.phone = "Phone number must be exactly 10 digits";
    }
    setPersonalInfoErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEditProfileSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validatePersonalInfo() && currentUser) {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.put(
          `${API_BASE_URL}/api/auth/users/${currentUser._id}`,
          personalInfo,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const updatedUser = response.data.updatedUser as LoginUser;
        setUserData(prevData => ({
          ...(prevData as FormattedUserData),
          personalInfo: (prevData as FormattedUserData).personalInfo.map(item => ({
            ...item,
            value: item.field === "joinedDate" ? item.value : (updatedUser as any)[item.field as string] || item.value,
          })),
        }));
        // Refetch activities
        const activitiesResponse = await axios.get(`${API_BASE_URL}/api/auth/users/${currentUser._id}/activities`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setActivities(activitiesResponse.data as Activity[]);
        setFormSubmissionStatus({
          message: response.data.message,
          type: "success",
        });
        setIsEditProfileModalOpen(false);
      } catch (error: any) {
        setFormSubmissionStatus({
          message: error?.response?.data?.message || "Failed to update profile",
          type: "error",
        });
      }
    }
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    if (value.trim() !== "") {
      setPasswordErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  // Toggle password visibility for current/new/confirm fields
  const handleTogglePasswordVisibility = (field: keyof ShowPasswordState) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validatePasswordForm = () => {
    const errors: ErrorMap = {};
    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }
    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    }
    if (!passwordData.confirmPassword) {
      errors.confirmPassword = "Please confirm your new password";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChangePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validatePasswordForm() && currentUser) {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.post(
          `${API_BASE_URL}/api/auth/change-password`,
          {
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // Refetch activities
        const activitiesResponse = await axios.get(`${API_BASE_URL}/api/auth/users/${currentUser._id}/activities`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setActivities(activitiesResponse.data as Activity[]);
        setFormSubmissionStatus({
          message: response.data.message,
          type: "success",
        });
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setIsChangePasswordModalOpen(false);
      } catch (error: any) {
        setFormSubmissionStatus({
          message: error?.response?.data?.message || "Failed to change password",
          type: "error",
        });
      }
    }
  };

  // Remove unused handlers to satisfy linter
  // const handleNotificationChange = (e: ChangeEvent<HTMLInputElement>) => {
  //   const { name, checked } = e.target;
  //   setNotifications(prev => ({ ...prev, [name]: checked }));
  // };

  // const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
  //   e.preventDefault();
  //   try {
  //     setUserData(prev => (prev ? { ...prev, notifications } : prev));
  //     setFormSubmissionStatus({
  //       message: "Settings saved successfully",
  //       type: "success",
  //     });
  //   } catch (error) {
  //     setFormSubmissionStatus({
  //       message: "Failed to save settings",
  //       type: "error",
  //     });
  //   }
  // };

  // const handleViewAllActivity = () => {
  //   alert("This would navigate to a full activity history page.");
  // };

  // Pagination logic
  const indexOfLastActivity = currentPage * activitiesPerPage;
  const indexOfFirstActivity = indexOfLastActivity - activitiesPerPage;
  const currentActivities = activities.slice(indexOfFirstActivity, indexOfLastActivity);
  const totalPages = Math.ceil(activities.length / activitiesPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-gray-200 h-10 w-10"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-2 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-2 bg-gray-200 rounded"></div>
              <div className="h-2 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
        <p className="mt-4 text-gray-500">Loading profile...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <h2 className="text-xl font-semibold text-gray-800">You're not signed in</h2>
        <p className="mt-2 text-gray-600">Please sign in to view your profile.</p>
        <a href="/login" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Go to Login</a>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-gray-200 h-10 w-10"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-2 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-2 bg-gray-200 rounded"></div>
              <div className="h-2 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
        <p className="mt-4 text-gray-500">Loading your data...</p>
      </div>
    );
  }

  const isBuyer = currentUser.role === ROLES.BUYER;

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-gray-50">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your Profile</h1>
      </div>
      {formSubmissionStatus.message && (
        <div className={`p-4 rounded-lg ${formSubmissionStatus.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"} flex justify-between items-center`}>
          <span>{formSubmissionStatus.message}</span>
          <button
            onClick={() => setFormSubmissionStatus({ message: "", type: "" })}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="bg-white rounded-lg border border-gray-200 shadow-md overflow-hidden z-10 relative">
        <div className="h-40 relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500"></div>
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between relative -mt-20">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="h-32 w-32 rounded-full bg-white p-2 shadow-lg">
                <div className="h-full w-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                  {currentUser?.name?.charAt(0) || personalInfo?.name?.charAt(0) || "U"}
                </div>
              </div>
              <div className="mt-4 md:mt-0">
                <h2 className="text-2xl font-bold text-gray-800">{personalInfo?.name || currentUser?.name || "User"}</h2>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    {currentUser?.role || "Unknown Role"}
                  </span>
                  {!isBuyer && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 md:mt-0">
              <button
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-colors text-white rounded-md text-sm font-medium shadow-sm"
                onClick={() => setIsEditProfileModalOpen(true)}
              >
                <Edit className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>
          <div className="flex border-b border-gray-200 mt-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${activeTab === tab.id
                    ? "border-b-2 border-purple-600 text-purple-600"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
          {activeTab === "profile" && (
            <div className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
                  <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-gray-800">
                    <User className="h-5 w-5 text-purple-600" />
                    Personal Information
                  </h3>
                  <div className="space-y-5">
                    {userData.personalInfo.map((item, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="text-purple-500">{item.icon}</div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">{item.label}</p>
                          <p className="text-sm text-gray-600">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
                  <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-gray-800">
                    <Briefcase className="h-5 w-5 text-purple-600" />
                    {isBuyer ? "Client Information" : "Work Information"}
                  </h3>
                  <div className="space-y-5">
                    {userData.workInfo.map((item, index) => (
                      <div key={index}>
                        <p className="text-sm font-medium text-gray-700">{item.label}</p>
                        <p className="text-sm text-gray-600">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <h3 className="text-lg font-medium mt-8 mb-4 flex items-center gap-2 text-gray-800">
                    <Award className="h-5 w-5 text-purple-600" />
                    {isBuyer ? "Interests" : "Skills"}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {userData.skills.length > 0 ? (
                      userData.skills.map((skill, index) => (
                        <span key={index} className="px-3 py-1 bg-purple-50 hover:bg-purple-100 transition-colors text-purple-700 rounded-full text-sm">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-600">No interests logged yet.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === "activity" && (
            <div className="mt-6">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-gray-800">
                <Bell className="h-5 w-5 text-blue-600" />
                Recent Activities
              </h3>
              <div className="space-y-4 bg-white rounded-lg border border-gray-100 shadow-sm p-6">
                {currentActivities.length === 0 ? (
                  <p className="text-sm text-gray-600">No activities logged yet.</p>
                ) : (
                  currentActivities.map((activity, index) => (
                    <div key={index} className="flex gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        {getActivityIcon(activity.action)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{`You ${activity.action.toLowerCase()}`}</p>
                        {activity.details && <p className="text-sm text-gray-500">{activity.details}</p>}
                        <p className="text-xs text-gray-500">
                          {new Date(activity.createdAt).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: 'numeric',
                            hour12: true,
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 pt-4">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 rounded-md text-sm ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}
                    >
                      Previous
                    </button>
                    {[...Array(totalPages)].map((_, index) => (
                      <button
                        key={index + 1}
                        onClick={() => handlePageChange(index + 1)}
                        className={`px-3 py-1 rounded-md text-sm ${currentPage === index + 1 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {index + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-1 rounded-md text-sm ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
          {isEditProfileModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-6 border-b">
                  <h3 className="text-lg font-medium">Edit Profile</h3>
                  <button
                    onClick={() => setIsEditProfileModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form onSubmit={handleEditProfileSubmit}>
                  <div className="p-6 space-y-4">
                    {userData.personalInfo.filter(item => item.editable !== false).map(item => (
                      <div key={item.field}>
                        <label htmlFor={item.field} className="block text-sm font-medium text-gray-700 mb-1">
                          {item.label}
                        </label>
                        <input
                          id={item.field}
                          name={item.field}
                          type={item.field === "email" ? "email" : "text"}
                          className={`w-full px-3 py-2 border rounded-md text-sm ${personalInfoErrors[item.field || ""]
                              ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            }`}
                          placeholder={`Enter your ${item.label.toLowerCase()}`}
                          value={personalInfo[item.field as keyof PersonalInfoState] || ""}
                          onChange={handlePersonalInfoChange}
                        />
                        {personalInfoErrors[item.field || ""] && (
                          <p className="mt-1 text-xs text-red-600">{personalInfoErrors[item.field || ""]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="px-6 py-4 border-t flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsEditProfileModalOpen(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-md text-sm font-medium shadow-sm"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {isChangePasswordModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-6 border-b">
                  <h3 className="text-lg font-medium">Change Password</h3>
                  <button
                    onClick={() => setIsChangePasswordModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form onSubmit={handleChangePasswordSubmit}>
                  <div className="p-6 space-y-4">
                    <div>
                      <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          id="currentPassword"
                          name="currentPassword"
                          type={showPassword.current ? "text" : "password"}
                          className={`w-full px-3 py-2 border rounded-md text-sm pr-10 ${passwordErrors.currentPassword
                              ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            }`}
                          placeholder="Enter your current password"
                          value={passwordData.currentPassword}
                          onChange={handlePasswordChange}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                          onClick={() => handleTogglePasswordVisibility('current')}
                        >
                          {showPassword.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {passwordErrors.currentPassword && (
                        <p className="mt-1 text-xs text-red-600">{passwordErrors.currentPassword}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          id="newPassword"
                          name="newPassword"
                          type={showPassword.new ? "text" : "password"}
                          className={`w-full px-3 py-2 border rounded-md text-sm pr-10 ${passwordErrors.newPassword
                              ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            }`}
                          placeholder="Enter your new password"
                          value={passwordData.newPassword}
                          onChange={handlePasswordChange}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                          onClick={() => handleTogglePasswordVisibility('new')}
                        >
                          {showPassword.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {passwordErrors.newPassword && (
                        <p className="mt-1 text-xs text-red-600">{passwordErrors.newPassword}</p>
                      )}
                      <p className="mt-1 text-xs text-gray-500">
                        Password must be at least 8 characters long
                      </p>
                    </div>
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showPassword.confirm ? "text" : "password"}
                          className={`w-full px-3 py-2 border rounded-md text-sm pr-10 ${passwordErrors.confirmPassword
                              ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            }`}
                          placeholder="Confirm your new password"
                          value={passwordData.confirmPassword}
                          onChange={handlePasswordChange}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                          onClick={() => handleTogglePasswordVisibility('confirm')}
                        >
                          {showPassword.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {passwordErrors.confirmPassword && (
                        <p className="mt-1 text-xs text-red-600">{passwordErrors.confirmPassword}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsChangePasswordModalOpen(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-md font-medium shadow-sm"
                    >
                      Change Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;

