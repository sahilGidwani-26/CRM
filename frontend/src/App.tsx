import { useContext, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './contexts/AuthContext';
import Login from './pages/login/page';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { SidebarProvider, useSidebar } from './components/ui/sidebar';
import { AppSidebar } from './components/AppSidebar';
import NavBar from './components/NavBar';
import { cn } from '@/lib/utils';
import Cookies from 'js-cookie';
import JobsPage from './pages/JobsPage';
import CustomersPage from './pages/CustomersPage';
import SalesPage from './pages/SalesPage';
import QuotationsPage from './pages/QuotationsPage';
import EmployeesPage from './pages/EmployeesPage';
import TasksPage from './pages/TasksPage';
import ExpensesPage from './pages/ExpensesPage';
import InventoryPage from './pages/InventoryPage';
import AmcPage from './pages/AMCPage';
import LeadsPage from './pages/LeadsPage';
import QuotationPrint from './pages/QuotationPrint';
export default function App() {
  const defaultOpen = Cookies.get('sidebar_state') === 'true';
  const [subdomain, setSubdomain] = useState<string>('');

  useEffect(() => {
    const hostname = window.location.hostname;
    const parts = hostname.split('.');
    if (parts.length >= 3) {
      setSubdomain(parts[0]); // e.g., 'newcompany' from 'newcompany.localhost:3000'
    } else {
      setSubdomain('newcompany'); // Default fallback
    }
    console.log('Derived subdomain:', subdomain); // Debug
  }, []);

  return (
    <AuthProvider subdomain={subdomain}>
      <SidebarProvider defaultOpen={defaultOpen}>
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </SidebarProvider>
    </AuthProvider>
  );
}


function Layout() {
  const { token, tenant } = useContext(AuthContext);
  const { state } = useSidebar();


  return (
    <div className="flex min-h-screen w-full overflow-hidden relative">
      <div className="w-full">
        {token && <AppSidebar />}
        <div
          className={cn(
            'flex-1 flex flex-col transition-all duration-300',
            token && state === 'expanded' ? 'ml-[var(--sidebar-width)]' : 'ml-[var(--sidebar-width-mobile)]'
          )}
        >
          {token && (
            <NavBar
              tenant={tenant}
              onLogout={() => {
                localStorage.removeItem('token');
                window.location.href = '/';
              }}
            />
          )}
          <main className="flex-1 overflow-y-auto w-full">
            <AppRoutes />
          </main>
        </div>
      </div>
    </div>
  );
}


function AppRoutes() {
  const { token } = useContext(AuthContext);
  return (
    <Routes>
      <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/" />} />
      <Route path="/jobs" element={token ? <JobsPage /> : <Navigate to="/" />} />
      <Route path="/amc" element={token ? <AmcPage /> : <Navigate to="/" />} />
      <Route path="/customers" element={token ? <CustomersPage /> : <Navigate to="/" />} />
      <Route path="/sales" element={token ? <SalesPage /> : <Navigate to="/" />} />
      <Route path="/quotations" element={token ? <QuotationsPage /> : <Navigate to="/" />} />
      <Route path="/inventory" element={token ? <InventoryPage /> : <Navigate to="/" />} />
      <Route path="/quotationsPrint" element={<QuotationPrint />} />
      <Route path="/employees" element={token ? <EmployeesPage /> : <Navigate to="/" />} />
      <Route path="/tasks" element={token ? <TasksPage /> : <Navigate to="/" />} />
      <Route path="/leads" element={token ? <LeadsPage /> : <Navigate to="/" />} />
      <Route path="/expenses" element={token ? <ExpensesPage /> : <Navigate to="/" />} />
      <Route
        path="/logout"
        element={<Navigate to="/" replace state={{ logout: true }} />}
      />
      <Route path="/account" element={<div>Account Page</div>} />
      <Route path="/download-app" element={<div>Download App Page</div>} />
    </Routes>
  );
}
