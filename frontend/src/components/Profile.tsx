// import { useEffect, useState } from "react";

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: "admin" | "employee";
//   userType: string;
// }

// const Profile = () => {
//   const [user, setUser] = useState<User | null>(null);

//   useEffect(() => {
//     const stored = localStorage.getItem("loginData");
//     if (stored) {
//       const parsed = JSON.parse(stored);
//       if (parsed?.data?.user) {
//         setUser(parsed.data.user);
//       }
//     }
//   }, []);

//   if (!user) {
//     return <p className="text-gray-500 p-4">No user found in localStorage</p>;
//   }

//   return (
//     <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
//       <div className="bg-white shadow-xl rounded-2xl p-6 w-80 text-center border border-gray-200">
//         <div className="w-20 h-20 mx-auto rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold shadow-md">
//           {user.name.charAt(0)}
//         </div>
//         <h2 className="mt-4 text-xl font-semibold text-gray-800">{user.name}</h2>
//         <p className="text-gray-500 text-sm">{user.email}</p>

//         <div className="mt-4 space-y-2">
//           <p className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-medium">
//             Role: {user.role}
//           </p>
//           <p className="bg-green-50 text-green-700 px-3 py-1 rounded-lg text-sm font-medium">
//             User Type: {user.userType}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Profile;


import React, { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";

const ProfilePage: React.FC = () => {
  const { tenant, userType, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl font-semibold text-gray-500">
          Loading profile...
        </div>
      </div>
    );
  }

  if (!userType) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl font-semibold text-gray-500">
          No user logged in.
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-indigo-500 flex items-center justify-center text-white text-4xl font-bold uppercase">
            {userType.charAt(0)}
          </div>
          <h1 className="text-3xl font-bold text-gray-800 capitalize">
            {userType} Profile
          </h1>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <h2 className="text-sm font-medium text-gray-500">User Role</h2>
            <p className="text-lg font-semibold text-indigo-600 capitalize">
              {userType}
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h2 className="text-sm font-medium text-gray-500">Assigned Tenant</h2>
            <p className="text-lg font-semibold text-gray-800">
              {tenant?.companyName ?? "No tenant assigned"}
            </p>
          </div>
          
          {userType === "admin" && (
            <div className="p-4 bg-blue-100 rounded-xl text-blue-800">
              <h2 className="font-semibold">Admin Privileges</h2>
              <p className="text-sm mt-1">
                You have system-wide access and can manage all tenants.
              </p>
            </div>
          )}

          {userType === "employee" && (
            <div className="p-4 bg-green-100 rounded-xl text-green-800">
              <h2 className="font-semibold">Employee Access</h2>
              <p className="text-sm mt-1">
                Your access is limited to your assigned tenant.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;