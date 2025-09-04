import React, { useState, useMemo, useEffect, useContext } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  FolderUp,
  Search,
  Target,
  TrendingUp,
  UsersRound,
  WalletMinimal,
  X,
  Loader2,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type {
  CRMDashboardResponse,
} from "@/types/dashboard";
import axios from "axios";
import { AuthContext } from "@/contexts/AuthContext";
import { toast } from "react-toastify";

// --- START: DATA STRUCTURES FROM LeadsPage.tsx and SalesPage.tsx ---

// From LeadsPage.tsx
interface Lead {
  _id: string;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    status: "new" | "contacted" | "qualified" | "lost";
    source?: string;
    leadSource?: string;
  };
  customFields: Record<string, any>;
  createdAt: string;
}

// From SalesPage.tsx
interface SaleItem {
  _id: string;
  partName: string;
  quantity: number;
  rate: number;
  total: number;
}

interface Sale {
  _id: string;
  customerName: string;
  orderNumber: string;
  referredBy?: string;
  items: SaleItem[];
  totalAmount: number;
  status: "pending" | "completed" | "cancelled";
  saleDate: string;
}

// --- END: DATA STRUCTURES ---

// Child components (SummaryBarChart, MetricsPieChart, etc.) remain unchanged...
const SummaryBarChart = ({
  data,
}: {
  data: { name: string; value: number }[];
}) => (
  <ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip
        contentStyle={{
          backgroundColor: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "6px",
        }}
        formatter={(value: number, name: string, props) => {
          if (
            props.payload.name === "Pending Amt" ||
            props.payload.name === "Total Revenue"
          ) {
            console.log(name)
            return [
              `Rs.${value.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Value",
            ];
          }
          return [value, "Count"];
        }}
      />
      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
        {data.map((entry, index) => (
          <Cell
            key={`cell-${index} ${entry}`}
            fill={["#3b82f6", "#16a34a", "#f97316", "#ef4444"][index % 4]}
          />
        ))}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

const MetricsPieChart = ({
  data,
}: {
  data: { name: string; value: number }[];
}) => {
  const COLORS: Record<string, string> = {
    "Total Leads": "#3b82f6",
    "Total Revenue": "#16a34a",
    "Pending Leads": "#f97316",
    "Pending Amt": "#ef4444",
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No data to display.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {data.map((entry) => (
              <Cell
                key={`cell-${entry.name}`}
                fill={COLORS[entry.name] || "#64748b"}
                className="hover:opacity-80 cursor-pointer"
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === "Pending Amt" || name === "Total Revenue") {
                return [
                  `Rs.${value.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`,
                  "Value",
                ];
              }
              return [value, "Count"];
            }}
          />
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            iconSize={12}
            wrapperStyle={{ paddingTop: 10 }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-x-8 gap-y-4">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[entry.name] || "#64748b" }}
            />
            <span className="text-sm font-medium">{entry.name}</span>
            <span className="ml-auto text-sm text-muted-foreground">
              {entry.name === "Pending Amt" || entry.name === "Total Revenue"
                ? `Rs.${entry.value.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
type StatusType =
  | "New Order"
  | "In Progress"
  | "On Hold"
  | "Completed"
  | "RMA"
  | "pending"
  | "completed"
  | "cancelled";

type StatusProgressProps = {
  status: StatusType;
  count: number;
  progressPercentage: number;
};

const StatusProgress: React.FC<StatusProgressProps> = ({
  status,
  count,
  progressPercentage,
}) => {
  const statusColors: Record<StatusType, string> = {
    "New Order": "bg-blue-500",
    "In Progress": "bg-amber-500",
    pending: "bg-amber-500",
    "On Hold": "bg-orange-500",
    Completed: "bg-green-500",
    completed: "bg-green-500",
    RMA: "bg-rose-500",
    cancelled: "bg-rose-500",
  };
  const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-muted-foreground">
          {statusLabel}
        </span>
        <span className="text-sm font-medium">{count}</span>
      </div>
      <Progress
        value={progressPercentage}
        className={`h-2 ${statusColors[status]}`}
      />
    </div>
  );
};
interface LeadSourceChartProps {
  data: {
    [key: string]: number;
  };
}

const LeadSourceChart: React.FC<LeadSourceChartProps> = ({ data }) => {
  const COLORS = [
    "#3b82f6",
    "#8b5cf6",
    "#14b8a6",
    "#f43f5e",
    "#f59e0b",
    "#64748b",
  ];

  const chartData = Object.entries(data || {}).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value,
  }));

  if (chartData.length === 0) {
    return (
      <div className="text-center text-muted-foreground">
        No lead source data available.
      </div>
    );
  }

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
// Other child components (SalesPipelineChart, TargetProgress, Modals) remain unchanged...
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
      You have completed{" "}
      <span className="font-medium text-orange-500">{value}%</span> of your
      target
    </p>
  </div>
);
// Main Dashboard Component
export default function Dashboard() {
  const API_BASE_URL = `${import.meta.env.VITE_API_URL}`;
  const { token /*, tenantId*/ } = useContext(AuthContext);

  const [crmDashboard, setCrmDashboard] = useState<CRMDashboardResponse>();
  const [overviewChartType, setOverviewChartType] = useState<"bar" | "pie">(
    "bar"
  );

  const [leads, setLeads] = useState<Lead[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError("Authentication token is not available.");
        toast.error("Authentication token is not available.");
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      setError(null);

      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [leadsRes, salesRes, crmRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/leads`, { headers }),
          axios.get(`${API_BASE_URL}/api/sales-orders`, { headers }),
          // Removed hardcoded tenantId; backend should infer from token
          // If you must pass it: { headers, params: { tenantId } }
          axios.get(`${API_BASE_URL}/api/dashboard/crm`, { headers }),
        ]);

        const leadsPayload = leadsRes.data;
        const salesPayload = salesRes.data;

        const leads =
          leadsPayload?.data ?? leadsPayload?.leads ?? leadsPayload?.items ?? [];
        const sales =
          salesPayload?.data ?? salesPayload?.sales ?? salesPayload?.orders ?? [];

        setLeads(Array.isArray(leads) ? leads : []);
        setSales(Array.isArray(sales) ? sales : []);
        setCrmDashboard(crmRes.data);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to fetch dashboard data. Please try again later.');
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to load dashboard data. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [token, API_BASE_URL]);

  const orderStatusSummary = useMemo(() => {
    if (!sales || sales.length === 0) {
      return {
        pending: { count: 0, percentage: 0 },
        completed: { count: 0, percentage: 0 },
        cancelled: { count: 0, percentage: 0 },
      };
    }
    const totalSales = sales.length;
    const pendingCount = sales.filter((s) => s.status === "pending").length;
    const completedCount = sales.filter((s) => s.status === "completed").length;
    const cancelledCount = sales.filter((s) => s.status === "cancelled").length;

    return {
      pending: {
        count: pendingCount,
        percentage: totalSales > 0 ? (pendingCount / totalSales) * 100 : 0,
      },
      completed: {
        count: completedCount,
        percentage: totalSales > 0 ? (completedCount / totalSales) * 100 : 0,
      },
      cancelled: {
        count: cancelledCount,
        percentage: totalSales > 0 ? (cancelledCount / totalSales) * 100 : 0,
      },
    };
  }, [sales]);

  // Search and selection states
  const [searchOrderTerms, setSearchOrderTerms] = useState("");
  const [selectedSales, setSelectedSales] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<Sale["status"] | "All">(
    "All"
  );
  const [filterSalesperson, setFilterSalesperson] = useState<string | "All">(
    "All"
  );
  const [searchLeadsTerms, setSearchLeadsTerms] = useState("");
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);

  const salespersons = useMemo(() => {
    if (!sales) return [];
    const uniqueSalespersons = [
      ...new Set(sales.map((sale) => sale.referredBy).filter(Boolean)),
    ] as string[];
    return uniqueSalespersons.sort();
  }, [sales]);

  const filteredSales = useMemo(() => {
    const lowerTerm = searchOrderTerms.toLowerCase();
    if (!sales) return [];
    return sales.filter((sale) => {
      const statusMatch =
        filterStatus === "All" || sale.status === filterStatus;
      const salespersonMatch =
        filterSalesperson === "All" || sale.referredBy === filterSalesperson;
      const searchMatch =
        !lowerTerm ||
        sale._id.toLowerCase().includes(lowerTerm) ||
        sale.customerName.toLowerCase().includes(lowerTerm) ||
        sale.status.toLowerCase().includes(lowerTerm) ||
        sale.referredBy?.toLowerCase().includes(lowerTerm) ||
        sale.items
          .map((i) => i.partName)
          .join(", ")
          .toLowerCase()
          .includes(lowerTerm) ||
        sale.totalAmount.toString().includes(lowerTerm);

      return statusMatch && salespersonMatch && searchMatch;
    });
  }, [sales, searchOrderTerms, filterStatus, filterSalesperson]);

  const filteredLeads = useMemo(() => {
    const lowerTerm = searchLeadsTerms.toLowerCase();
    if (!leads) return [];
    return leads.filter(
      (lead) =>
        !lowerTerm ||
        lead.fixedFields.name.toLowerCase().includes(lowerTerm) ||
        lead.fixedFields.email?.toLowerCase().includes(lowerTerm) ||
        lead.fixedFields.status.toLowerCase().includes(lowerTerm)
    );
  }, [leads, searchLeadsTerms]);

  // Client-side delete for UI feedback
  const deleteSale = (saleId: string) => {
    setSales((prev) => prev.filter((s) => s._id !== saleId));
    toast.success("Sale deleted successfully.");
  };
  const deleteLead = (leadId: string) => {
    setLeads((prev) => prev.filter((l) => l._id !== leadId));
    toast.success("Lead deleted successfully.");
  };

  const totalLeads = leads.length;

  const pendingLeadsCount = useMemo(
    () =>
      leads.filter(
        (lead) =>
          lead.fixedFields.status === "new" ||
          lead.fixedFields.status === "contacted"
      ).length,
    [leads]
  );

  const totalRevenue = useMemo(
    () =>
      sales
        .filter((sale) => sale.status === "completed")
        .reduce((sum, sale) => sum + sale.totalAmount, 0),
    [sales]
  );

  const pendingAmount = useMemo(
    () =>
      sales
        .filter((sale) => sale.status === "pending")
        .reduce((sum, sale) => sum + sale.totalAmount, 0),
    [sales]
  );

  const summaryChartData = useMemo(
    () => [
      { name: "Total Leads", value: totalLeads },
      { name: "Total Revenue", value: totalRevenue },
      { name: "Pending Leads", value: pendingLeadsCount },
      { name: "Pending Amt", value: pendingAmount },
    ],
    [totalLeads, totalRevenue, pendingLeadsCount, pendingAmount]
  );

  const leadsBySourceData = useMemo(() => {
    if (!leads) return {};
    return leads.reduce((acc, lead) => {
      const source = lead.fixedFields.leadSource || "other";
      acc[source.toLowerCase()] = (acc[source.toLowerCase()] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });
  }, [leads]);

  const bestSalespersonsData = useMemo(() => {
    if (sales.length === 0) return [];
    const salesByPerson = sales.reduce((acc, sale) => {
      const person = sale.referredBy || "Unknown";
      if (!acc[person]) {
        acc[person] = { totalAmount: 0, salesCount: 0 };
      }
      acc[person].totalAmount += sale.totalAmount;
      acc[person].salesCount += 1;
      return acc;
    }, {} as Record<string, { totalAmount: number; salesCount: number }>);

    return Object.entries(salesByPerson)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 6);
  }, [sales]);
  const salesPipelineEmptyData = [
    {
      name: "Lead",
      value: 0,
      deals: 0,
      amount: 0,
      fill: "#3b82f6",
    },
    {
      name: "Qualified",
      value: 0,
      deals: 0,
      amount: 0,
      fill: "#8b5cf6",
    },
    {
      name: "Proposal",
      value: 0,
      deals: 0,
      amount: 0,
      fill: "#14b8a6",
    },
    {
      name: "Negotiation",
      value: 0,
      deals: 0,
      amount: 0,
      fill: "#f43f5e",
    },
    {
      name: "Closed Won",
      value: 0,
      deals: 0,
      amount: 0,
      fill: "#22c55e",
    },
  ];
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen text-red-500">
        {error}
      </div>
    );
  }
  const selectAllSales = () => {
    if (selectedSales.length === filteredSales.length) {
      setSelectedSales([]);
    } else {
      setSelectedSales(filteredSales.map((s) => s._id));
    }
  };
  const toggleSaleSelection = (id: string) => {
    setSelectedSales((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
  const deleteSelectedSales = () => {
    if (
      window.confirm(
        `Are you sure you want to delete ${selectedSales.length} selected sales?`
      )
    ) {
      const updatedSales = sales.filter(
        (sale) => !selectedSales.includes(sale._id)
      );
      setSales(updatedSales);
      setSelectedSales([]);
      toast.success("Selected sales deleted successfully.");
    }
  };
  const selectAllLeads = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map((l: Lead) => l._id));
    }
  };
  const toggleLeadSelection = (leadId: string) => {
    setSelectedLeads((prev: any) =>
      prev.includes(leadId)
        ? prev.filter((id: any) => id !== leadId)
        : [...prev, leadId]
    );
  };
  const deleteSelectedLeads = () => {
    if (
      window.confirm(
        `Are you sure you want to delete ${selectedLeads.length} selected leads?`
      )
    ) {
      const updatedLeads = leads.filter(
        (lead) => !selectedLeads.includes(lead._id)
      );
      setLeads(updatedLeads);
      // Persist the change to localStorage
      setSelectedLeads([]);
      toast.success("Selected leads deleted successfully.");
    }
  };
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto space-y-10">
        <section>
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Sales Dashboard</h1>
            <p className="text-muted-foreground">
              Overview of your sales performance at a glance
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Leads
                </CardTitle>
                <UsersRound className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{totalLeads}</div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +3.6% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Revenue
                </CardTitle>
                <WalletMinimal className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  Rs.
                  {totalRevenue.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  From completed sales
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Leads
                </CardTitle>
                <Activity className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{pendingLeadsCount}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Leads awaiting action
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Amount
                </CardTitle>
                <WalletMinimal className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  Rs.{pendingAmount.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total value from pending sales
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Overview Chart</CardTitle>
                    <CardDescription>
                      A visual summary of key performance metrics.
                    </CardDescription>
                  </div>
                  <Select
                    value={overviewChartType}
                    onValueChange={(value) =>
                      setOverviewChartType(value as "bar" | "pie")
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select a view" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bar">Bar Chart View</SelectItem>
                      <SelectItem value="pie">Pie Chart View</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {overviewChartType === "bar" ? (
                  <SummaryBarChart data={summaryChartData} />
                ) : (
                  <MetricsPieChart data={summaryChartData} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Best Selling Person</CardTitle>
                <CardDescription>
                  Top performers by total sales amount.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {bestSalespersonsData.map((person) => (
                    <div
                      key={person.name}
                      className="flex items-center p-2 rounded-md hover:bg-muted/50"
                    >
                      <Avatar className="h-9 w-9 mr-3">
                        <AvatarFallback>
                          {person.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {person.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {person.salesCount} sale(s)
                        </p>
                      </div>
                      <Badge variant="secondary" className="ml-auto">
                        {`Rs.${person.totalAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`}
                      </Badge>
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
                  <CardDescription>
                    Current sales status distribution.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 mt-3 sm:mt-0 flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={searchOrderTerms}
                      onChange={(e) => setSearchOrderTerms(e.target.value)}
                      className="pl-9 w-full sm:w-[200px]"
                      placeholder="Search sales..."
                    />
                  </div>
                  <Select
                    value={filterStatus}
                    onValueChange={(value) =>
                      setFilterStatus(value as Sale["status"] | "All")
                    }
                  >
                    <SelectTrigger className="w-full sm:w-[150px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={filterSalesperson}
                    onValueChange={setFilterSalesperson}
                  >
                    <SelectTrigger className="w-full sm:w-[150px]">
                      <SelectValue placeholder="Filter by salesperson" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Salespersons</SelectItem>
                      {salespersons.map((sp) => (
                        <SelectItem key={sp} value={sp}>
                          {sp}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
                <StatusProgress
                  status="pending"
                  count={orderStatusSummary.pending.count}
                  progressPercentage={orderStatusSummary.pending.percentage}
                />
                <StatusProgress
                  status="completed"
                  count={orderStatusSummary.completed.count}
                  progressPercentage={orderStatusSummary.completed.percentage}
                />
                <StatusProgress
                  status="cancelled"
                  count={orderStatusSummary.cancelled.count}
                  progressPercentage={orderStatusSummary.cancelled.percentage}
                />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={
                          filteredSales.length > 0 &&
                          selectedSales.length === filteredSales.length
                        }
                        onCheckedChange={selectAllSales}
                      />
                    </TableHead>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Products Sold</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Referred By</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.length > 0 ? (
                    filteredSales.map((sale) => (
                      <TableRow key={sale._id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedSales.includes(sale._id)}
                            onCheckedChange={() =>
                              toggleSaleSelection(sale._id)
                            }
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {sale.orderNumber}
                        </TableCell>
                        <TableCell>{sale.customerName}</TableCell>
                        <TableCell>
                          {sale.items.map((i) => i.partName).join(", ")}
                        </TableCell>
                        <TableCell className="font-medium">
                          Rs. {sale.totalAmount.toFixed(2)}
                        </TableCell>
                        <TableCell>{sale.referredBy || "N/A"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              sale.status === "completed"
                                ? "default"
                                : sale.status === "pending"
                                  ? "secondary"
                                  : "destructive"
                            }
                          >
                            {sale.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteSale(sale._id)}
                          >
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center h-24">
                        No sales found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  {selectedSales.length} of {filteredSales.length} row(s)
                  selected
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={selectedSales.length === 0}
                  onClick={deleteSelectedSales}
                >
                  Delete Selected
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        <hr className="my-12 border-t border-dashed" />

        <section>
          <div className="mb-6">
            <h1 className="text-3xl font-bold">CRM Dashboard</h1>
            <p className="text-muted-foreground">
              Manage customer relationships and leads
            </p>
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
                <TargetProgress value={crmDashboard?.totals && "salesTarget" in crmDashboard.totals ? (crmDashboard.totals as any).salesTarget : 0} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Customers
                </CardTitle>
                <UsersRound className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {crmDashboard?.totals?.customers}
                </div>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  +10.4% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Deals
                </CardTitle>
                <BriefcaseBusiness className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {crmDashboard?.totals?.deals}
                </div>
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <ArrowUpRight className="mr-1 h-3.5 w-3.5 rotate-45" />
                  -0.8% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Revenue
                </CardTitle>
                <WalletMinimal className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  RS.{crmDashboard?.totals?.revenue}
                </div>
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
                    <CardDescription>
                      Distribution of leads by acquisition channel
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <FolderUp className="h-4 w-4 mr-1" />
                    Export Data
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <LeadSourceChart data={leadsBySourceData} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Sales Pipeline</CardTitle>
                <CardDescription>
                  Current deals in your pipeline
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SalesPipelineChart
                  data={
                    crmDashboard?.salesPipeline
                      ? crmDashboard.salesPipeline.map((stage: any) => ({
                        ...stage,
                        amount:
                          typeof stage.amount === "string"
                            ? Number(stage.amount.replace(/[^0-9.-]+/g, ""))
                            : stage.amount,
                      }))
                      : salesPipelineEmptyData
                  }
                />
              </CardContent>
            </Card>
          </div>
          <Card className="mt-6">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Recent Leads</CardTitle>
                  <CardDescription>
                    New potential customers from your CRM.
                  </CardDescription>
                </div>
                <div className="relative mt-3 sm:mt-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={searchLeadsTerms}
                    onChange={(e) => setSearchLeadsTerms(e.target.value)}
                    className="pl-9 w-full sm:w-[250px]"
                    placeholder="Filter leads..."
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={
                          filteredLeads.length > 0 &&
                          selectedLeads.length === filteredLeads.length
                        }
                        onCheckedChange={selectAllLeads}
                      />
                    </TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.length > 0 ? (
                    filteredLeads.map((lead) => (
                      <TableRow key={lead._id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedLeads.includes(lead._id)}
                            onCheckedChange={() =>
                              toggleLeadSelection(lead._id)
                            }
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {lead.fixedFields.name}
                        </TableCell>
                        <TableCell>{lead.fixedFields.email || "N/A"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              lead.fixedFields.status === "qualified"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {lead.fixedFields.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteLead(lead._id)}
                          >
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No leads found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  {selectedLeads.length} of {filteredLeads.length} row(s)
                  selected
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={selectedLeads.length === 0}
                  onClick={deleteSelectedLeads}
                >
                  Delete Selected
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
