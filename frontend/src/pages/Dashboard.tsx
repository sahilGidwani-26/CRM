import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  CirclePlus,
  FolderUp,
  ListFilter,
  MoreHorizontal,
  Search,
  Target,
  TrendingUp,
  UsersRound,
  WalletMinimal,
  X,
} from "lucide-react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { CRMDashboardResponse, DashboardResponse } from "@/types/dashboard";

const MockData = import.meta.env.VITE_MOCK_DATA || false;



// Mock Data
const revenueChartData = [
  { date: "025-07-24", total: 2200 },
  { date: "Apr 6", total: 3000 },
  { date: "Apr 9", total: 2000 },
  { date: "025-07-24", total: 2780 },
  { date: "Apr 22", total: 1890 },
  { date: "Apr 29", total: 2390 },
  { date: "May 6", total: 4200 },
  { date: "May 13", total: 3100 },
  { date: "May 21", total: 4800 },
];

const bestSellingProducts = [
  { id: 1, name: "Red Sneakers", itemsSold: 402, image: "/red-sneakers.png" },
  { id: 2, name: "Sports Shoes", itemsSold: 316, image: "/sports-shoes.png" },
  { id: 3, name: "Red Scarf", itemsSold: 280, image: "/red-scarf.png" },
  { id: 4, name: "Black T-Shirt", itemsSold: 274, image: "/black-tshirt.png" },
  { id: 5, name: "Jeans", itemsSold: 195, image: "/jeans.png" },
  { id: 6, name: "Kitchen Accessory", itemsSold: 150, image: "/kitchen-accessory.png" },
];

const orderStatusData = [
  { id: 1083, customerName: "Marvin Dekidis", qtyItems: 2, amount: 34.5, paymentMethod: "E-Wallet", status: "New Order" },
  { id: 1082, customerName: "Carter Lipshitz", qtyItems: 6, amount: 60.5, paymentMethod: "Bank Transfer", status: "In Progress" },
  { id: 1081, customerName: "Addison Philips", qtyItems: 3, amount: 47.5, paymentMethod: "E-Wallet", status: "New Order" },
  { id: 1079, customerName: "Craig Siphron", qtyItems: 15, amount: 89.8, paymentMethod: "Bank Transfer", status: "On Hold" },
  { id: 1078, customerName: "Emma Johnson", qtyItems: 4, amount: 120.75, paymentMethod: "Credit Card", status: "Completed" },
  { id: 1077, customerName: "Michael Smith", qtyItems: 8, amount: 210.5, paymentMethod: "PayPal", status: "Completed" },
];

const targetDataValue = 48;

const leadsBySourceData = [
  { name: "Social", value: 275, fill: "#3b82f6" },
  { name: "Email", value: 200, fill: "#8b5cf6" },
  { name: "Call", value: 287, fill: "#14b8a6" },
  { name: "Others", value: 173, fill: "#f43f5e" },
];

const salesPipelineData = [
  { name: "Lead", value: 42.5, deals: 235, amount: "420,500", fill: "#3b82f6" },
  { name: "Qualified", value: 26.4, deals: 146, amount: "267,800", fill: "#8b5cf6" },
  { name: "Proposal", value: 15.2, deals: 84, amount: "192,400", fill: "#14b8a6" },
  { name: "Negotiation", value: 9.4, deals: 52, amount: "129,600", fill: "#f43f5e" },
  { name: "Closed Won", value: 6.5, deals: 36, amount: "87,200", fill: "#22c55e" },
];

const recentLeadsData = [
  { id: "ken99", status: "success", email: "ken99@yahoo.com", amount: "$316.00" },
  { id: "abe45", status: "success", email: "Abe45@gmail.com", amount: "$242.00" },
  { id: "monserrat44", status: "processing", email: "Monserrat44@gmail.com", amount: "$837.00" },
  { id: "silas22", status: "success", email: "Silas22@gmail.com", amount: "$874.00" },
  { id: "carmella", status: "failed", email: "carmella@hotmail.com", amount: "$721.00" },
];

import type { RevenueOverview } from '../types/dashboard';
import axios from "axios";

type RevenueChartProps = {
  data: RevenueOverview[];
};

