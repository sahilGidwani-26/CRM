// src/pages/SalesPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Sale interface
interface Sale {
  id: string;
  customerName: string;
  saleDate: string; // YYYY-MM-DD
  amount: number;
  status: "Pending" | "Completed" | "Cancelled";
  productsSold: string; // Simple string for now, could be string[] or a separate interface later
  salesperson: string; // Could be linked to employee ID later
  notes?: string;
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/sales";

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterStatus, setFilterStatus] = useState<Sale["status"] | "All">(
    "All"
  );
  const [filterSalesperson, setFilterSalesperson] = useState<string | "All">(
    "All"
  );
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [saleCustomerName, setSaleCustomerName] = useState("");
  const [saleDate, setSaleDate] = useState("");
  const [saleAmount, setSaleAmount] = useState<string>(""); // Use string for input, convert to number
  const [saleStatus, setSaleStatus] = useState<Sale["status"]>("Pending");
  const [saleProductsSold, setSaleProductsSold] = useState("");
  const [saleSalesperson, setSaleSalesperson] = useState("");
  const [saleNotes, setSaleNotes] = useState("");

  const mockSalespersons = ["Clark Kent", "Lois Lane", "Diana Prince"];

  // Fetch sales on mount
  useEffect(() => {
    const fetchSales = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch sales");
        const data: Sale[] = await response.json();
        setSales(data);
      } catch (error) {
        console.error("Error fetching sales:", error);
      }
    };
    fetchSales();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingSale) {
      setSaleCustomerName(editingSale.customerName);
      setSaleDate(editingSale.saleDate);
      setSaleAmount(editingSale.amount.toString());
      setSaleStatus(editingSale.status);
      setSaleProductsSold(editingSale.productsSold);
      setSaleSalesperson(editingSale.salesperson);
      setSaleNotes(editingSale.notes || "");
      setShowForm(true);
    } else {
      setSaleCustomerName("");
      setSaleDate("");
      setSaleAmount("");
      setSaleStatus("Pending");
      setSaleProductsSold("");
      setSaleSalesperson("");
      setSaleNotes("");
    }
  }, [editingSale]);

  const handleCloseForm = () => {
    setEditingSale(null);
    setShowForm(false);
  };

  const handleSubmitSale = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !saleCustomerName.trim() ||
        !saleDate.trim() ||
        !saleAmount.trim() ||
        !saleProductsSold.trim() ||
        !saleSalesperson.trim()
      ) {
        alert(
          "Customer Name, Sale Date, Amount, Products Sold, and Salesperson are required."
        );
        return;
      }

      const amountNum = parseFloat(saleAmount);
      if (isNaN(amountNum) || amountNum <= 0) {
        alert("Amount must be a positive number.");
        return;
      }

      const saleData = {
        customerName: saleCustomerName,
        saleDate: saleDate,
        amount: amountNum,
        status: saleStatus,
        productsSold: saleProductsSold,
        salesperson: saleSalesperson,
        notes: saleNotes,
      };

      try {
        const url = editingSale
          ? `${API_BASE_URL}/${editingSale.id}`
          : API_BASE_URL;
        const method = editingSale ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(saleData),
        });

        if (!response.ok) throw new Error("Failed to save sale");
        const savedSale: Sale = await response.json();

        if (editingSale) {
          setSales((prev) =>
            prev.map((s) => (s.id === savedSale.id ? savedSale : s))
          );
        } else {
          setSales((prev) => [savedSale, ...prev]);
        }

        handleCloseForm();
      } catch (error) {
        console.error("Error saving sale:", error);
        alert("Failed to save sale.");
      }
    },
    [
      editingSale,
      saleCustomerName,
      saleDate,
      saleAmount,
      saleStatus,
      saleProductsSold,
      saleSalesperson,
      saleNotes,
    ]
  );

  const handleDeleteSale = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this sale record?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setSales((prev) => prev.filter((s) => s.id !== id));
          if (editingSale?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting sale:", error);
          alert("Failed to delete sale.");
        }
      }
    },
    [editingSale]
  );

  const filteredAndSearchedSales = useMemo(() => {
    let result = sales;

    if (filterStatus !== "All") {
      result = result.filter((sale) => sale.status === filterStatus);
    }
    if (filterSalesperson !== "All") {
      result = result.filter((sale) => sale.salesperson === filterSalesperson);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (sale) =>
          sale.customerName.toLowerCase().includes(lowerCaseSearchTerm) ||
          sale.productsSold.toLowerCase().includes(lowerCaseSearchTerm) ||
          sale.salesperson.toLowerCase().includes(lowerCaseSearchTerm) ||
          sale.notes?.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      const dateA = new Date(a.saleDate).getTime();
      const dateB = new Date(b.saleDate).getTime();
      if (dateA !== dateB) return dateB - dateA;

      const statusOrder = { Pending: 3, Completed: 2, Cancelled: 1 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [sales, filterStatus, filterSalesperson, searchTerm]);

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";
  const primaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 bg-gray-900 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-200 text-gray-800 hover:bg-gray-300";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Sales Records</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Sales
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer, product..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className={labelStyle}>
              Status
            </label>
            <select
              id="filterStatus"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as Sale["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterSalesperson" className={labelStyle}>
              Salesperson
            </label>
            <select
              id="filterSalesperson"
              value={filterSalesperson}
              onChange={(e) =>
                setFilterSalesperson(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Salespersons</option>
              {mockSalespersons.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("All");
                setFilterSalesperson("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingSale(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Sale
            </button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10">
            <div className="relative p-4 w-full max-w-2xl max-h-full">
              {/* Modal content */}
              <div className="relative bg-white rounded-lg shadow-sm">
                {/* Modal header */}
                <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {editingSale ? "Edit Sale" : "Add Sale"}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                  >
                    <svg
                      className="w-3 h-3"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 14 14"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                      />
                    </svg>
                    <span className="sr-only">Close modal</span>
                  </button>
                </div>
                {/* Modal body */}
                <form onSubmit={handleSubmitSale} className="p-4 md:p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="saleCustomerName" className={labelStyle}>
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="saleCustomerName"
                        value={saleCustomerName}
                        onChange={(e) => setSaleCustomerName(e.target.value)}
                        placeholder="e.g., Acme Corp"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="saleDate" className={labelStyle}>
                        Sale Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="saleDate"
                        value={saleDate}
                        onChange={(e) => setSaleDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="saleAmount" className={labelStyle}>
                        Amount ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="saleAmount"
                        value={saleAmount}
                        onChange={(e) => setSaleAmount(e.target.value)}
                        placeholder="e.g., 500.00"
                        className={inputStyle}
                        step="0.01"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="saleStatus" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="saleStatus"
                        value={saleStatus}
                        onChange={(e) =>
                          setSaleStatus(e.target.value as Sale["status"])
                        }
                        className={inputStyle}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="saleProductsSold" className={labelStyle}>
                        Products Sold <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="saleProductsSold"
                        value={saleProductsSold}
                        onChange={(e) => setSaleProductsSold(e.target.value)}
                        placeholder="List products..."
                        className={`${inputStyle} min-h-[60px]`}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="saleSalesperson" className={labelStyle}>
                        Salesperson <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="saleSalesperson"
                        value={saleSalesperson}
                        onChange={(e) => setSaleSalesperson(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Salesperson</option>
                        {mockSalespersons.map((sp) => (
                          <option key={sp} value={sp}>
                            {sp}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="saleNotes" className={labelStyle}>
                        Notes
                      </label>
                      <textarea
                        id="saleNotes"
                        value={saleNotes}
                        onChange={(e) => setSaleNotes(e.target.value)}
                        placeholder="Any additional notes..."
                        className={`${inputStyle} min-h-[60px]`}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button type="submit" className={primaryButton}>
                      {editingSale ? "Update Sale" : "Add Sale"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Sales List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedSales.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">
                No sales records found!
              </p>
              <p>Adjust your filters or add a new sale.</p>
            </div>
          ) : (
            filteredAndSearchedSales.map((sale) => (
              <div
                key={sale.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingSale?.id === sale.id ? "ring-2 ring-gray-900" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {sale.customerName}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      sale.status === "Completed"
                        ? "bg-green-100 text-green-800"
                        : sale.status === "Pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {sale.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  <strong>Products:</strong> {sale.productsSold}
                </p>
                <div className="text-xs text-gray-500 mb-4 flex-grow">
                  <p>
                    <strong>Salesperson:</strong> {sale.salesperson}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(sale.saleDate).toLocaleDateString("en-US", {
                      timeZone: "UTC",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  {sale.notes && (
                    <p className="mt-2 text-xs italic">Notes: {sale.notes}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span className="text-lg font-bold text-gray-900">
                    ${sale.amount.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingSale(sale)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteSale(sale.id)}
                      className="h-8 px-3 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
