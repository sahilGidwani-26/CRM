import { useEffect, useState } from 'react';
import API from '../services/api';
import { Button } from '@/components/ui/button';

interface Customer { id: number; name: string; email: string; status: string; }

export default function CustomerList() {
  const [custs, setCusts] = useState<Customer[]>([]);
  useEffect(() => { API.get('/customers/getcustomer').then(r => setCusts(r.data)); }, []);
  const remove = async (id: number) => {
    await API.delete(`/customers/${id}`);
    setCusts(c => c.filter(x => x.id !== id));
  };

  return (
    <div>
      <h3 className="font-bold mb-2">Customers</h3>
      <div className="space-y-2">
        {custs.map(c => (
          <div key={c.id} className="flex justify-between border p-2 rounded">
            <span>{c.name} ({c.email}) - {c.status}</span>
            <Button variant="destructive" size="sm" onClick={() => remove(c.id)}>Delete</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
