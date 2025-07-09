import { useState } from 'react';
import API from '../services/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Alert from '../components/Alert';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const nav = useNavigate();

  const submit = async () => {
    setMsg('');
    setErr('');
    try {
      await API.post('/register', { email, password });
      setMsg('✅ Registered successfully. Redirecting...');
      setTimeout(() => nav('/'), 1500);
    } catch {
      setErr('❌ Registration failed');
    }
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-4">Register</h1>
      {msg && <Alert message={msg} variant="success" />}
      {err && <Alert message={err} variant="destructive" />}
      <Input value={email} placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <Input value={password} type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
      <Button className="mt-4" onClick={submit}>Register</Button>
    </div>
  );
}
