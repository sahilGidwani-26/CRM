import { useState, useCallback, useMemo, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ColumnDef } from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, UserRoundPen } from "lucide-react";

// Define the Customer interface
interface Customer {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address?: string;
  gstNumber?: string;
  createdAt?: string;
  status?: "Active" | "Inactive" | "Lead";
  company?: string;
}

// Define the API response data structure
interface ApiCustomer {
  _id: string;
  id: string;
  tenantId: {
    _id: string;
    companyName: string;
    subdomain: string;
  };
  customerName: string;
  email: string;
  phone: string;
  address?: string;
  gstNumber?: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  status?: "Active" | "Inactive" | "Lead";
  companyName?: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data: ApiCustomer | ApiCustomer[] | null;
  error?: string;
}

const API_BASE_URL = "http://localhost:5000/api/customers";

export default function CustomersPage() {
  const { token, subdomain } = useContext(AuthContext);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCompany, setCustomerCompany] = useState("");
  const [customerStatus, setCustomerStatus] = useState<Customer["status"]>("Active");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerGstNumber, setCustomerGstNumber] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      if (!token) {
        setError("No authentication token available");
        setCustomers([]);
        return;
      }
      try {
        const response = await fetch(API_BASE_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
            "x-tenant-subdomain": subdomain,
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) throw new Error("Failed to fetch customers");
        const data: ApiResponse = await response.json();
        if (data.success && Array.isArray(data.data)) {
          const transformedCustomers = data.data.map((item: ApiCustomer) => ({
            id: item.id, // Use _id from individual response since getCustomers transforms to id
            customerName: item.customerName,
            email: item.email,
            phone: item.phone,
            address: item.address,
            gstNumber: item.gstNumber,
            createdAt: item.createdAt,
            status: item.status,
            company: item.companyName, // Map companyName to company
          })) as unknown as Customer[];
          setCustomers(transformedCustomers);
        } else {
          throw new Error(data.message || "No customer data returned");
        }
        setError(null);
      } catch (error: any) {
        console.error("Error fetching customers:", error.message);
        setError(error.message || "Failed to load customers");
        setCustomers([]);
      }
    };
    fetchCustomers();
  }, [token, subdomain]);

  useEffect(() => {
    if (editingCustomer) {
      setCustomerName(editingCustomer.customerName || "");
      setCustomerEmail(editingCustomer.email || "");
      setCustomerPhone(editingCustomer.phone || "");
      setCustomerCompany(editingCustomer.company || "");
      setCustomerStatus(editingCustomer.status || "Active");
      setCustomerAddress(editingCustomer.address || "");
      setCustomerGstNumber(editingCustomer.gstNumber || "");
      setShowForm(true);
    } else {
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCustomerCompany("");
      setCustomerStatus("Active");
      setCustomerAddress("");
      setCustomerGstNumber("");
    }
  }, [editingCustomer]);

  const handleCloseForm = () => {
    setEditingCustomer(null);
    setShowForm(false);
  };

  const handleSubmitCustomer = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!customerName.trim() || !customerEmail.trim()) {
        alert("Customer Name and Email are required.");
        return;
      }

      const customerData = {
        customerName,
        email: customerEmail,
        phone: customerPhone,
        companyName: customerCompany, // Use companyName to match backend schema
        status: customerStatus,
        address: customerAddress,
        gstNumber: customerGstNumber,
      };

      try {
        console.log("Editing customer:", editingCustomer); // Debug log
        const url = editingCustomer
          ? `${API_BASE_URL}/update/${editingCustomer.id}`
          : `${API_BASE_URL}/create/customer`;
        const method = editingCustomer ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "x-tenant-subdomain": subdomain,
          },
          body: JSON.stringify(customerData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to save customer");
        }
        const data: ApiResponse = await response.json();
        if (data.success && data.data) {
          let savedCustomer: Customer;
          if (Array.isArray(data.data)) {
            savedCustomer = data.data.map((item: ApiCustomer) => ({
              id: item.id,
              customerName: item.customerName,
              email: item.email,
              phone: item.phone,
              address: item.address,
              gstNumber: item.gstNumber,
              createdAt: item.createdAt,
              status: item.status,
              company: item.companyName,
            }))[0] as unknown as Customer;
          } else {
            savedCustomer = {
              id: (data.data as ApiCustomer).id,
              customerName: (data.data as ApiCustomer).customerName,
              email: (data.data as ApiCustomer).email,
              phone: (data.data as ApiCustomer).phone,
              address: (data.data as ApiCustomer).address,
              gstNumber: (data.data as ApiCustomer).gstNumber,
              createdAt: (data.data as ApiCustomer).createdAt,
              status: (data.data as ApiCustomer).status,
              company: (data.data as ApiCustomer).companyName,
            } as unknown as Customer;
          }

          if (editingCustomer) {
            setCustomers((prev) =>
              prev.map((c) => (c.id === savedCustomer.id ? savedCustomer : c))
            );
          } else {
            setCustomers((prev) => [savedCustomer, ...prev]);
          }
          handleCloseForm();
        } else {
          throw new Error(data.message || "No customer data returned");
        }
      } catch (error: any) {
        console.error("Error saving customer:", error.message);
        alert("Failed to save customer.");
      }
    },
    [
      editingCustomer,
      customerName,
      customerEmail,
      customerPhone,
      customerCompany,
      customerStatus,
      customerAddress,
      customerGstNumber,
      token,
      subdomain,
    ]
  );

  const handleDeleteCustomer = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this customer?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "x-tenant-subdomain": subdomain,
            },
          });
          if (!response.ok) throw new Error("Failed to delete");
          setCustomers((prev) => prev.filter((c) => c.id !== id));
          if (editingCustomer?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting customer:", error);
          alert("Failed to delete customer.");
        }
      }
    },
    [editingCustomer, token, subdomain]
  );

  const [filterStatus, setFilterStatus] = useState<Customer["status"] | "All">(
    "All"
  );
  const [searchTerm, setSearchTerm] = useState<string>("");

  const filteredAndSearchedCustomers = useMemo(() => {
    if (!Array.isArray(customers)) {
      console.warn("customers is not an array:", customers);
      return [];
    }
    return customers
      .filter((customer) => {
        if (filterStatus === "All") return true;
        return customer.status === filterStatus;
      })
      .filter((customer) => {
        const term = searchTerm.toLowerCase();
        return (
          (customer.customerName?.toLowerCase() || "").includes(term) ||
          (customer.email?.toLowerCase() || "").includes(term) ||
          (customer.company?.toLowerCase() || "").includes(term)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || "").getTime() -
          new Date(a.createdAt || "").getTime()
      );
  }, [customers, filterStatus, searchTerm]);

  const columns: ColumnDef<Customer>[] = [
    { accessorKey: "customerName", header: "Name" },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "address", header: "Address" },
    { accessorKey: "company", header: "Company" },
    { accessorKey: "status", header: "Status" },
    { accessorKey: "createdAt", header: "Created At" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditingCustomer(row.original)}
          >
            <UserRoundPen className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleDeleteCustomer(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: filteredAndSearchedCustomers,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
      </header>
      <div className="max-w-full mx-auto">
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Customers
            </label>
            <Input
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, company..."
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <Select
              value={filterStatus}
              onValueChange={(value) => setFilterStatus(value as Customer["status"] | "All")}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Lead">Lead</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFilterStatus("All");
                setSearchTerm("");
              }}
            >
              Clear Filters
            </Button>
            <Button
              onClick={() => {
                setEditingCustomer(null);
                setShowForm(true);
              }}
            >
              Add New Customer
            </Button>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    {error || "No customers found!"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCustomer ? "Edit Customer" : "Add Customer"}
              </DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Please fill in the customer details below.
            </DialogDescription>
            <form onSubmit={handleSubmitCustomer} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="customerName" className="block text-sm font-medium text-gray-700">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="customerCompany" className="block text-sm font-medium text-gray-700">
                    Company
                  </label>
                  <Input
                    id="customerCompany"
                    value={customerCompany}
                    onChange={(e) => setCustomerCompany(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="customerAddress" className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <Input
                    id="customerAddress"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="customerGstNumber" className="block text-sm font-medium text-gray-700">
                    GST Number
                  </label>
                  <Input
                    id="customerGstNumber"
                    value={customerGstNumber}
                    onChange={(e) => setCustomerGstNumber(e.target.value)}
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="customerStatus" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <Select
                    value={customerStatus}
                    onValueChange={(value) => setCustomerStatus(value as Customer["status"])}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                      <SelectItem value="Lead">Lead</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCustomer ? "Update Customer" : "Add Customer"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}