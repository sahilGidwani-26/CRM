import { Button } from '@/components/ui/button';
import { SidebarTrigger } from './ui/sidebar';

export default function NavBar({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex justify-between bg-white p-4 shadow">
      <SidebarTrigger /> {/* 👈 Toggle button for sidebar */}
      <h2 className="text-xl font-bold">InduxCRM</h2>
      <Button onClick={() => {
        localStorage.removeItem("token");
        window.location.href = "/";
      }}>Logout</Button>    </div>
  );
}
