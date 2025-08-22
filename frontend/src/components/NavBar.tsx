import { Button } from '@/components/ui/button';
import { SidebarTrigger } from './ui/sidebar';
import { FaUserCircle } from 'react-icons/fa'; 
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

interface Tenant {
  // Define the properties of Tenant as needed, for example:
  id: string;
  name: string;
  // Add other properties if required
}

interface NavBarProps {
  onLogout: () => void;
  tenant: Tenant | null;
}

export default function NavBar({ onLogout, tenant }: NavBarProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const goToProfile = () => {
    navigate('/profile');
    setOpen(false);
  };

  return (
    <div className="flex justify-between items-center bg-white p-4 shadow relative">
      <SidebarTrigger />
      <h2 className="text-xl font-bold">InduxCRM</h2>
      
      <div className="flex items-center gap-4 relative">
        {/* Profile Icon */}
        <button
          onClick={() => setOpen(!open)}
          className="text-gray-700 text-2xl hover:text-blue-500 transition"
        >
          <FaUserCircle />
        </button>

        {/* Dropdown Menu */}
        {open && (
          <div className="absolute right-0 top-14 w-40 bg-white shadow-md rounded-md border">
            <ul className="flex flex-col">
              <li>
                <button
                  onClick={goToProfile}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Profile
                </button>
              </li>
              <li>
                <button
                  onClick={onLogout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                >
                  Logout
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Main Logout Button (outside) */}
        <Button onClick={onLogout}>Logout</Button>
      </div>
    </div>
  );
}
