import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useContext,
} from "react";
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
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {AuthContext} from "@/contexts/AuthContext";
import {FilePenLine, Trash2} from "lucide-react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {toast} from "react-toastify";

// Error Boundary Component
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    console.error("ErrorBoundary caught:", error);
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong. Please try again later.</h1>;
    }
    return this.props.children;
  }
}

// Define interfaces
interface SaleItem {
  _id: string;
  partName: string;
  serialNumber?: string;
  description: string;
  quantity: number;
  rate: number;
  warranty: string;
  gstAmount: number;
  total: number;
}

interface Customer {
  _id: string;
  customerName: string;
  email: string;
  phone: string;
  address?: string;
  companyName?: string;
  gstNumber?: string;
  status?: string;
}

interface Sale {
  _id: string;
  customerId: Customer;
  orderNumber: string;
  referredBy?: string;
  items: SaleItem[];
  totalAmount: number;
  status: "pending" | "completed" | "cancelled";
  saleDate: string;
  customerName: string;
  email: string;
  phone: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  transformedOrders: object;
  data: T | null;
  error: string | null;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/sales-orders`;

export default function SalesPage() {
  const {token} = useContext(AuthContext);
  const [sales, setSales] = useState<Sale[]>([]);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // Form States
  const [saleCustomerName, setSaleCustomerName] = useState("");
  const [saleEmail, setSaleEmail] = useState("");
  const [salePhone, setSalePhone] = useState("");
  const [saleOrderNumber, setSaleOrderNumber] = useState("");
  const [saleReferredBy, setSaleReferredBy] = useState("");
  const [saleDate, setSaleDate] = useState("");
  const [saleStatus, setSaleStatus] = useState<Sale["status"]>("pending");
  const [saleItems, setSaleItems] = useState<SaleItem[]>([
    {
      _id: "",
      partName: "",
      description: "",
      quantity: 1,
      rate: 0,
      warranty: "",
      gstAmount: 0,
      total: 0,
    },
  ]);

  // Fetch sales on mount
  useEffect(() => {
    const fetchSales = async () => {
      if (!token) {
        setError("No authentication token available");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await fetch(API_BASE_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          const errorData: ApiResponse<never> = await response.json();
          toast.error(errorData.message || "Failed to fetch sales");
          throw new Error(errorData.message || "Failed to fetch sales");
        }
        const data: ApiResponse<Sale[]> = await response.json();
        console.log(data);
        // setSales(data.data?.filter(s => s && s._id && s.orderNumber && s.customerId) || []);
        const ordersArray = Array.isArray(data.transformedOrders)
          ? data.transformedOrders
          : Object.values(data.transformedOrders ?? {});
        setSales(ordersArray.filter(s => s && s._id && s.orderNumber));
        // toast.success(data.message || "Sales fetched successfully");
        // setSales(
        //   data.data?.filter(
        //     (s) => s && s._id && s.orderNumber && s.customerId
        //   ) || []
        // );
         setError(null);
      } catch (error: any) {
        toast.error(error.message || "Failed to load sales data");
        console.error("Error fetching sales:", error);
        setError(error.message || "Failed to load sales data");
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, [token]);

  // Populate form when editing
  useEffect(() => {
    if (editingSale) {
      setSaleCustomerName(editingSale.customerName);
      setSaleEmail(editingSale.email);
      setSalePhone(editingSale.phone);
      setSaleOrderNumber(editingSale.orderNumber);
      setSaleReferredBy(editingSale.referredBy || "");
      setSaleDate(new Date(editingSale.saleDate).toISOString().split("T")[0]);
      setSaleStatus(editingSale.status);
      setSaleItems(editingSale.items);
      setShowForm(true);
    } else {
      setSaleCustomerName("");
      setSaleEmail("");
      setSalePhone("");
      setSaleOrderNumber("");
      setSaleReferredBy("");
      setSaleDate("");
      setSaleStatus("pending");
      setSaleItems([
        {
          _id: "",
          partName: "",
          description: "",
          quantity: 1,
          rate: 0,
          warranty: "",
          gstAmount: 0,
          total: 0,
        },
      ]);
    }
    setFormError(null);
  }, [editingSale]);

  const handleCloseForm = () => {
    setEditingSale(null);
    setShowForm(false);
    setFormError(null);
  };

  const handleAddItem = () => {
    setSaleItems([
      ...saleItems,
      {
        _id: "",
        partName: "",
        description: "",
        quantity: 1,
        rate: 0,
        warranty: "",
        gstAmount: 0,
        total: 0,
      },
    ]);
  };

  const handleItemChange = (
    index: number,
    field: keyof SaleItem,
    value: any
  ) => {
    const updatedItems = [...saleItems];
    updatedItems[index] = {...updatedItems[index], [field]: value};
    // Calculate total for the item
    if (field === "quantity" || field === "rate" || field === "gstAmount") {
      const quantity =
        field === "quantity" ? Number(value) : updatedItems[index].quantity;
      const rate = field === "rate" ? Number(value) : updatedItems[index].rate;
      const gstAmount =
        field === "gstAmount" ? Number(value) : updatedItems[index].gstAmount;
      updatedItems[index].total = quantity * rate + gstAmount;
    }
    setSaleItems(updatedItems);
  };

  const handleRemoveItem = (index: number) => {
    setSaleItems(saleItems.filter((_, i) => i !== index));
  };

  const handleSubmitSale = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);

      if (
        !saleCustomerName.trim() ||
        !saleEmail.trim() ||
        !salePhone.trim() ||
        !saleOrderNumber.trim() ||
        !saleDate
      ) {
        setFormError(
          "Customer Name, Email, Phone, Order Number, and Sale Date are required."
        );
        toast.warn("Please fill in all required fields.");
        return;
      }

      if (
        !saleItems.every(
          (item) => item.partName.trim() && item.quantity > 0 && item.rate >= 0
        )
      ) {
        setFormError(
          "All items must have a valid part name, quantity, and rate."
        );
        toast.warn("Please ensure all items are valid.");
        return;
      }

      const saleData = {
        customerName: saleCustomerName,
        email: saleEmail,
        phone: salePhone,
        orderNumber: saleOrderNumber,
        referredBy: saleReferredBy,
        saleDate: saleDate,
        status: saleStatus,
        items: saleItems,
        totalAmount: saleItems.reduce((sum, item) => sum + item.total, 0),
      };

      try {
        const url = editingSale
          ? `${API_BASE_URL}/${editingSale._id}`
          : API_BASE_URL;
        const method = editingSale ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(saleData),
        });

        if (!response.ok) {
          const errorData: ApiResponse<never> = await response.json();
          toast.error(errorData.message || "Failed to save sale");
          throw new Error(errorData.message || "Failed to save sale");
        }
        const savedSale: ApiResponse<Sale> = await response.json();
        if (editingSale) {
          setSales((prev) =>
            prev.map((s) =>
              s._id === savedSale.data!._id ? savedSale.data! : s
            )
          );
        } else {
          setSales((prev) => [savedSale.data!, ...prev]);
        }
        toast.success(`Sale ${editingSale ? "updated" : "added"} successfully`);
        handleCloseForm();
      } catch (error: any) {
        toast.error(error.message || "Failed to save sale.");
        console.error("Error saving sale:", error);
        setFormError(error.message || "Failed to save sale.");
      }
    },
    [
      editingSale,
      saleCustomerName,
      saleEmail,
      salePhone,
      saleOrderNumber,
      saleReferredBy,
      saleDate,
      saleStatus,
      saleItems,
      token,
    ]
  );

  const handleDeleteSale = useCallback(
    async (id: string) => {
      if (!window.confirm("Are you sure you want to delete this sale record?"))
        return;
      try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          const errorData: ApiResponse<never> = await response.json();
          toast.error(errorData.message || "Failed to delete sale");
          throw new Error(errorData.message || "Failed to delete sale");
        }
        toast.success(
          (await response.json()).message || "Sale deleted successfully"
        );
        setSales((prev) => prev.filter((s) => s._id !== id));
        if (editingSale?._id === id) {
          handleCloseForm();
        }
      } catch (error: any) {
        toast.error(error.message || "Failed to delete sale.");
        console.error("Error deleting sale:", error);
        setFormError(error.message || "Failed to delete sale.");
      }
    },
    [editingSale, token]
  );

  const filteredAndSearchedSales = useMemo(() => {
    let result = sales;
    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
    if (lowerCaseSearchTerm) {
      result = result.filter(
        (sale) =>
          sale.customerName.toLowerCase().includes(lowerCaseSearchTerm) ||
          sale.orderNumber.toLowerCase().includes(lowerCaseSearchTerm) ||
          sale.email.toLowerCase().includes(lowerCaseSearchTerm) ||
          sale.phone.includes(lowerCaseSearchTerm) ||
          sale.items.some(
            (item) =>
              item.partName.toLowerCase().includes(lowerCaseSearchTerm) ||
              item.description.toLowerCase().includes(lowerCaseSearchTerm)
          )
      );
    }
    return result.sort(
      (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime()
    );
  }, [sales, searchTerm]);

  const paginatedSales = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredAndSearchedSales.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSearchedSales, page, pageSize]);

  const totalPages = useMemo(
    () => Math.ceil(filteredAndSearchedSales.length / pageSize),
    [filteredAndSearchedSales, pageSize]
  );

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
        <header className="flex justify-between items-center mb-8 pb-4 border-b">
          <h1 className="text-2xl font-bold text-gray-800">Sales Records</h1>
        </header>
        <div className="max-w-full mx-auto">
          {error && <div className="text-red-500 mb-4">{error}</div>}
          {loading && <div className="text-gray-500 mb-4">Loading...</div>}
          {!loading && (
            <>
              <div className="mb-8 flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label
                    htmlFor="search"
                    className={labelStyle}
                  >
                    Search Sales
                  </label>
                  <Input
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by customer, order number, or items..."
                    className={inputStyle}
                  />
                </div>
                <div className="min-w-[160px]">
                  <label
                    htmlFor="filterStatus"
                    className={labelStyle}
                  >
                    Status
                  </label>
                  <Select
                    value={saleStatus}
                    onValueChange={(value) =>
                      setSaleStatus(value as Sale["status"])
                    }
                  >
                    <SelectTrigger className={inputStyle}>
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("");
                      setSaleStatus("pending");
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

              {paginatedSales.length === 0 ? (
                <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
                  <p className="text-xl font-semibold mb-2">
                    No sales records found!
                  </p>
                  <p>Adjust your filters or add a new sale.</p>
                </div>
              ) : (
                <Table>
                  <TableCaption>Recent Sales Orders</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order No</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedSales.map((sale) => (
                      <TableRow key={sale._id}>
                        <TableCell>{sale.orderNumber}</TableCell>
                        <TableCell>{sale.customerName}</TableCell>
                        <TableCell>{sale.email}</TableCell>
                        <TableCell>{sale.phone}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              sale.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : sale.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {sale.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          {sale.items.map((i) => i.partName).join(", ")}
                        </TableCell>
                        <TableCell>
                          {new Date(sale.saleDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          ${sale.totalAmount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            onClick={() => setEditingSale(sale)}
                            variant="outline"
                            size="sm"
                            disabled={sale.status === "completed"}
                          >
                            <FilePenLine className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => handleDeleteSale(sale._id)}
                            variant="outline"
                            size="sm"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4">
                  <Button
                    variant="outline"
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex gap-2">
                    {Array.from({length: totalPages}, (_, i) => i + 1).map(
                      (pageNum) => (
                        <Button
                          key={pageNum}
                          variant={page === pageNum ? "default" : "outline"}
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      )
                    )}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}

          <Dialog
            open={showForm}
            onOpenChange={setShowForm}
          >
            <DialogContent className="max-w-6xl">
              <DialogHeader>
                <DialogTitle>
                  {editingSale ? "Edit Sale" : "Add Sale"}
                </DialogTitle>
                <DialogDescription>
                  {editingSale
                    ? "Update the sale details below."
                    : "Fill in the details to add a new sale."}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[70vh] pr-2">
                {formError && (
                  <div className="text-red-500 mb-4">{formError}</div>
                )}
                <form
                  onSubmit={handleSubmitSale}
                  className="space-y-6"
                >
                  <div className="grid gap-6 mb-4 md:grid-cols-3">
                    <div>
                      <label
                        htmlFor="saleCustomerName"
                        className={labelStyle}
                      >
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="saleCustomerName"
                        value={saleCustomerName}
                        onChange={(e) => setSaleCustomerName(e.target.value)}
                        placeholder="e.g., John Doe"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="saleEmail"
                        className={labelStyle}
                      >
                        Email <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="email"
                        id="saleEmail"
                        value={saleEmail}
                        onChange={(e) => setSaleEmail(e.target.value)}
                        placeholder="e.g., john@example.com"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="salePhone"
                        className={labelStyle}
                      >
                        Phone <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="tel"
                        id="salePhone"
                        value={salePhone}
                        onChange={(e) => setSalePhone(e.target.value)}
                        placeholder="e.g., 1234567890"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="saleOrderNumber"
                        className={labelStyle}
                      >
                        Order Number <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="saleOrderNumber"
                        value={saleOrderNumber}
                        onChange={(e) => setSaleOrderNumber(e.target.value)}
                        placeholder="e.g., SO-001"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="saleReferredBy"
                        className={labelStyle}
                      >
                        Referred By
                      </label>
                      <Input
                        id="saleReferredBy"
                        value={saleReferredBy}
                        onChange={(e) => setSaleReferredBy(e.target.value)}
                        placeholder="e.g., Jane Smith"
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="saleDate"
                        className={labelStyle}
                      >
                        Sale Date <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="date"
                        id="saleDate"
                        value={saleDate}
                        onChange={(e) => setSaleDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="saleStatus"
                        className={labelStyle}
                      >
                        Status
                      </label>
                      <Select
                        value={saleStatus}
                        onValueChange={(value: any) => setSaleStatus(value)}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-3">
                      <h3 className="text-lg font-semibold mb-2">Items</h3>
                      {saleItems.map((item, index) => (
                        <div
                          key={index}
                          className="border p-4 rounded-md mb-4"
                        >
                          <div className="grid gap-4 md:grid-cols-4">
                            <div>
                              <label
                                htmlFor={`item-partName-${index}`}
                                className={labelStyle}
                              >
                                Part Name{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Input
                                id={`item-partName-${index}`}
                                value={item.partName}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "partName",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g., Hard Drive"
                                className={inputStyle}
                                required
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`item-serialNumber-${index}`}
                                className={labelStyle}
                              >
                                Serial Number
                              </label>
                              <Input
                                id={`item-serialNumber-${index}`}
                                value={item.serialNumber || ""}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "serialNumber",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g., HD123456"
                                className={inputStyle}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`item-description-${index}`}
                                className={labelStyle}
                              >
                                Description
                              </label>
                              <Input
                                id={`item-description-${index}`}
                                value={item.description}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "description",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g., 1TB HDD"
                                className={inputStyle}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`item-quantity-${index}`}
                                className={labelStyle}
                              >
                                Quantity <span className="text-red-500">*</span>
                              </label>
                              <Input
                                type="number"
                                id={`item-quantity-${index}`}
                                value={item.quantity}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "quantity",
                                    Number(e.target.value)
                                  )
                                }
                                placeholder="e.g., 1"
                                className={inputStyle}
                                min={1}
                                required
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`item-rate-${index}`}
                                className={labelStyle}
                              >
                                Rate <span className="text-red-500">*</span>
                              </label>
                              <Input
                                type="number"
                                id={`item-rate-${index}`}
                                value={item.rate}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "rate",
                                    Number(e.target.value)
                                  )
                                }
                                placeholder="e.g., 5000"
                                className={inputStyle}
                                min={0}
                                step="0.01"
                                required
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`item-warranty-${index}`}
                                className={labelStyle}
                              >
                                Warranty
                              </label>
                              <Input
                                id={`item-warranty-${index}`}
                                value={item.warranty}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "warranty",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g., 1 Year"
                                className={inputStyle}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`item-gstAmount-${index}`}
                                className={labelStyle}
                              >
                                GST Amount
                              </label>
                              <Input
                                type="number"
                                id={`item-gstAmount-${index}`}
                                value={item.gstAmount}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "gstAmount",
                                    Number(e.target.value)
                                  )
                                }
                                placeholder="e.g., 900"
                                className={inputStyle}
                                min={0}
                                step="0.01"
                              />
                            </div>
                            <div className="flex items-end">
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => handleRemoveItem(index)}
                                disabled={saleItems.length === 1}
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button
                        type="button"
                        onClick={handleAddItem}
                        className="mt-2"
                      >
                        Add Item
                      </Button>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCloseForm}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingSale ? "Update Sale" : "Add Sale"}
                    </Button>
                  </DialogFooter>
                </form>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </ErrorBoundary>
  );
}

