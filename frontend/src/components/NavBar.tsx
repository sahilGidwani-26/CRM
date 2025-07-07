import { Button } from '@/components/ui/button';

export default function NavBar({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex justify-between bg-white p-4 shadow">
      <h2 className="text-xl font-bold">InduxCRM</h2>
      <Button variant="destructive" onClick={onLogout}>Logout</Button>
    </div>
  );
}