const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} barSize={50} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} />
      <YAxis tickLine={false} axisLine={false} tickMargin={10} />
      <Tooltip
        contentStyle={{
          backgroundColor: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "6px",
        }}
        formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
        labelFormatter={(label: string) => `Date: ${label}`}
      />
      <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

type StatusType = "New Order" | "In Progress" | "On Hold" | "Completed" | "Return";

type StatusProgressProps = {
  status: StatusType;
  value: number;
  percentage?: string;
};

const StatusProgress: React.FC<StatusProgressProps> = ({ status, value, percentage }) => {
  const statusColors: Record<StatusType, string> = {
    "New Order": "bg-blue-500",
    "In Progress": "bg-amber-500",
    "On Hold": "bg-orange-500",
    Completed: "bg-green-500",
    Return: "bg-rose-500",
  };

  const percentageColor =
    status === "New Order" || status === "Completed"
      ? "text-green-500"
      : status === "In Progress"
        ? "text-amber-500"
        : status === "On Hold"
          ? "text-orange-500"
          : "text-rose-500";

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-muted-foreground">{status}</span>
        <span className="text-sm font-medium">
          {value}{" "}
          {percentage && <span className={percentageColor}>{percentage}</span>}
        </span>
      </div>
      <Progress value={value} className={`h-2 ${statusColors[status]}`} />
    </div>
  );
};

// type LeadSourceData = {
//   name: string;
//   value: number;
// };

// type LeadSourceChartProps = {
//   data: LeadSourceData[];
// };

// const LeadSourceChart: React.FC<LeadSourceChartProps> = ({ data }) => {
//   const COLORS = ["#3b82f6", "#8b5cf6", "#14b8a6", "#f43f5e"];

//   return (
//     <div className="space-y-4">
//       <ResponsiveContainer width="100%" height={200}>
//         <PieChart>
//           <Pie
//             data={data}
//             cx="50%"
//             cy="50%"
//             innerRadius={60}
//             outerRadius={80}
//             paddingAngle={2}
//             dataKey="value"
//             nameKey="name"
//             stroke="none"
//           >
//             {data.map((index: any) => (
//               <Cell
//                 key={`cell-${index}`}
//                 fill={COLORS[index % COLORS.length]}
//                 className="hover:opacity-80 cursor-pointer"
//               />
//             ))}
//           </Pie>
//           <Legend
//             layout="horizontal"
//             verticalAlign="bottom"
//             align="center"
//             iconSize={12}
//             wrapperStyle={{ paddingTop: 10 }}
//           />
//         </PieChart>
//       </ResponsiveContainer>

//       <div className="grid grid-cols-2 gap-4">
//         {data.map((entry, index) => (
//           <div key={entry.name} className="flex items-center gap-2">
//             <div
//               className="w-3 h-3 rounded-full"
//               style={{ backgroundColor: COLORS[index] }}
//             />
//             <span className="text-sm font-medium">{entry.name}</span>
//             <span className="ml-auto text-sm text-muted-foreground">
//               {Math.round(
//                 (entry.value /
//                   data.reduce((sum, item) => sum + item.value, 0)) *
//                 100
//               )}
//               %
//             </span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };




interface LeadSourceChartProps {
  data: {
    [key: string]: number;
  };
}

