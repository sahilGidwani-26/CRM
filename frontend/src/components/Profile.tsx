import { useEffect, useState } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
  userType: string;
}

const Profile = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("loginData");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.data?.user) {
        setUser(parsed.data.user);
      }
    }
  }, []);

  if (!user) {
    return <p className="text-gray-500 p-4">No user found in localStorage</p>;
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="bg-white shadow-xl rounded-2xl p-6 w-80 text-center border border-gray-200">
        <div className="w-20 h-20 mx-auto rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold shadow-md">
          {user.name.charAt(0)}
        </div>
        <h2 className="mt-4 text-xl font-semibold text-gray-800">{user.name}</h2>
        <p className="text-gray-500 text-sm">{user.email}</p>

        <div className="mt-4 space-y-2">
          <p className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-medium">
            Role: {user.role}
          </p>
          <p className="bg-green-50 text-green-700 px-3 py-1 rounded-lg text-sm font-medium">
            User Type: {user.userType}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;

// import React, { useState, useEffect } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { useUpdateUserMutation, useGetUserQuery } from '../redux/apis/userApi';
// import { toast } from 'react-toastify';

// // --- UI Components (No changes needed here) ---
// const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
//   <div className={`bg-white shadow-md rounded-lg p-6 md:p-8 ${className}`}>
//     {children}
//   </div>
// );

// const CardHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
//   <div className="mb-6 border-b border-gray-200 pb-4">
//     <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
//     <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
//   </div>
// );

// const Input = ({ label, id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) => (
//   <div>
//     <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
//       {label}
//     </label>
//     <input
//       id={id}
//       className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out"
//       {...props}
//     />
//   </div>
// );

// const Button = ({ children, isLoading = false, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { isLoading?: boolean }) => (
//   <button
//     className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed transition duration-150 ease-in-out"
//     disabled={isLoading}
//     {...props}
//   >
//     {isLoading ? 'Saving...' : children}
//   </button>
// );

// // --- Skeleton Loader for a better UX ---
// const ProfileSkeleton = () => (
//     <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8 animate-pulse">
//         <div className="max-w-4xl mx-auto">
//             <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
//             <Card>
//                 <CardHeader title=" " subtitle=" "/>
//                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                     <div className="md:col-span-1 flex flex-col items-center">
//                         <div className="w-32 h-32 bg-gray-200 rounded-full mb-4"></div>
//                         <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
//                         <div className="h-4 bg-gray-200 rounded w-1/2"></div>
//                     </div>
//                     <div className="md:col-span-2 space-y-8">
//                         <div>
//                             <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
//                             <div className="h-10 bg-gray-200 rounded"></div>
//                         </div>
//                          <div>
//                             <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
//                             <div className="h-10 bg-gray-200 rounded"></div>
//                         </div>
//                          <div>
//                             <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
//                             <div className="h-10 bg-gray-200 rounded"></div>
//                         </div>
//                     </div>
//                  </div>
//                  <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
//                     <div className="h-10 bg-gray-200 rounded w-28"></div>
//                  </div>
//             </Card>
//         </div>
//     </div>
// );


// const ProfilePage = () => {
//   // Get user from AuthContext for initial data
//   const { user, setUser } = useAuth();
  
//   // Fetch the latest user data from the server
//   const { data: userData, isLoading: isUserLoading, isError } = useGetUserQuery(user?.id || '', { skip: !user?.id });
//   const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

//   // *** SOLUTION: Initialize state with data from AuthContext ***
//   // This prevents empty fields on initial load.
//   const [name, setName] = useState(user?.name || '');
//   const [phone, setPhone] = useState(user?.phone || '');
//   const [email, setEmail] = useState(user?.email || '');
//   const [role, setRole] = useState(user?.role || '');

//   // *** SOLUTION: useEffect to update state with fresh server data ***
//   // This runs after the API call finishes and ensures the data is the most recent.
//   useEffect(() => {
//     if (userData?.user) {
//       setName(userData.user.name || '');
//       setPhone(userData.user.phone || '');
//       setEmail(userData.user.email || '');
//       setRole(userData.user.role || '');
//     }
//   }, [userData]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!user?.id) {
//       toast.error('User not found.');
//       return;
//     }

//     try {
//       const updatedUser = await updateUser({
//         userId: user.id,
//         userData: { name, phone },
//       }).unwrap();
      
//       // Update the user in AuthContext so the whole app has the new data
//       if (setUser) {
//           setUser({
//             ...updatedUser,
//             role: updatedUser.role === "admin" ? "admin" : "employee"
//           });
//       }
      
//       toast.success('Profile updated successfully!');
//     } catch (error: any) {
//       console.error('Failed to update profile:', error);
//       toast.error(error.message || 'Failed to update profile. Please try again.');
//     }
//   };

//   // Show a skeleton loader while the initial fetch is in progress
//   if (isUserLoading) {
//     return <ProfileSkeleton />;

//   }

//   if (!userType) {
//     return (
//       <div className="flex justify-center items-center min-h-screen">
//         <div className="text-xl font-semibold text-gray-500">
//           No user logged in.
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
//       <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
//         <div className="text-center mb-6">
//           <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-indigo-500 flex items-center justify-center text-white text-4xl font-bold uppercase">
//             {userType.charAt(0)}
//           </div>
//           <h1 className="text-3xl font-bold text-gray-800 capitalize">
//             {userType} Profile
//           </h1>
//         </div>

//         <div className="space-y-4">
//           <div className="bg-gray-50 rounded-xl p-4">
//             <h2 className="text-sm font-medium text-gray-500">User Role</h2>
//             <p className="text-lg font-semibold text-indigo-600 capitalize">
//               {userType}
//             </p>
//           </div>

//           <div className="bg-gray-50 rounded-xl p-4">
//             <h2 className="text-sm font-medium text-gray-500">Assigned Tenant</h2>
//             <p className="text-lg font-semibold text-gray-800">
//               {tenant?.companyName ?? "No tenant assigned"}
//             </p>
//           </div>
          
//           {userType === "admin" && (
//             <div className="p-4 bg-blue-100 rounded-xl text-blue-800">
//               <h2 className="font-semibold">Admin Privileges</h2>
//               <p className="text-sm mt-1">
//                 You have system-wide access and can manage all tenants.
//               </p>
//             </div>
//           )}

//           {userType === "employee" && (
//             <div className="p-4 bg-green-100 rounded-xl text-green-800">
//               <h2 className="font-semibold">Employee Access</h2>
//               <p className="text-sm mt-1">
//                 Your access is limited to your assigned tenant.
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProfilePage;