import { useState } from 'react';
import API from '../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Alert from './Alert';

export default function TaskForm() {
  const [title, setTitle] = useState('');
  const [custId, setCustId] = useState('');
  const [status, setStatus] = useState('Pending');
  const [msg, setMsg] = useState('');

  const submit = async () => {
    try {
      await API.post('/tasks', { title, customer_id: custId, status });
      setMsg('Task added.');
      setTitle(''); setCustId('');
    } catch {
      setMsg('Error adding.');
    }
  };

  return (
    <div className="mb-4 p-4 border rounded">
      {msg && <Alert message={msg} variant="success" />}
      <h3 className="font-semibold mb-2">Add Task</h3>
      <Input placeholder="Title" onChange={e => setTitle(e.target.value)} />
      <Input placeholder="Customer ID" onChange={e => setCustId(e.target.value)} />
      <Input placeholder="Status" onChange={e => setStatus(e.target.value)} />
      <Button onClick={submit} className="mt-2">Add Task</Button>
    </div>
  );
}
