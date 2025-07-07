import { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './contexts/AuthContext';
import Login from './pages/login/page';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { SidebarProvider, SidebarTrigger } from './components/ui/sidebar';
import { AppSidebar } from './components/AppSidebar';
import NavBar from './components/NavBar';

export default function App() {
  const { token } = useContext(AuthContext);

  return (
    <AuthProvider>
      <BrowserRouter>
        {token ? (
          <SidebarProvider>
            <AppSidebar />
            <main className="flex-1 p-4">
              <NavBar onLogout={() => {/* Add logout logic here, e.g., clear token */}} />
              <SidebarTrigger />
              <AppRoutes />
            </main>
          </SidebarProvider>
        ) : (
          <AppRoutes />
        )}
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppRoutes() {
  const { token } = useContext(AuthContext);
  return (
    <Routes>
      <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/" />} />
      <Route path="/jobs" element={token ? <div>Jobs Page</div> : <Navigate to="/" />} />
      <Route path="/amc" element={token ? <div>AMC Page</div> : <Navigate to="/" />} />
      <Route path="/customers" element={token ? <div>Customers Page</div> : <Navigate to="/" />} />
      <Route path="/sales" element={token ? <div>Sales Page</div> : <Navigate to="/" />} />
      <Route path="/quotations" element={token ? <div>Quotations Page</div> : <Navigate to="/" />} />
      <Route path="/inventory" element={token ? <div>Inventory Page</div> : <Navigate to="/" />} />
      <Route path="/employees" element={token ? <div>Employees Page</div> : <Navigate to="/" />} />
      <Route path="/tasks" element={token ? <div>Tasks Page</div> : <Navigate to="/" />} />
      <Route path="/leads" element={token ? <div>Leads Page</div> : <Navigate to="/" />} />
      <Route path="/expenses" element={token ? <div>Expenses Page</div> : <Navigate to="/" />} />
      <Route path="/help" element={token ? <div>Help Page</div> : <Navigate to="/" />} />
      <Route path="/early-access" element={token ? <div>Early Access Page</div> : <Navigate to="/" />} />
      <Route path="/logout" element={token ? <div>Logout Page</div> : <Navigate to="/" />} />
      <Route path="/account" element={token ? <div>Account Page</div> : <Navigate to="/" />} />
      <Route path="/download-app" element={token ? <div>Download App Page</div> : <Navigate to="/" />} />
    </Routes>
  );
}