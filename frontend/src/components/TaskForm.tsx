import { useState } from 'react';
import API from '../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Alert from './Alert';
import { toast } from 'react-toastify';

export default function TaskForm() {
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [status, setStatus] = useState('Pending');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const submit = async () => {
    setMsg('');
    setErr('');
    try {
      await API.post('/tasks', { title, customerId, status });
      setMsg('✅ Task created.');
      setTitle('');
      setCustomerId('');
      setStatus('Pending');
      toast.success('Task created successfully.');
    } catch (err: any) {
      setErr('❌ Error adding task.');
      toast.error(err.response?.data?.message || 'Failed to add task. Check server logs.');
    }
  };

  return (
    <div className="mb-4 p-4 border rounded">
      {msg && <Alert message={msg} variant="success" />}
      {err && <Alert message={err} variant="destructive" />}
      <h3 className="font-semibold mb-2">Add Task</h3>
      <div className="space-y-2">
        <Input 
          value={title} 
          placeholder="Title" 
          onChange={e => setTitle(e.target.value)} 
        />
        <Input 
          value={customerId} 
          placeholder="Customer ID" 
          onChange={e => setCustomerId(e.target.value)} 
        />
        <Input 
          value={status} 
          placeholder="Status" 
          onChange={e => setStatus(e.target.value)} 
        />
      </div>
      <Button onClick={submit} className="mt-2">Add Task</Button>
    </div>
  );
}
