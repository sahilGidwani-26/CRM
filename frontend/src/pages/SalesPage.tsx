import { useState, useCallback, useMemo, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Sales Records</h1>
      </header>
      <div className="max-w-full mx-auto">
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Sales
            </label>
            <Input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer, product..."
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <Select
              value={filterStatus}
              onValueChange={(value) => setFilterStatus(value as Sale["status"] | "All")}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterSalesperson" className="block text-sm font-medium text-gray-700 mb-1">
              Salesperson
            </label>
            <Select
              value={filterSalesperson}
              onValueChange={(value) => setFilterSalesperson(value as string | "All")}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Salespersons" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Salespersons</SelectItem>
                {mockSalespersons.map((sp) => (
                  <SelectItem key={sp} value={sp}>
                    {sp}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFilterStatus("All");
                setFilterSalesperson("All");
                setSearchTerm("");
              }}
            >
              Clear Filters
            </Button>
            <Button
              onClick={() => {
                setEditingSale(null);
                setShowForm(true);
              }}
            >
              Add New Sale
            </Button>
          </div>
        </div>

        {showForm && (
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingSale ? "Edit Sale" : "Add Sale"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitSale} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="saleCustomerName" className="block text-sm font-medium text-gray-700">Customer Name <span className="text-red-500">*</span></label>
                    <Input type="text" id="saleCustomerName" value={saleCustomerName} onChange={(e) => setSaleCustomerName(e.target.value)} placeholder="e.g., Acme Corp" required />
                  </div>
                  <div>
                    <label htmlFor="saleDate" className="block text-sm font-medium text-gray-700">Sale Date <span className="text-red-500">*</span></label>
                    <Input type="date" id="saleDate" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} required />
                  </div>
                  <div>
                    <label htmlFor="saleAmount" className="block text-sm font-medium text-gray-700">Amount ($) <span className="text-red-500">*</span></label>
                    <Input type="number" id="saleAmount" value={saleAmount} onChange={(e) => setSaleAmount(e.target.value)} placeholder="e.g., 500.00" step="0.01" required />
                  </div>
                  <div>
                    <label htmlFor="saleStatus" className="block text-sm font-medium text-gray-700">Status</label>
                    <Select value={saleStatus} onValueChange={(value:any) => setSaleStatus(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="saleProductsSold" className="block text-sm font-medium text-gray-700">Products Sold <span className="text-red-500">*</span></label>
                    <Input>
                      <textarea id="saleProductsSold" value={saleProductsSold} onChange={(e) => setSaleProductsSold(e.target.value)} placeholder="List products..." className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 min-h-[60px]" required />
                    </Input>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="saleSalesperson" className="block text-sm font-medium text-gray-700">Salesperson <span className="text-red-500">*</span></label>
                    <Select value={saleSalesperson} onValueChange={setSaleSalesperson} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Salesperson" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Select Salesperson</SelectItem>
                        {mockSalespersons.map((sp) => (
                          <SelectItem key={sp} value={sp}>
                            {sp}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="saleNotes" className="block text-sm font-medium text-gray-700">Notes</label>
                    <Input>
                      <textarea id="saleNotes" value={saleNotes} onChange={(e) => setSaleNotes(e.target.value)} placeholder="Any additional notes..." className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 min-h-[60px]" />
                    </Input>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCloseForm}>Cancel</Button>
                  <Button type="submit">{editingSale ? "Update Sale" : "Add Sale"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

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
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${editingSale?.id === sale.id ? "ring-2 ring-gray-900" : ""
                  }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {sale.customerName}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${sale.status === "Completed"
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
                    <Button
                      onClick={() => setEditingSale(sale)}
                      variant="outline"
                      size="sm"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDeleteSale(sale.id)}
                      variant="destructive"
                      size="sm"
                    >
                      Delete
                    </Button>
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