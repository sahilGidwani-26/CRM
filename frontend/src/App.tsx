// // import { useContext } from 'react';
// // import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// // import { AuthContext, AuthProvider } from './contexts/AuthContext';
// // import Login from './pages/login/page';
// // import Register from './pages/Register';
// // import Dashboard from './pages/Dashboard';
// // import { SidebarProvider, SidebarTrigger } from './components/ui/sidebar';
// // import { AppSidebar } from './components/AppSidebar';
// // import NavBar from './components/NavBar';

// // export default function App() {
// //   const { token } = useContext(AuthContext);

// //   return (
// //     <AuthProvider>
// //       <BrowserRouter>
// //         {token ? (
// //           <SidebarProvider>
// //             <div className="flex min-h-screen"> {/* ✅ Flex wrapper */}
// //               <AppSidebar />
// //               <div className="flex-1 p-4"> {/* ✅ Main content */}
// //                 <NavBar onLogout={() => {
// //                   localStorage.removeItem("token");
// //                   window.location.href = "/";
// //                 }} />
// //                 <SidebarTrigger />
// //                 <AppRoutes />
// //               </div>
// //             </div>
// //           </SidebarProvider>
// //         ) : (
// //           <AppRoutes />
// //         )}
// //       </BrowserRouter>
// //     </AuthProvider>
// //   );
// // }


// // function AppRoutes() {
// //   const { token } = useContext(AuthContext);
// //   return (
// //     <Routes>
// //       <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
// //       <Route path="/register" element={<Register />} />
// //       <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/" />} />
// //       <Route path="/jobs" element={token ? <div>Jobs Page</div> : <Navigate to="/" />} />
// //       <Route path="/amc" element={token ? <div>AMC Page</div> : <Navigate to="/" />} />
// //       <Route path="/customers" element={token ? <div>Customers Page</div> : <Navigate to="/" />} />
// //       <Route path="/sales" element={token ? <div>Sales Page</div> : <Navigate to="/" />} />
// //       <Route path="/quotations" element={token ? <div>Quotations Page</div> : <Navigate to="/" />} />
// //       <Route path="/inventory" element={token ? <div>Inventory Page</div> : <Navigate to="/" />} />
// //       <Route path="/employees" element={token ? <div>Employees Page</div> : <Navigate to="/" />} />
// //       <Route path="/tasks" element={token ? <div>Tasks Page</div> : <Navigate to="/" />} />
// //       <Route path="/leads" element={token ? <div>Leads Page</div> : <Navigate to="/" />} />
// //       <Route path="/expenses" element={token ? <div>Expenses Page</div> : <Navigate to="/" />} />
// //       <Route path="/help" element={token ? <div>Help Page</div> : <Navigate to="/" />} />
// //       <Route path="/early-access" element={token ? <div>Early Access Page</div> : <Navigate to="/" />} />
// //       <Route path="/logout" element={token ? <div>Logout Page</div> : <Navigate to="/" />} />
// //       <Route path="/account" element={token ? <div>Account Page</div> : <Navigate to="/" />} />
// //       <Route path="/download-app" element={token ? <div>Download App Page</div> : <Navigate to="/" />} />
// //     </Routes>
// //   );
// // }



// import { useContext } from 'react';
// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import { AuthContext, AuthProvider } from './contexts/AuthContext';
// import Login from './pages/login/page';
// import Register from './pages/Register';
// import Dashboard from './pages/Dashboard';
// import { SidebarProvider } from './components/ui/sidebar';
// import { AppSidebar } from './components/AppSidebar';
// import NavBar from './components/NavBar';

// export default function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Layout />
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }

// function Layout() {
//   const { token } = useContext(AuthContext);

//   if (!token) return <AppRoutes />;

//   return (
//     // <SidebarProvider>
//     //   <div className="flex min-h-screen">
//     //     {/* Sidebar */}
//     //     <AppSidebar />

//     //     {/* Main content */}
//     //     <div className="flex-1 flex flex-col">
//     //       <NavBar onLogout={() => {
//     //         localStorage.removeItem('token');
//     //         window.location.href = '/';
//     //       }} />
//     //       <main className="p-4 flex-1 overflow-y-auto">
//     //         <AppRoutes />
//     //       </main>
//     //     </div>
//     //   </div>
//     // </SidebarProvider>
//     // App.tsx

//     <SidebarProvider>
//       <div className="flex min-h-screen w-full overflow-hidden relative">
//         <div className="flex w-full">
//           <AppSidebar /> {/* Sidebar renders fixed, so next line must pad for it */}
//           <div className="flex-1 flex flex-col ml-[16rem] transition-all duration-300 peer-data-[collapsible=icon]/sidebar:ml-[3rem]"> {/* ✅ Push main content */}
//             <NavBar onLogout={() => {
//               localStorage.removeItem('token');
//               window.location.href = '/';
//             }} />
//             <main className="flex-1 p-4 overflow-y-auto w-full">
//               <AppRoutes />
//             </main>
//           </div>
//         </div>
//       </div>
//     </SidebarProvider>


//   );
// }

