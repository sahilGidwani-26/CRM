import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import NavBar from '../components/NavBar';
import CustomerList from '../components/CustomerList';
import TaskList from '../components/TaskList';
import CustomerForm from '../components/CustomerForm';
import TaskForm from '../components/TaskForm';

export default function Dashboard() {
  const { logout } = useContext(AuthContext);
  const [custs, setCusts] = useState([]);
  const [tasks, setTasks] = useState([]);

  return (
    <div>
      <NavBar onLogout={logout} />
      <div className="p-6 grid grid-cols-2 gap-8">
        <div><CustomerForm refresh={() => {}} /><CustomerList /></div>
        <div><TaskForm /><TaskList /></div>
      </div>
    </div>
  );
}
