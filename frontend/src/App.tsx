// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import TasksPage from "./pages/TasksPage";
import CustomersPage from "./pages/CustomersPage";
import JobsPage from "./pages/JobsPage";
// import AmcPage from "./pages/AmcPage";
import SalesPage from "./pages/SalesPage";
import QuotationsPage from "./pages/QuotationsPage";
import InventoryPage from "./pages/InventoryPage";
import EmployeesPage from "./pages/EmployeesPage";
import LeadsPage from "./pages/LeadsPage";
import ExpensesPage from "./pages/ExpensesPage";

import { SidebarProvider, useSidebar } from "./components/ui/sidebar";
import { AppSidebar } from "./components/AppSidebar";
import NavBar from "./components/NavBar";
import { cn } from "@/lib/utils";
import Cookies from "js-cookie";
import AmcPage from "./pages/AMCPage";

export default function App() {
  const defaultOpen = Cookies.get("sidebar_state") === "true";
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </SidebarProvider>
  );
}

function Layout() {
  const { state } = useSidebar();

  return (
    <div className="flex min-h-screen w-full overflow-hidden relative">
      <div className="w-full">
        <AppSidebar />
        <div
          className={cn(
            "flex-1 flex flex-col transition-all duration-300",
            state === "expanded"
              ? "ml-[var(--sidebar-width)]"
              : "ml-[var(--sidebar-width-mobile)]"
          )}
        >
          <NavBar
            onLogout={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
          />
          <main className="flex-1 p-4 overflow-y-auto w-full">
            <AppRoutes />
          </main>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/amc" element={<AmcPage />} />
      <Route path="/customers" element={<CustomersPage />} />{" "}
      <Route path="/sales" element={<SalesPage />} />
      <Route path="/quotations" element={<QuotationsPage />} />
      <Route path="/inventory" element={<InventoryPage />} />
      <Route path="/employees" element={<EmployeesPage />} />
      <Route path="/tasks" element={<TasksPage />} />{" "}
      <Route path="/leads" element={<LeadsPage />} />
      <Route path="/expenses" element={<ExpensesPage />} />
      <Route path="/help" element={<div>Help Page</div>} />{" "}
      {/* Replace with <HelpPage /> */}
      <Route path="/early-access" element={<div>Early Access Page</div>} />{" "}
      {/* Replace with <EarlyAccessPage /> */}
      <Route
        path="/logout"
        element={<Navigate to="/" replace state={{ logout: true }} />}
      />
      <Route path="/account" element={<div>Account Page</div>} />
      <Route path="/download-app" element={<div>Download App Page</div>} />
    </Routes>
  );
}