// function AppRoutes() {
//   const { token } = useContext(AuthContext);
//   return (
//     <Routes>
//       <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/" />} />
//       <Route path="/jobs" element={token ? <div>Jobs Page</div> : <Navigate to="/" />} />
//       <Route path="/amc" element={token ? <div>AMC Page</div> : <Navigate to="/" />} />
//       <Route path="/customers" element={token ? <div>Customers Page</div> : <Navigate to="/" />} />
//       <Route path="/sales" element={token ? <div>Sales Page</div> : <Navigate to="/" />} />
//       <Route path="/quotations" element={token ? <div>Quotations Page</div> : <Navigate to="/" />} />
//       <Route path="/inventory" element={token ? <div>Inventory Page</div> : <Navigate to="/" />} />
//       <Route path="/employees" element={token ? <div>Employees Page</div> : <Navigate to="/" />} />
//       <Route path="/tasks" element={token ? <div>Tasks Page</div> : <Navigate to="/" />} />
//       <Route path="/leads" element={token ? <div>Leads Page</div> : <Navigate to="/" />} />
//       <Route path="/expenses" element={token ? <div>Expenses Page</div> : <Navigate to="/" />} />
//       <Route path="/help" element={token ? <div>Help Page</div> : <Navigate to="/" />} />
//       <Route path="/early-access" element={token ? <div>Early Access Page</div> : <Navigate to="/" />} />
//       <Route path="/logout" element={<Navigate to="/" />} />
//       <Route path="/account" element={token ? <div>Account Page</div> : <Navigate to="/" />} />
//       <Route path="/download-app" element={token ? <div>Download App Page</div> : <Navigate to="/" />} />
//     </Routes>
//   );
// }



// import { useContext } from 'react';
// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import { AuthContext, AuthProvider } from './contexts/AuthContext';
// import Login from './pages/login/page';
// import Register from './pages/Register';
// import Dashboard from './pages/Dashboard';
// import { SidebarProvider, useSidebar } from './components/ui/sidebar';
// import { AppSidebar } from './components/AppSidebar';
// import NavBar from './components/NavBar';

// export default function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Layout />
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }

// function Layout() {
//   const { token } = useContext(AuthContext);
//   const { state } = useSidebar();

//   if (!token) return <AppRoutes />;

//   return (
//     <SidebarProvider>
//       <div className="flex min-h-screen w-full overflow-hidden relative">
//         <div className="flex w-full">
//           <AppSidebar />
//           <div
//             className={cn(
//               "flex-1 flex flex-col transition-all duration-300",
//               state === "expanded" ? "ml-[16rem]" : "ml-[3rem]"
//             )}
//           >
//             <NavBar onLogout={() => {
//               localStorage.removeItem('token');
//               window.location.href = '/';
//             }} />
//             <main className="flex-1 p-4 overflow-y-auto w-full">
//               <AppRoutes />
//             </main>
//           </div>
//         </div>
//       </div>
//     </SidebarProvider>
//   );
// }

// function AppRoutes() {
//   const { token } = useContext(AuthContext);
//   return (
//     <Routes>
//       <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/" />} />
//       <Route path="/jobs" element={token ? <div>Jobs Page</div> : <Navigate to="/" />} />
//       <Route path="/amc" element={token ? <div>AMC Page</div> : <Navigate to="/" />} />
//       <Route path="/customers" element={token ? <div>Customers Page</div> : <Navigate to="/" />} />
//       <Route path="/sales" element={token ? <div>Sales Page</div> : <Navigate to="/" />} />
//       <Route path="/quotations" element={token ? <div>Quotations Page</div> : <Navigate to="/" />} />
//       <Route path="/inventory" element={token ? <div>Inventory Page</div> : <Navigate to="/" />} />
//       <Route path="/employees" element={token ? <div>Employees Page</div> : <Navigate to="/" />} />
//       <Route path="/tasks" element={token ? <div>Tasks Page</div> : <Navigate to="/" />} />
//       <Route path="/leads" element={token ? <div>Leads Page</div> : <Navigate to="/" />} />
//       <Route path="/expenses" element={token ? <div>Expenses Page</div> : <Navigate to="/" />} />
//       <Route path="/help" element={token ? <div>Help Page</div> : <Navigate to="/" />} />
//       <Route path="/early-access" element={token ? <div>Early Access Page</div> : <Navigate to="/" />} />
//       <Route path="/logout" element={<Navigate to="/" />} />
//       <Route path="/account" element={token ? <div>Account Page</div> : <Navigate to="/" />} />
//       <Route path="/download-app" element={token ? <div>Download App Page</div> : <Navigate to="/" />} />
//     </Routes>
//   );
// }


import { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './contexts/AuthContext';
import Login from './pages/login/page';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { SidebarProvider, useSidebar } from './components/ui/sidebar';
import { AppSidebar } from './components/AppSidebar';
import NavBar from './components/NavBar';
import { cn } from '@/lib/utils';

export default function App() {
  return (
    <AuthProvider>
      <SidebarProvider> {/* Move SidebarProvider here */}
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </SidebarProvider>
    </AuthProvider>
  );
}

function Layout() {
  const { token } = useContext(AuthContext);
  const { state } = useSidebar(); // Now this should work

  if (!token) return <AppRoutes />;

  return (
    <div className="flex min-h-screen w-full overflow-hidden relative">
      <div className="flex w-full">
        <AppSidebar />
        <div
          className={cn(
            "flex-1 flex flex-col transition-all duration-300",
            state === "expanded" ? "ml-[16rem]" : "ml-[5rem]"
          )}
        >
          <NavBar onLogout={() => {
            localStorage.removeItem('token');
            window.location.href = '/';
          }} />
          <main className="flex-1 p-4 overflow-y-auto w-full">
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
      <Route path="/logout" element={<Navigate to="/" />} />
      <Route path="/account" element={token ? <div>Account Page</div> : <Navigate to="/" />} />
      <Route path="/download-app" element={token ? <div>Download App Page</div> : <Navigate to="/" />} />
    </Routes>
  );
}