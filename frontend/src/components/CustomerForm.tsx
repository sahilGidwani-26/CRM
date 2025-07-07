import { useState } from 'react';
import API from '../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Alert from './Alert';

export default function CustomerForm() {
  const [name, setName] = useState(''), [email, setEmail] = useState('');
  const [status, setStatus] = useState('active');
  const [msg, setMsg] = useState('');

  const submit = async () => {
    try {
      await API.post('/customers', { name, email, status });
      setMsg('Customer added.');
      setName(''); setEmail('');
    } catch {
      setMsg('Error adding.');
    }
  };

  return (
    <div className="mb-4 p-4 border rounded">
      {msg && <Alert message={msg} variant="success" />}
      <h3 className="font-semibold mb-2">Add Customer</h3>
      <Input placeholder="Name" onChange={e => setName(e.target.value)} />
      <Input placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <Input placeholder="Status" onChange={e => setStatus(e.target.value)} />
      <Button onClick={submit} className="mt-2">Add Customer</Button>
    </div>
  );
}
