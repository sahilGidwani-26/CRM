// src/pages/Dashboard.tsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom"; // Keep Link for navigation within summary cards

// Define interfaces for simplified data structures (just what we need for counts)
interface Task {
  status: string;
}
interface Customer {
  status: string;
}
interface Job {
  status: string;
}
interface AMC {
  status: string;
}
interface Sale {
  status: string;
  amount: number;
} // Added amount for totalAmount
interface Quotation {
  status: string;
  amount: number;
} // Added amount for totalAmount
interface InventoryItem {
  quantity: number;
  price: number;
} // Added price for totalValue
interface Employee {
  status: string;
}
interface Lead {
  status: string;
  value: number;
} // Added value for totalValue
interface Expense {
  status: string;
  amount: number;
} // Added amount for totalAmount

const API_BASE_URL = "http://localhost:5000/api";

export default function Dashboard() {
  // State for summary data
  const [taskSummary, setTaskSummary] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
  });
  const [customerSummary, setCustomerSummary] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [jobSummary, setJobSummary] = useState({
    total: 0,
    scheduled: 0,
    inProgress: 0,
    completed: 0,
  });
  const [amcSummary, setAmcSummary] = useState({
    total: 0,
    active: 0,
    expired: 0,
    pending: 0,
  });
  const [salesSummary, setSalesSummary] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    totalAmount: 0,
  });
  const [quotationSummary, setQuotationSummary] = useState({
    total: 0,
    sent: 0,
    accepted: 0,
    totalAmount: 0,
  });
  const [inventorySummary, setInventorySummary] = useState({
    totalItems: 0,
    lowStock: 0,
    totalValue: 0,
  });
  const [employeeSummary, setEmployeeSummary] = useState({
    total: 0,
    active: 0,
    onLeave: 0,
  });
  const [leadSummary, setLeadSummary] = useState({
    total: 0,
    new: 0,
    qualified: 0,
    converted: 0,
    totalValue: 0,
  });
  const [expenseSummary, setExpenseSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    totalAmount: 0,
  });

  // Function to fetch data from an endpoint and count statuses
  const fetchDataAndSummarize = async <
    T extends {
      status?: string;
      amount?: number;
      quantity?: number;
      price?: number;
      value?: number;
    }
  >(
    endpoint: string,
    setSummary: React.Dispatch<any>,
    statusMap: { [key: string]: string }, // Maps status values to summary keys
    options: {
      isFinancial?: boolean;
      isInventory?: boolean;
      isLeads?: boolean;
    } = {}
  ) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${endpoint}`);
      if (!response.ok) throw new Error(`Failed to fetch ${endpoint}`);
      const data: T[] = await response.json();

      let total = data.length;
      let counts: { [key: string]: number } = { total };
      let totalAmount = 0;
      let totalValue = 0; // For inventory or leads
      let lowStock = 0;

      data.forEach((item) => {
        if (item.status && statusMap[item.status]) {
          const key = statusMap[item.status];
          counts[key] = (counts[key] || 0) + 1;
        }

        if (options.isFinancial && typeof item.amount === "number") {
          totalAmount += item.amount;
        }
        if (
          options.isInventory &&
          typeof item.quantity === "number" &&
          typeof item.price === "number"
        ) {
          totalValue += item.quantity * item.price;
          if (item.quantity <= 5) {
            // Arbitrary low stock threshold
            lowStock++;
          }
        }
        if (options.isLeads && typeof item.value === "number") {
          totalValue += item.value;
        }
      });

      if (options.isFinancial) {
        setSummary({ ...counts, totalAmount: totalAmount });
      } else if (options.isInventory) {
        setSummary({
          totalItems: total,
          lowStock: lowStock,
          totalValue: totalValue,
        });
      } else if (options.isLeads) {
        setSummary({ ...counts, totalValue: totalValue });
      } else {
        setSummary(counts);
      }
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      // Fallback to default/zero counts on error
    }
  };

  useEffect(() => {
    fetchDataAndSummarize<Task>("tasks", setTaskSummary, {
      "To Do": "todo",
      "In Progress": "inProgress",
      Done: "done",
    });
    fetchDataAndSummarize<Customer>("customers", setCustomerSummary, {
      Active: "active",
      Inactive: "inactive",
    });
    fetchDataAndSummarize<Job>("jobs", setJobSummary, {
      Scheduled: "scheduled",
      "In Progress": "inProgress",
      Completed: "completed",
    });
    fetchDataAndSummarize<AMC>("amc", setAmcSummary, {
      Active: "active",
      Expired: "expired",
      Pending: "pending",
    });
    fetchDataAndSummarize<Sale>(
      "sales",
      setSalesSummary,
      {
        Pending: "pending",
        Completed: "completed",
      },
      { isFinancial: true }
    );
    fetchDataAndSummarize<Quotation>(
      "quotations",
      setQuotationSummary,
      {
        Sent: "sent",
        Accepted: "accepted",
      },
      { isFinancial: true }
    );
    fetchDataAndSummarize<InventoryItem>(
      "inventory",
      setInventorySummary,
      {},
      { isInventory: true }
    );
    fetchDataAndSummarize<Employee>("employees", setEmployeeSummary, {
      Active: "active",
      "On Leave": "onLeave",
    });
    fetchDataAndSummarize<Lead>(
      "leads",
      setLeadSummary,
      {
        New: "new",
        Qualified: "qualified",
        Converted: "converted",
      },
      { isLeads: true }
    );
    fetchDataAndSummarize<Expense>(
      "expenses",
      setExpenseSummary,
      {
        Pending: "pending",
        Approved: "approved",
      },
      { isFinancial: true }
    );
  }, []); // Empty dependency array means this runs once on mount

  // Reusable styles for consistency
  const cardStyle =
    "bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex flex-col justify-between hover:shadow-md transition-shadow duration-200";
  const cardTitleStyle = "text-md font-semibold text-gray-700 mb-2";
  const metricStyle = "text-2xl font-bold text-gray-900";
  const subMetricStyle = "text-sm text-gray-600";
  const quickLinkStyle =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-100 text-gray-800 hover:bg-gray-200 w-full";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
      </header>

      <div className="max-w-full mx-auto">
        {/* Summary Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-10">
          {/* Tasks Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Tasks Overview</h3>
            <div className="mb-4">
              <p className={metricStyle}>{taskSummary.total}</p>
              <p className={subMetricStyle}>Total Tasks</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                To Do: <span className="font-medium">{taskSummary.todo}</span>
              </p>
              <p>
                In Progress:{" "}
                <span className="font-medium">{taskSummary.inProgress}</span>
              </p>
              <p>
                Done: <span className="font-medium">{taskSummary.done}</span>
              </p>
            </div>
            <Link to="/tasks" className="mt-4 block">
              <button className={quickLinkStyle}>View All Tasks</button>
            </Link>
          </div>

          {/* Customers Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Customers</h3>
            <div className="mb-4">
              <p className={metricStyle}>{customerSummary.total}</p>
              <p className={subMetricStyle}>Total Customers</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Active:{" "}
                <span className="font-medium">{customerSummary.active}</span>
              </p>
              <p>
                Inactive:{" "}
                <span className="font-medium">{customerSummary.inactive}</span>
              </p>
            </div>
            <Link to="/customers" className="mt-4 block">
              <button className={quickLinkStyle}>Manage Customers</button>
            </Link>
          </div>

          {/* Jobs Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Jobs Overview</h3>
            <div className="mb-4">
              <p className={metricStyle}>{jobSummary.total}</p>
              <p className={subMetricStyle}>Total Jobs</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Scheduled:{" "}
                <span className="font-medium">{jobSummary.scheduled}</span>
              </p>
              <p>
                In Progress:{" "}
                <span className="font-medium">{jobSummary.inProgress}</span>
              </p>
              <p>
                Completed:{" "}
                <span className="font-medium">{jobSummary.completed}</span>
              </p>
            </div>
            <Link to="/jobs" className="mt-4 block">
              <button className={quickLinkStyle}>View All Jobs</button>
            </Link>
          </div>

          {/* Sales Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Sales</h3>
            <div className="mb-4">
              <p className={metricStyle}>
                $
                {salesSummary.totalAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className={subMetricStyle}>Total Sales Amount</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Total Records:{" "}
                <span className="font-medium">{salesSummary.total}</span>
              </p>
              <p>
                Pending:{" "}
                <span className="font-medium">{salesSummary.pending}</span>
              </p>
              <p>
                Completed:{" "}
                <span className="font-medium">{salesSummary.completed}</span>
              </p>
            </div>
            <Link to="/sales" className="mt-4 block">
              <button className={quickLinkStyle}>View Sales Records</button>
            </Link>
          </div>

          {/* Leads Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Leads</h3>
            <div className="mb-4">
              <p className={metricStyle}>{leadSummary.total}</p>
              <p className={subMetricStyle}>Total Leads</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                New: <span className="font-medium">{leadSummary.new}</span>
              </p>
              <p>
                Qualified:{" "}
                <span className="font-medium">{leadSummary.qualified}</span>
              </p>
              <p>
                Converted:{" "}
                <span className="font-medium">{leadSummary.converted}</span>
              </p>
              <p>
                Potential Value:{" "}
                <span className="font-medium">
                  $
                  {leadSummary.totalValue.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </p>
            </div>
            <Link to="/leads" className="mt-4 block">
              <button className={quickLinkStyle}>Manage Leads</button>
            </Link>
          </div>

          {/* Quotations Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Quotations</h3>
            <div className="mb-4">
              <p className={metricStyle}>
                $
                {quotationSummary.totalAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className={subMetricStyle}>Total Quoted Value</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Total Records:{" "}
                <span className="font-medium">{quotationSummary.total}</span>
              </p>
              <p>
                Sent:{" "}
                <span className="font-medium">{quotationSummary.sent}</span>
              </p>
              <p>
                Accepted:{" "}
                <span className="font-medium">{quotationSummary.accepted}</span>
              </p>
            </div>
            <Link to="/quotations" className="mt-4 block">
              <button className={quickLinkStyle}>Review Quotations</button>
            </Link>
          </div>

          {/* Inventory Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Inventory Stock</h3>
            <div className="mb-4">
              <p className={metricStyle}>{inventorySummary.totalItems}</p>
              <p className={subMetricStyle}>Different Items</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Low Stock Items:{" "}
                <span className="font-medium text-red-600">
                  {inventorySummary.lowStock}
                </span>
              </p>
              <p>
                Total Stock Value:{" "}
                <span className="font-medium">
                  $
                  {inventorySummary.totalValue.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </p>
            </div>
            <Link to="/inventory" className="mt-4 block">
              <button className={quickLinkStyle}>Manage Inventory</button>
            </Link>
          </div>

          {/* Employees Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Employees</h3>
            <div className="mb-4">
              <p className={metricStyle}>{employeeSummary.total}</p>
              <p className={subMetricStyle}>Total Employees</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Active:{" "}
                <span className="font-medium">{employeeSummary.active}</span>
              </p>
              <p>
                On Leave:{" "}
                <span className="font-medium">{employeeSummary.onLeave}</span>
              </p>
            </div>
            <Link to="/employees" className="mt-4 block">
              <button className={quickLinkStyle}>View Employees</button>
            </Link>
          </div>

          {/* AMC Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>AMC Contracts</h3>
            <div className="mb-4">
              <p className={metricStyle}>{amcSummary.total}</p>
              <p className={subMetricStyle}>Total Contracts</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Active: <span className="font-medium">{amcSummary.active}</span>
              </p>
              <p>
                Pending:{" "}
                <span className="font-medium">{amcSummary.pending}</span>
              </p>
              <p>
                Expired:{" "}
                <span className="font-medium">{amcSummary.expired}</span>
              </p>
            </div>
            <Link to="/amc" className="mt-4 block">
              <button className={quickLinkStyle}>Manage AMCs</button>
            </Link>
          </div>

          {/* Expenses Summary */}
          <div className={cardStyle}>
            <h3 className={cardTitleStyle}>Expenses</h3>
            <div className="mb-4">
              <p className={metricStyle}>
                $
                {expenseSummary.totalAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className={subMetricStyle}>Total Expense Amount</p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                Total Records:{" "}
                <span className="font-medium">{expenseSummary.total}</span>
              </p>
              <p>
                Pending:{" "}
                <span className="font-medium">{expenseSummary.pending}</span>
              </p>
              <p>
                Approved:{" "}
                <span className="font-medium">{expenseSummary.approved}</span>
              </p>
            </div>
            <Link to="/expenses" className="mt-4 block">
              <button className={quickLinkStyle}>Review Expenses</button>
            </Link>
          </div>
        </div>

        {/* Removed Quick Links Section */}
        {/*
        <section className="mt-10 pt-8 border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <Link to="/help" className={quickLinkStyle}>Get Help</Link>
                <Link to="/account" className={quickLinkStyle}>Account Settings</Link>
                <Link to="/early-access" className={quickLinkStyle}>Early Access Features</Link>
                <Link to="/download-app" className={quickLinkStyle}>Download App</Link>
            </div>
        </section>
        */}
      </div>
    </div>
  );
}
