import { useEffect, useState } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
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