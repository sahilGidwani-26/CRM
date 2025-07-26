import { Button } from '@/components/ui/button';
import { SidebarTrigger } from './ui/sidebar';


interface NavBarProps {
  onLogout: () => void;
  tenant: Tenant | null;
}

export default function NavBar({ onLogout, tenant }: NavBarProps) {
  return (
    <div className="flex justify-between bg-white p-4 shadow">
      <SidebarTrigger />
      <h2 className="text-xl font-bold">InduxCRM</h2>
      <Button onClick={onLogout}>Logout</Button>
    </div>
  );
}