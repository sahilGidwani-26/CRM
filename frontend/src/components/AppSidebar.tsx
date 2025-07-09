// import {
//   Sidebar,
//   SidebarContent,
//   SidebarGroup,
//   SidebarGroupContent,
//   SidebarGroupLabel,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
// } from '@/components/ui/sidebar';
// import { Calendar, Home, Inbox, Search, Settings } from 'lucide-react';

// // Menu items.
// const items = [
//   { title: 'Home', url: '/', icon: Home },
//   { title: 'Inbox', url: '/inbox', icon: Inbox },
//   { title: 'Calendar', url: '/calendar', icon: Calendar },
//   { title: 'Search', url: '/search', icon: Search },
//   { title: 'Settings', url: '/settings', icon: Settings },
// ];

// export function AppSidebar() {
//   return (
//     <Sidebar collapsible="icon">
//       <SidebarContent>
//         <SidebarGroup>
//           <SidebarGroupLabel>Navigation</SidebarGroupLabel>
//           <SidebarGroupContent>
//             <SidebarMenu>
//               {items.map((item) => (
//                 <SidebarMenuItem key={item.title}>
//                   <SidebarMenuButton asChild>
//                     <a href={item.url}>
//                       <item.icon />
//                       <span>{item.title}</span>
//                     </a>
//                   </SidebarMenuButton>
//                 </SidebarMenuItem>
//               ))}
//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup>
//       </SidebarContent>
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