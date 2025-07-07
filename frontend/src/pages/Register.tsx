import { useState } from 'react';
import API from '../services/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Alert from '../components/Alert';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [u, setU] = useState(''), [p, setP] = useState(''), [ok, setOk] = useState('');
  const [err, setErr] = useState('');
  const nav = useNavigate();

  const submit = async () => {
    try {
      await API.post('/register', { username: u, password: p });
      setOk('Registered. Redirecting...');
      setTimeout(() => nav('/'), 1500);
    } catch {
      setErr('Registration failed');
    }
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-4">Register</h1>
      {ok && <Alert message={ok} variant="success" />}
      {err && <Alert message={err} variant="destructive" />}
      <Input placeholder="Username" onChange={e => setU(e.target.value)} />
      <Input placeholder="Password" type="password" onChange={e => setP(e.target.value)} />
      <Button className="mt-4" onClick={submit}>Register</Button>
    </div>
  );
}
