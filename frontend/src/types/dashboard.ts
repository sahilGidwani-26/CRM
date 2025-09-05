export interface DashboardStats {
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
  totalSalesTax: number;
}

export interface RevenueOverview {
  date: string; // format: YYYY-MM-DD
  total: number;
}

export interface BestSellingProduct {
  id: string | null; // from Inventory or null if not found
  name: string;
  itemsSold: number;
  image: string; // URL or path to the product image
}

export interface OrderStatus {
  status: string;
  count: number;
}

export interface RecentOrder {
  id: string;
  customer: string;
  items: number;
  amount: number;
  status: string;
  paymentMethod: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  revenueOverview: RevenueOverview[];
  bestSellingProducts: BestSellingProduct[];
  orderStatus: OrderStatus[];
  recentOrders: RecentOrder[];
}



export interface CRMDashboardResponse {
  totals: {
    customers: number;
    deals: number;
    revenue: number;
  };
  leadsBySource: Record<string, number>; // dynamic keys like "email", "call", "website", etc.
  salesPipeline: {
    name: string;
    value: number;  // percentage
    deals: number;
    amount: string; // formatted currency
    fill: string;   // color code
  }[];
  recentLeads: {
    id: string;
    name: string;
    status: "new" | "contacted" | "qualified" | "lost" | string; // allowing extra statuses if backend changes
    email: string;
    amount: string;
    createdAt: string;
  }[];
  tasks: {
    id: string;
    title: string;
    description: string;
    dueDate: string; // formatted date
    completed: boolean;
  }[];
  leadStats: {
    total: number,
    new: number,
    contacted: number,
    qualified: number,
    lost: number
  };
  customerStats: {
    total: number,
    active: number,
    inactive: number
  };
  quotationStats: {
    total: number,
    draft: number,
    sent: number,
    accepted: number,
    rejected: number,
    totalAmount: number
  }
}
