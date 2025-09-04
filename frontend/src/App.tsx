import {useContext, useEffect} from "react";
import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import {AuthContext, AuthProvider} from "./contexts/AuthContext";
import {SidebarProvider, useSidebar} from "./components/ui/sidebar";
import {AppSidebar} from "./components/AppSidebar";
import {ToastContainer} from "react-toastify";
import NavBar from "./components/NavBar";
import {cn} from "@/lib/utils";
import Cookies from "js-cookie";
import Login from "./pages/login/page";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import JobsPage from "./pages/JobsPage";
import CustomersPage from "./pages/CustomersPage";
import SalesPage from "./pages/SalesPage";
import QuotationsPage from "./pages/QuotationsPage";
import EmployeesPage from "./pages/EmployeesPage";
import TasksPage from "./pages/TasksPage";
import ExpensesPage from "./pages/ExpensesPage";
import InventoryPage from "./pages/InventoryPage";
import AmcPage from "./pages/AMCPage";
import LeadsPage from "./pages/LeadsPage";
import QuotationPrint from "./pages/QuotationPrint";
import QuotationDetail from "./pages/QuotationDetail";
import QuotationDetailPage from "./pages/QuoationDetailPage";
import ProfilePage from "./components/Profile";
import JobDetails from "./components/JobDetails";
import InvoicesPage from "./pages/InvoicesPage";
import InvoiceDetailsPage from "./pages/InvoiceDetailsPage";

export default function App() {
  const defaultOpen = Cookies.get("sidebar_state") === "true";

  return (
    <AuthProvider>
      <SidebarProvider defaultOpen={defaultOpen}>
        <BrowserRouter>
          <ToastContainer />
          <Layout />
        </BrowserRouter>
      </SidebarProvider>
    </AuthProvider>
  );
}

function Layout() {
  const {token, tenant, isLoading} = useContext(AuthContext);
  const {state} = useSidebar();

  useEffect(() => {
    console.log(
      "Layout: Token=",
      token,
      "Tenant=",
      tenant,
      "IsLoading=",
      isLoading
    );
  }, [token, tenant, isLoading]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex min-h-screen w-full overflow-hidden relative">
      <div className="w-full">
        {token && <AppSidebar />}
        <div
          className={cn(
            "flex-1 flex flex-col transition-all duration-300",
            token
              ? state === "expanded"
                ? "ml-[var(--sidebar-width)]"
                : "ml-[var(--sidebar-width-mobile)]"
              : ""
          )}
        >
          {token && (
            <NavBar
              tenant={tenant}
              onLogout={() => {
                console.log("Layout: Logging out");
                localStorage.removeItem("token");
                localStorage.removeItem("tenant");
                localStorage.removeItem("userType");
                localStorage.removeItem("loginData");
                window.location.href = "/login";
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
  const {token, isLoading} = useContext(AuthContext);

  useEffect(() => {
    console.log("AppRoutes: Token=", token, "IsLoading=", isLoading);
  }, [token, isLoading]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          token ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <Login />
          )
        }
      />
      <Route
        path="/login"
        element={
          token ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <Login />
          )
        }
      />
      <Route
        path="/register"
        element={<Register />}
      />
      <Route
        path="/dashboard"
        element={
          token ? (
            <Dashboard />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/jobs"
        element={
          token ? (
            <JobsPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/jobs/:id"
        element={
          token ? (
            <JobDetails />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/amc"
        element={
          token ? (
            <AmcPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/customers"
        element={
          token ? (
            <CustomersPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/sales"
        element={
          token ? (
            <SalesPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/quotations"
        element={
          token ? (
            <QuotationsPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/invoices"
        element={
          token ? (
            <InvoicesPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/inventory"
        element={
          token ? (
            <InventoryPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/quotationsPrint"
        element={
          token ? (
            <QuotationPrint />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/employees"
        element={
          token ? (
            <EmployeesPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/tasks"
        element={
          token ? (
            <TasksPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/leads"
        element={
          token ? (
            <LeadsPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/expenses"
        element={
          token ? (
            <ExpensesPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/quotations/quotationsdetails/:id"
        element={
          token ? (
            <QuotationDetailPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/invoices/invoicedetails/:id"
        element={
          token ? (
            <InvoiceDetailsPage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/profile"
        element={
          token ? (
            <ProfilePage />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/logout"
        element={
          <Navigate
            to="/login"
            replace
            state={{logout: true}}
          />
        }
      />
      <Route
        path="/account"
        element={
          token ? (
            <div>Account Page</div>
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/download-app"
        element={
          token ? (
            <div>Download App Page</div>
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
      <Route
        path="/quotations/:id"
        element={
          token ? (
            <QuotationDetail />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
    </Routes>
  );
}
