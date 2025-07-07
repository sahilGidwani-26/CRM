import { useEffect, useState } from 'react';
import API from '../services/api';
import { Button } from '@/components/ui/button';

interface Task { id: number; title: string; customer_id: number; status: string; }

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  useEffect(() => { API.get('/tasks').then(r => setTasks(r.data)); }, []);
  const remove = async (id: number) => {
    await API.delete(`/tasks/${id}`);
    setTasks(t => t.filter(x => x.id !== id));
  };

  return (
    <div>
      <h3 className="font-bold mb-2">Tasks</h3>
      <div className="space-y-2">
        {tasks.map(t => (
          <div key={t.id} className="flex justify-between border p-2 rounded">
            <span>{t.title} (Cust: {t.customer_id}) - {t.status}</span>
            <Button variant="destructive" size="sm" onClick={() => remove(t.id)}>Delete</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