const LeadSourceChart: React.FC<LeadSourceChartProps> = ({ data }) => {
  const COLORS = ["#3b82f6", "#8b5cf6", "#14b8a6", "#f43f5e", "#f59e0b", "#64748b"];

  // Convert object into same array format as before
  const chartData = Object?.entries(data)?.map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value
  }));

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {chartData.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                className="hover:opacity-80 cursor-pointer"
              />
            ))}
          </Pie>
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            iconSize={12}
            wrapperStyle={{ paddingTop: 10 }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-4">
        {chartData.map((entry, index) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span className="text-sm font-medium">{entry.name}</span>
            <span className="ml-auto text-sm text-muted-foreground">
              {Math.round(
                (entry.value /
                  chartData.reduce((sum, item) => sum + item.value, 0)) *
                100
              )}
              %
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};



type PipelineStage = {
  name: string;
  value: number;
  deals: number;
  amount: number;
  fill: string;
};

type SalesPipelineChartProps = {
  data: PipelineStage[];
};

const SalesPipelineChart: React.FC<SalesPipelineChartProps> = ({ data }) => (
  <div className="space-y-6">
    <div className="h-2.5 w-full bg-secondary rounded-full overflow-hidden flex">
      {data.map((item) => (
        <div
          key={item.name}
          className="h-full"
          style={{
            width: `${item.value}%`,
            backgroundColor: item.fill,
          }}
          title={`${item.name}: ${item.deals} deals`}
        />
      ))}
    </div>
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.name} className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: item.fill }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center">
              <span className="font-medium truncate">{item.name}</span>
              <span className="ml-2 text-sm text-muted-foreground whitespace-nowrap">
                {item.deals} deals · ${item.amount}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.value}%`,
                    backgroundColor: item.fill,
                  }}
                />
              </div>
              <span className="w-12 text-right text-sm text-muted-foreground">
                {Math.round(item.value)}%
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);


type TargetProgressProps = {
  value: number;
};

const TargetProgress: React.FC<TargetProgressProps> = ({ value }) => (
  <div className="flex items-center gap-4">
    <div className="relative w-16 h-16">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="80%"
          outerRadius="100%"
          data={[{ name: "Target", value, fill: "#f97316" }]}
          startAngle={90}
          endAngle={450}
          barSize={8}
        >
          <RadialBar background dataKey="value" cornerRadius={4} />
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-lg font-bold"
            fill="hsl(var(--foreground))"
          >
            {value}%
          </text>
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
    <p className="text-sm text-muted-foreground flex-1">
      You have completed <span className="font-medium text-orange-500">{value}%</span> of your target
    </p>
  </div>
);

// Modal Components
type OrderStatus = "New Order" | "In Progress" | "Completed" | "On Hold";
type PaymentMethod = "Credit Card" | "Bank Transfer" | "E-Wallet" | "PayPal";

type AddOrderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: {
    customerName: string;
    qtyItems: number;
    amount: number;
    paymentMethod: PaymentMethod;
    status: OrderStatus;
  }) => void;
};

const AddOrderModal: React.FC<AddOrderModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    customerName: "",
    qtyItems: "",
    amount: "",
    paymentMethod: "Credit Card" as PaymentMethod,
    status: "New Order" as OrderStatus,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      qtyItems: parseInt(formData.qtyItems),
      amount: parseFloat(formData.amount),
    });
    setFormData({
      customerName: "",
      qtyItems: "",
      amount: "",
      paymentMethod: "Credit Card",
      status: "New Order",
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Order</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Fields... same as your original */}
        </form>
      </DialogContent>
    </Dialog>
  );
};

type LeadStatus = "success" | "processing" | "failed";

type AddLeadModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: { email: string; amount: string; status: LeadStatus }) => void;
};

const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    email: "",
    amount: "",
    status: "success" as LeadStatus,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      amount: formData.amount.startsWith("$") ? formData.amount : `$${formData.amount}`,
    });
    setFormData({ email: "", amount: "", status: "success" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email address"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Amount</label>
            <Input
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="Enter amount (e.g., 500.00)"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              value={formData.status}
              onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
              className="w-full p-2 border rounded-md"
            >
              <option value="success">Success</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <DialogFooter>
            <Button type="submit">Add Lead</Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

type DueDateOption = "Today" | "Tomorrow" | "Next Week";

type AddTaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: { title: string; description: string; dueDate: DueDateOption }) => void;
};

const AddTaskModal: React.FC<AddTaskModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "Today" as DueDateOption,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    setFormData({ title: "", description: "", dueDate: "Today" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter task title"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter task description"
              className="w-full p-2 border rounded-md min-h-[80px]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Due Date</label>
            <select
              value={formData.dueDate}
              onChange={(e: any) => setFormData({ ...formData, dueDate: e.target.value })}
              className="w-full p-2 border rounded-md"
            >
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
              <option value="Next Week">Next Week</option>
            </select>
          </div>
          <DialogFooter>
            <Button type="submit">Add Task</Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

type AddProductModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: { name: string; itemsSold: number; image: string }) => void;
};

const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: "",
    itemsSold: "",
    image: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      itemsSold: parseInt(formData.itemsSold),
    });
    setFormData({ name: "", itemsSold: "", image: "" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter product name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Items Sold</label>
            <Input
              type="number"
              value={formData.itemsSold}
              onChange={(e) => setFormData({ ...formData, itemsSold: e.target.value })}
              placeholder="Enter number of items sold"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Image URL</label>
            <Input
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="Enter image URL"
              required
            />
          </div>
          <DialogFooter>
            <Button type="submit">Add Product</Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Main Dashboard Component
export default function Dashboard() {
  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  const [dashboard, setDashboard] = useState<DashboardResponse>();
  const [crmDashboard, setCrmDashboard] = useState<CRMDashboardResponse>();

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/dashboard/sales?tenantId=687e22457d7e94b99a86c566`)
      .then(res => res.json())
      .then(data => setDashboard(data))
      .catch(err => console.error(err));
    fetch(`${API_BASE_URL}/api/dashboard/crm?tenantId=687e22457d7e94b99a86c566`)
      .then(res => res.json())
      .then(data => setCrmDashboard(data))
      .catch(err => console.error(err));

  }, []);



  console.log(dashboard?.revenueOverview)
  console.log(dashboard)
  console.log(crmDashboard)

  const [searchOrderTerms, setSearchOrderTerms] = useState("");

  const lowerTerm = searchOrderTerms.toLowerCase();

  const filteredOrders = dashboard?.recentOrders?.filter(order =>
    order.id.toLowerCase().includes(lowerTerm) ||
    order.customer.toLowerCase().includes(lowerTerm) ||
    order.status.toLowerCase().includes(lowerTerm) ||
    order.paymentMethod.toLowerCase().includes(lowerTerm) ||
    order.amount.toString().includes(lowerTerm)
  )




  const [searchLeadsTerms, setLeadsOrderTerms] = useState("");

  const lowerTermLeads = searchLeadsTerms.toLowerCase();

  const filteredLeads = crmDashboard?.recentLeads?.filter(item =>
    Object.values(item).some(value =>
      String(value).toLowerCase().includes(lowerTermLeads)
    )
  );





  const [orders, setOrders] = useState(orderStatusData);
  const [leads, setLeads] = useState(recentLeadsData);
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Follow up with Acme Inc.",
      description: "Send proposal and schedule meeting",
      dueDate: "Today",
      completed: false,
    },
    {
      id: 2,
      title: "Prepare quarterly report",
      description: "Compile sales data and forecasts",
      dueDate: "Tomorrow",
      completed: false,
    },
    {
      id: 3,
      title: "Update customer profiles",
      description: "Verify contact information",
      dueDate: "Yesterday",
      completed: true,
    },
  ]);
  const [products, setProducts] = useState(bestSellingProducts);
  const [selectedOrders, setSelectedOrders] = useState<(string | number)[]>([]);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);

  const salesPipelineEmptyData = [
    {
      "name": "Lead",
      "value": 0,
      "deals": 0,
      "amount": 0,
      "fill": "#3b82f6"
    },
    {
      "name": "Qualified",
      "value": 0,
      "deals": 0,
      "amount": 0,
      "fill": "#8b5cf6"
    },
    {
      "name": "Proposal",
      "value": 0,
      "deals": 0,
      "amount": 0,
      "fill": "#14b8a6"
    },
    {
      "name": "Negotiation",
      "value": 0,
      "deals": 0,
      "amount": 0,
      "fill": "#f43f5e"
    },
    {
      "name": "Closed Won",
      "value": 0,
      "deals": 0,
      "amount": 0,
      "fill": "#22c55e"
    }
  ]


  // CRUD Operations
  const addOrder = (newOrder: any) => {
    setOrders([...orders, { ...newOrder, id: Date.now() }]);
    setShowAddOrderModal(false);
  };

  const deleteOrder = (orderId: any) => {
    setOrders(orders.filter((order) => order.id !== orderId));
    setSelectedOrders(selectedOrders.filter((id) => id !== orderId));
  };

  const deleteSelectedOrders = () => {
    setOrders([]);
    setSelectedOrders([]);
  };

  const addLead = (newLead: any) => {
    setLeads([...leads, { ...newLead, id: `lead_${Date.now()}` }]);
    setShowAddLeadModal(false);
  };

  const deleteLead = (leadId: any) => {
    // setLeads(crmDashboard?.recentLeads?.filter((lead) => lead.id !== leadId));
    setSelectedLeads(selectedLeads.filter((id) => id !== leadId));
  };

  const deleteSelectedLeads = () => {
    setLeads([]);
    setSelectedLeads([]);
  };

  const addTask = async (newTask: any) => {
    try {
      // Send POST request to backend
      const token = localStorage.getItem("token"); // or however you store it
      console.log(token)
      const response = await axios.post(`${API_BASE_URL}/api/tasks/create-task`, newTask, {
        // headers: {
        //   Authorization: `Bearer ${token}`,
        // },
      });

      // Assuming backend returns task data in response.data.data
      const createdTask = response.data.data;

      // Update local state

      // Close modal
      setShowAddTaskModal(false);

      console.log("Task added successfully:", createdTask);
    } catch (error: any) {
      console.error("Error adding task:", error.response?.data || error.message);
    }
  };



  const deleteTask = (taskId: any) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  const toggleTaskCompletion = (taskId: any) => {
    // setTasks(
    //   crmDashboard?.tasks?.map((task) =>
    //     task.id === taskId ? { ...task, completed: !task.completed } : task
    //   )
    // );
  };

  const addProduct = (newProduct: any) => {
    setProducts([...products, { ...newProduct, id: Date.now() }]);
    setShowAddProductModal(false);
  };

  const deleteProduct = (productId: any) => {
    setProducts(products.filter((product) => product.id !== productId));
  };

  const toggleOrderSelection = (id: any) => {
    setSelectedOrders((prev: any) => (
      prev.includes(id)
        ? prev.filter((id: any) => id !== id)
        : [...prev, id]
    ));
  };

  const toggleLeadSelection = (leadId: any) => {
    setSelectedLeads((prev: any) => (
      prev.includes(leadId)
        ? prev.filter((id: any) => id !== leadId)
        : [...prev, leadId]
    ));
  };

  // Fix your functions
  const selectAllOrders = () => {
    setSelectedOrders([]);
  };

  const selectAllLeads = () => {
    setSelectedLeads([]);
  };





  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto space-y-10">
        {/* Sales Dashboard Section */}
        <section>
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Sales Dashboard</h1>
            <p className="text-muted-foreground">Overview of your sales performance at a glance</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                <WalletMinimal className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">Rs.{dashboard?.stats?.totalBalance}</div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +3.6% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                <Activity className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">Rs.{dashboard?.stats?.totalIncome}</div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +2.5% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expense</CardTitle>
                <BriefcaseBusiness className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">Rs.{dashboard?.stats?.totalExpense}</div>
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <ArrowUpRight className="mr-1 h-3.5 w-3.5 rotate-45" />
                  -6.0% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales Tax</CardTitle>
                <UsersRound className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">Rs.{dashboard?.stats?.totalSalesTax}</div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +5.0% from last month
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
                <CardDescription>Last 28 days performance</CardDescription>
              </CardHeader>
              <CardContent>
                <RevenueChart data={dashboard?.revenueOverview ?? []} />
                {/* <RevenueChart data={revenueChartData} /> */}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Best Selling Products</CardTitle>
                    <CardDescription>Top 6 products by sales</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddProductModal(true)}
                  >
                    <CirclePlus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dashboard?.bestSellingProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center p-2 rounded-md hover:bg-muted/50 group"
                    >
                      <Avatar className="h-8 w-8 mr-3">
                        <AvatarImage src={product.image} alt={product.name} />
                        <AvatarFallback>{product.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                      </div>
                      <Badge variant="secondary" className="ml-auto">
                        {product.itemsSold} sold
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteProduct(product.id)}
                        className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      >
                        <X className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <Card className="mt-6">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Order Status</CardTitle>
                  <CardDescription>Current order status distribution</CardDescription>
                </div>
                <div className="flex items-center gap-3 mt-3 sm:mt-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={searchOrderTerms} onChange={(e) => { setSearchOrderTerms(e.target.value) }} className="pl-9 w-full sm:w-[250px]" placeholder="Search orders..." />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddOrderModal(true)}
                  >
                    <CirclePlus className="h-4 w-4 mr-1" />
                    Add Order
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <ListFilter className="h-4 w-4 mr-1" />
                        Columns
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Checkbox id="col-status" defaultChecked />
                        <label htmlFor="col-status" className="ml-2">
                          Status
                        </label>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Checkbox id="col-email" defaultChecked />
                        <label htmlFor="col-email" className="ml-2">
                          Email
                        </label>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Checkbox id="col-amount" defaultChecked />
                        <label htmlFor="col-amount" className="ml-2">
                          Amount
                        </label>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
                <StatusProgress status="New Order" value={43} percentage="+0.5%" />
                <StatusProgress status="In Progress" value={12} percentage="-0.3%" />
                <StatusProgress status="Completed" value={40} percentage="+0.5%" />
                <StatusProgress status="Return" value={2} percentage="-0.5%" />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={selectedOrders.length === dashboard?.recentOrders.length}
                        onCheckedChange={selectAllOrders}
                        aria-label="Select all orders"
                      />
                    </TableHead>
                    <TableHead>ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders?.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedOrders.includes(`${order.id}`)}
                          onCheckedChange={() => toggleOrderSelection(order.id)}
                          aria-label={`Select order ${order.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">#{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.items}</TableCell>
                      <TableCell className="font-medium">Rs. {order?.amount?.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{order.paymentMethod}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            order.status === "delivered"
                              ? "default"      // success-like
                              : order.status === "confirmed"
                                ? "secondary"  // in-between state
                                : order.status === "shipped"
                                  ? "outline"  // in-progress state
                                  : "destructive" // pending or anything else
                          }
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteOrder(order.id)}
                          >
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  {selectedOrders.length} of {orders.length} row(s) selected
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={selectedOrders.length === 0}
                    onClick={deleteSelectedOrders}
                  >
                    Archive Selected
                  </Button>
                  <Button variant="outline" size="sm">Previous</Button>
                  <Button variant="outline" size="sm">Next</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>


        <hr className="my-12 border-t border-dashed" />


        {/* CRM Dashboard Section */}
        <section>
          <div className="mb-6">
            <h1 className="text-3xl font-bold">CRM Dashboard</h1>
            <p className="text-muted-foreground">Manage customer relationships and leads</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-orange-500" />
                  Sales Target Completion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TargetProgress value={targetDataValue} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                <UsersRound className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{crmDashboard?.totals?.customers}</div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +10.4% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Deals</CardTitle>
                <BriefcaseBusiness className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{crmDashboard?.totals?.deals}</div>
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <ArrowUpRight className="mr-1 h-3.5 w-3.5 rotate-45" />
                  -0.8% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <WalletMinimal className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">RS.{crmDashboard?.totals?.revenue}</div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +20.1% from last month
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Leads by Source</CardTitle>
                    <CardDescription>Distribution of leads by acquisition channel</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <FolderUp className="h-4 w-4 mr-1" />
                    Export Data
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* <LeadSourceChart data={leadsBySourceData} /> */}
                <LeadSourceChart data={crmDashboard?.leadsBySource || {
                  "email": 0,
                  "call": 0,
                  "social": 0,
                  "other": 0,
                  "null": 6,
                  "website": 2
                }} />
              </CardContent>
            </Card>
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Pipeline</CardTitle>
                  <CardDescription>Current deals in your pipeline</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* <SalesPipelineChart data={salesPipelineData} /> */}
                  <SalesPipelineChart
                    data={
                      (crmDashboard?.salesPipeline
                        ? crmDashboard.salesPipeline.map(stage => ({
                          ...stage,
                          amount: typeof stage.amount === "string" ? Number(stage.amount.replace(/[^0-9.-]+/g, "")) : stage.amount
                        }))
                        : salesPipelineEmptyData)
                    }
                  />
                </CardContent>
              </Card>
              <Card className="flex-1">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Tasks</CardTitle>
                      <CardDescription>Manage your upcoming tasks</CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAddTaskModal(true)}
                    >
                      <CirclePlus className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {crmDashboard?.tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`flex items-start p-3 border rounded-lg hover:bg-muted/50 group ${task.completed ? "bg-muted/50" : ""
                          }`}
                      >
                        <Checkbox
                          id={`task-${task.id}`}
                          checked={task.completed}
                          onCheckedChange={() => toggleTaskCompletion(task.id)}
                          className="mt-1"
                        />
                        <div className="ml-3 flex-1 min-w-0">
                          <label
                            htmlFor={`task-${task.id}`}
                            className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""
                              }`}
                          >
                            {task.title}
                          </label>
                          <p
                            className={`text-sm text-muted-foreground ${task.completed ? "line-through" : ""
                              }`}
                          >
                            {task.description}
                          </p>
                        </div>
                        <Badge variant={task.completed ? "secondary" : "outline"} className="ml-2 mt-1">
                          {task.completed ? "Completed" : `Due ${task.dueDate}`}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteTask(task.id)}
                          className="h-6 w-6 opacity-0 group-hover:opacity-100"
                        >
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          <Card className="mt-6">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Recent Leads</CardTitle>
                  <CardDescription>New potential customers</CardDescription>
                </div>
                <div className="flex items-center gap-3 mt-3 sm:mt-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={searchLeadsTerms} onChange={(e) => { setLeadsOrderTerms(e.target.value) }} className="pl-9 w-full sm:w-[250px]" placeholder="Filter leads..." />
                  </div>
                  {/* <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddLeadModal(true)}
                  >
                    <CirclePlus className="h-4 w-4 mr-1" />
                    Add Lead
                  </Button> */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <ListFilter className="h-4 w-4 mr-1" />
                        Columns
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Checkbox id="col-status" defaultChecked />
                        <label htmlFor="col-status" className="ml-2">
                          Status
                        </label>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Checkbox id="col-email" defaultChecked />
                        <label htmlFor="col-email" className="ml-2">
                          Email
                        </label>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Checkbox id="col-amount" defaultChecked />
                        <label htmlFor="col-amount" className="ml-2">
                          Amount
                        </label>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={selectedLeads.length === leads.length}
                        onCheckedChange={selectAllLeads}
                        aria-label="Select all leads"
                      />
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads?.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <Checkbox
                          // checked={selectedLeads.includes(lead.id)}
                          onCheckedChange={() => toggleLeadSelection(lead.id)}
                          aria-label={`Select lead ${lead.id}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            lead.status === "qualified"
                              ? "bg-green-500 text-white"
                              : lead.status === "new"
                                ? "bg-blue-500 text-white"
                                : lead.status === "contacted"
                                  ? "bg-yellow-500 text-black"
                                  : lead.status === "lost"
                                    ? "bg-red-500 text-white"
                                    : "bg-gray-300 text-black"
                          }
                        >
                          {lead.status}
                        </Badge>

                      </TableCell>
                      <TableCell className="font-mono">{lead.email}</TableCell>
                      <TableCell className="text-right font-medium">{lead.amount}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteLead(lead.id)}
                          >
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  {selectedLeads.length} of {crmDashboard?.recentLeads?.length} row(s) selected
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={selectedLeads.length === 0}
                    onClick={deleteSelectedLeads}
                  >
                    Archive Selected
                  </Button>
                  <Button variant="outline" size="sm">Previous</Button>
                  <Button variant="outline" size="sm">Next</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
      <AddOrderModal isOpen={showAddOrderModal} onClose={() => setShowAddOrderModal(false)} onAdd={addOrder} />
      <AddLeadModal isOpen={showAddLeadModal} onClose={() => setShowAddLeadModal(false)} onAdd={addLead} />
      <AddTaskModal isOpen={showAddTaskModal} onClose={() => setShowAddTaskModal(false)} onAdd={addTask} />
      <AddProductModal isOpen={showAddProductModal} onClose={() => setShowAddProductModal(false)} onAdd={addProduct} />
    </div>
  );
}