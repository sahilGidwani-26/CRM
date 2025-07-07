import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// Removed: AuthContext, AuthProvider - no longer needed as there's no authentication state
// Removed: Login - no login page
// Removed: Register - no registration page

import Dashboard from './pages/Dashboard'; // Still need Dashboard
import { SidebarProvider, SidebarTrigger } from './components/ui/sidebar';
import { AppSidebar } from './components/AppSidebar';
import NavBar from './components/NavBar';

// App component no longer uses AuthContext or checks for token
export default function App() {
  return (
    // AuthProvider is removed as there's no auth context
    <BrowserRouter>
      {/* The main layout (with sidebar and navbar) is now always rendered */}
      <SidebarProvider>
        <AppSidebar />
        <main className="flex-1 p-4">
          {/* NavBar no longer needs an onLogout prop as there's no logout functionality */}
          <NavBar />
          <SidebarTrigger />
          <AppRoutes />
        </main>
      </SidebarProvider>
    </BrowserRouter>
  );
}

// AppRoutes component no longer uses AuthContext or checks for token
function AppRoutes() {
  return (
    <Routes>
      {/* The root path now directly navigates to /dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" />} />

      {/* Removed: /register route */}

      {/* All protected routes are now simply rendered directly */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/jobs" element={<div>Jobs Page</div>} />
      <Route path="/amc" element={<div>AMC Page</div>} />
      <Route path="/customers" element={<div>Customers Page</div>} />
      <Route path="/sales" element={<div>Sales Page</div>} />
      <Route path="/quotations" element={<div>Quotations Page</div>} />
      <Route path="/inventory" element={<div>Inventory Page</div>} />
      <Route path="/employees" element={<div>Employees Page</div>} />
      <Route path="/tasks" element={<div>Tasks Page</div>} />
      <Route path="/leads" element={<div>Leads Page</div>} />
      <Route path="/expenses" element={<div>Expenses Page</div>} />
      <Route path="/help" element={<div>Help Page</div>} />
      <Route path="/early-access" element={<div>Early Access Page</div>} />
      {/* If "logout" was meant to be a page, it's now just a placeholder. No actual logout action. */}
      <Route path="/logout" element={<div>Logout Page (no actual logout functionality)</div>} />
      <Route path="/account" element={<div>Account Page</div>} />
      <Route path="/download-app" element={<div>Download App Page</div>} />

      {/* Optionally, add a catch-all route for 404s if needed */}
      {/* <Route path="*" element={<div>404 - Page Not Found</div>} /> */}
    </Routes>
  );
}

