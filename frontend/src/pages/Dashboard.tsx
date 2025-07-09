// import { useContext, useState, useEffect } from 'react';
// import { AuthContext } from '../contexts/AuthContext';
import CustomerList from '../components/CustomerList';
import TaskList from '../components/TaskList';
import CustomerForm from '../components/CustomerForm';
import TaskForm from '../components/TaskForm';

export default function Dashboard() {
  // const { logout } = useContext(AuthContext);
  // const [custs, setCusts] = useState([]);
  // const [tasks, setTasks] = useState([]);

  return (
    <div className="w-full h-full px-6 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        <div className="w-full">
          <CustomerForm />
          <CustomerList />
        </div>
        <div className="w-full">
          <TaskForm />
          <TaskList />
        </div>
      </div>
    </div>
  );
}

