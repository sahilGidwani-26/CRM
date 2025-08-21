import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface User {
  name: string;
  email: string;
  phone?: string;
  role?: string;
  userType?: string;
}

interface Tenant {
  companyName: string;
  status: string;
  modules: string[];
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedTenant = localStorage.getItem("tenant");

      if (storedUser) setUser(JSON.parse(storedUser));
      if (storedTenant) setTenant(JSON.parse(storedTenant));
    } catch (error) {
      console.error("Error loading profile data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (!user) {
    return <p className="text-center mt-10 text-red-500">No user data found</p>;
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <Card className="w-[450px] shadow-lg rounded-2xl">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold text-center mb-4">User Profile</h2>

          <div className="space-y-3">
            <p>
              <span className="font-semibold">Name:</span> {user.name}
            </p>
            <p>
              <span className="font-semibold">Email (Login ID):</span>{" "}
              {user.email}
            </p>
            {user.role && (
              <p>
                <span className="font-semibold">Role:</span> {user.role}
              </p>
            )}
            {user.userType && (
              <p>
                <span className="font-semibold">User Type:</span>{" "}
                {user.userType}
              </p>
            )}
          </div>

          {tenant && (
            <div className="mt-6 border-t pt-4">
              <h3 className="text-lg font-semibold mb-2">Company Info</h3>
              <p>
                <span className="font-semibold">Company:</span>{" "}
                {tenant.companyName}
              </p>
              <p>
                <span className="font-semibold">Status:</span> {tenant.status}
              </p>
              <p>
                <span className="font-semibold">Modules:</span>{" "}
                {tenant.modules?.join(", ")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
