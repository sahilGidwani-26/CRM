import { Button } from '@/components/ui/button';
import { SidebarTrigger } from './ui/sidebar';

export default function NavBar({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex justify-between bg-white p-4 shadow">
      <SidebarTrigger />
      <h2 className="text-xl font-bold">InduxCRM</h2>
      <Button onClick={onLogout}>Logout</Button>
    </div>
  );
}