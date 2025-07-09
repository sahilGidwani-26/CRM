// import {
//   Sidebar,
//   SidebarContent,
//   SidebarGroup,
//   SidebarGroupContent,
//   SidebarGroupLabel,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   SidebarHeader,
//   SidebarFooter,
//   SidebarRail,
// } from '@/components/ui/sidebar';
// import {
//   LayoutDashboard as DashboardIcon,
//   Briefcase as JobsIcon,
//   Wrench as AmcIcon,
//   Users as CustomersIcon,
//   ShoppingCart as SalesIcon,
//   FileText as QuotationsIcon,
//   Package as InventoryIcon,
//   User as EmployeesIcon,
//   List as TasksIcon,
//   Users2 as LeadsIcon,
//   DollarSign as ExpensesIcon,
//   HelpCircle as HelpIcon,
//   Hourglass as EarlyAccessIcon,
//   LogOut as LogoutIcon,
//   Download as AppIcon,
// } from 'lucide-react';
// import { useLocation } from 'react-router-dom';

// const menuItems = [
//   { title: 'Dashboard', url: '/dashboard', icon: DashboardIcon },
//   { title: 'Jobs', url: '/jobs', icon: JobsIcon },
//   { title: 'AMC', url: '/amc', icon: AmcIcon },
//   { title: 'Customers', url: '/customers', icon: CustomersIcon },
//   { title: 'Sales', url: '/sales', icon: SalesIcon },
//   { title: 'Quotations', url: '/quotations', icon: QuotationsIcon },
//   { title: 'Inventory', url: '/inventory', icon: InventoryIcon },
//   { title: 'Employees', url: '/employees', icon: EmployeesIcon },
//   { title: 'Tasks', url: '/tasks', icon: TasksIcon },
//   { title: 'Leads', url: '/leads', icon: LeadsIcon },
//   { title: 'Expenses', url: '/expenses', icon: ExpensesIcon },
// ];

// const horizontalItems = [
//   { title: 'Help', url: '/help', icon: HelpIcon },
//   { title: 'Early Access', url: '/early-access', icon: EarlyAccessIcon },
// ];

// const footerItems = [
//   { title: 'Logout', url: '/logout', icon: LogoutIcon },
//   { title: 'App', url: '/download-app', icon: AppIcon },
// ];

// export function AppSidebar() {
//   const location = useLocation();
//   return (
//     <Sidebar collapsible="icon" variant="sidebar">
//       <SidebarHeader>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <SidebarMenuButton>
//               <span className="text-lg font-bold group-data-[collapsible=icon]:hidden">
//                 InduxCRM
//               </span>
//             </SidebarMenuButton>
//           </SidebarMenuItem>
//           {horizontalItems.map((item) => (
//             <SidebarMenuItem key={item.title}>
//               <SidebarMenuButton asChild isActive={location.pathname === item.url}>
//                 <a href={item.url}>
//                   <item.icon />
//                   <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
//                 </a>
//               </SidebarMenuButton>
//             </SidebarMenuItem>
//           ))}
//         </SidebarMenu>
//       </SidebarHeader>
//       <SidebarContent>
//         <SidebarGroup>
//           <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
//             Navigation
//           </SidebarGroupLabel>
//           <SidebarGroupContent>
//             <SidebarMenu>
//               {menuItems.map((item) => (
//                 <SidebarMenuItem key={item.title}>
//                   <SidebarMenuButton asChild isActive={location.pathname === item.url}>
//                     <a href={item.url}>
//                       <item.icon />
//                       <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
//                     </a>
//                   </SidebarMenuButton>
//                 </SidebarMenuItem>
//               ))}
//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup>
//       </SidebarContent>
//       <SidebarFooter>
//         <SidebarMenu>
//           {footerItems.map((item) => (
//             <SidebarMenuItem key={item.title}>
//               <SidebarMenuButton asChild isActive={location.pathname === item.url}>
//                 <a href={item.url}>
//                   <item.icon />
//                   <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
//                 </a>
//               </SidebarMenuButton>
//             </SidebarMenuItem>
//           ))}
//         </SidebarMenu>
//       </SidebarFooter>
//       <SidebarRail />
//     </Sidebar>
//   );
// }



import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard as DashboardIcon,
  Briefcase as JobsIcon,
  Wrench as AmcIcon,
  Users as CustomersIcon,
  ShoppingCart as SalesIcon,
  FileText as QuotationsIcon,
  Package as InventoryIcon,
  User as EmployeesIcon,
  List as TasksIcon,
  Users2 as LeadsIcon,
  DollarSign as ExpensesIcon,
  HelpCircle as HelpIcon,
  Hourglass as EarlyAccessIcon,
  LogOut as LogoutIcon,
//   User as AccountIcon,
  Download as AppIcon,
} from 'lucide-react';

const menuItems = [
  { title: 'Dashboard', url: '/dashboard', icon: DashboardIcon },
  { title: 'Jobs', url: '/jobs', icon: JobsIcon },
  { title: 'AMC', url: '/amc', icon: AmcIcon },
  { title: 'Customers', url: '/customers', icon: CustomersIcon },
  { title: 'Sales', url: '/sales', icon: SalesIcon },
  { title: 'Quotations', url: '/quotations', icon: QuotationsIcon },
  { title: 'Inventory', url: '/inventory', icon: InventoryIcon },
  { title: 'Employees', url: '/employees', icon: EmployeesIcon },
  { title: 'Tasks', url: '/tasks', icon: TasksIcon },
  { title: 'Leads', url: '/leads', icon: LeadsIcon },
  { title: 'Expenses', url: '/expenses', icon: ExpensesIcon },
];

const horizontalItems = [
  { title: 'Help', url: '/help', icon: HelpIcon },
  { title: 'Early Access', url: '/early-access', icon: EarlyAccessIcon },
];

const footerItems = [
  { title: 'Logout', url: '/logout', icon: LogoutIcon },
//   { title: 'Account', url: '/account', icon: AccountIcon },
  { title: 'App', url: '/download-app', icon: AppIcon },
];

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold">InduxCRM</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupContent className="flex justify-between">
            {horizontalItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <a href={item.url} className="flex items-center">
                    <item.icon className="mr-2" />
                    <span>{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupContent className="flex flex-col space-y-2">
            {footerItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <a href={item.url} className="flex items-center">
                    <item.icon className="mr-2" />
                    <span>{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}