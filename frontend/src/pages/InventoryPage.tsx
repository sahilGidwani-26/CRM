import React, {
  useCallback,
  useMemo,
  useEffect,
  useState,
  useContext,
} from "react";
import {AuthContext} from "../contexts/AuthContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type {ColumnDef} from "@tanstack/react-table";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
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
import {FilePenLine, Trash2} from "lucide-react";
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
interface CustomField {
  _id: string;
  name: string;
  label: string;
  type: "string" | "number" | "date" | "dropdown" | "boolean" | "file";
  required: boolean;
  options?: string[];
}

interface Inventory {
  _id: string;
  tenantId: string;
  fixedFields: {
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
  };
  customFields: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  inventory: T | null;
  error: string | null;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/inventory`;
const CUSTOM_FIELDS_URL = `${
  import.meta.env.VITE_API_URL
}/api/custom-fields?module=inventory`;

export default function InventoryPage() {
  const {token} = useContext(AuthContext);
  const [inventoryItems, setInventoryItems] = useState<Inventory[]>([]);
  const [editingItem, setEditingItem] = useState<Inventory | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // Form States
  const [fixedFields, setFixedFields] = useState({
    productName: "",
    sku: "",
    quantity: 0,
    unitPrice: 0,
  });
  const [customFieldsState, setCustomFieldsState] = useState<
    Record<string, string | number | boolean | string[]>
  >({});

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError("No authentication token available");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const [inventoryResponse, customFieldsResponse] = await Promise.all([
          fetch(API_BASE_URL, {
            headers: {Authorization: `Bearer ${token}`},
          }),
          fetch(CUSTOM_FIELDS_URL, {
            headers: {Authorization: `Bearer ${token}`},
          }),
        ]);

        if (!inventoryResponse.ok) {
          const errorData: ApiResponse<never> = await inventoryResponse.json();
          toast.error(errorData.message || "Failed to fetch inventory");
          throw new Error(errorData.message || "Failed to fetch inventory");
        }
        const inventoryData: ApiResponse<Inventory[]> =
          await inventoryResponse.json();
        toast.success(
          inventoryData.message || "Inventory fetched successfully!"
        );
        setInventoryItems(
          inventoryData.inventory?.filter(
            (i) =>
              i &&
              i._id &&
              i.tenantId &&
              i.fixedFields?.productName &&
              i.fixedFields?.sku
          ) || []
        );

        if (customFieldsResponse.ok) {
          const customFieldsData: ApiResponse<CustomField[]> =
            await customFieldsResponse.json();
          toast.success(
            customFieldsData.message || "Custom fields fetched successfully!"
          );
          setCustomFields(
            customFieldsData.inventory?.filter(
              (f) => f && f._id && f.name && f.label
            ) || []
          );
        } else {
          toast.error("Failed to fetch custom fields");
          console.error(
            "Failed to fetch custom fields:",
            await customFieldsResponse.text()
          );
          setCustomFields([]);
        }

        setError(null);
      } catch (error: any) {
        toast.error(error.message || "Failed to load data");
        console.error("Error fetching data:", error);
        setError(error.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    if (editingItem) {
      setFixedFields({
        productName: editingItem.fixedFields.productName || "",
        sku: editingItem.fixedFields.sku || "",
        quantity: editingItem.fixedFields.quantity || 0,
        unitPrice: editingItem.fixedFields.unitPrice || 0,
      });
      setCustomFieldsState(editingItem.customFields || {});
      setShowForm(true);
    } else {
      setFixedFields({
        productName: "",
        sku: "",
        quantity: 0,
        unitPrice: 0,
      });
      setCustomFieldsState({});
    }
    setFormError(null);
  }, [editingItem]);

  const handleCloseForm = () => {
    setEditingItem(null);
    setShowForm(false);
    setFormError(null);
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);

      // Validate fixed fields
      if (!fixedFields.productName.trim()) {
        setFormError("Product Name is required.");
        toast.info("Product Name is required.");
        return;
      }
      if (!fixedFields.sku.trim()) {
        setFormError("SKU is required.");
        toast.info("SKU is required.");
        return;
      }
      if (fixedFields.quantity < 0) {
        setFormError("Quantity must be non-negative.");
        toast.info("Quantity must be non-negative.");
        return;
      }
      if (fixedFields.unitPrice < 0) {
        setFormError("Unit Price must be non-negative.");
        toast.info("Unit Price must be non-negative.");
        return;
      }

      // Validate custom fields
      const requiredFields = customFields.filter((field) => field.required);
      for (const field of requiredFields) {
        if (
          !customFieldsState[field.name] &&
          customFieldsState[field.name] !== false
        ) {
          setFormError(`${field.label} is required.`);
          toast.info(`${field.label} is required.`);
          return;
        }
      }

      const payload = {
        fixedFields,
        customFields: customFieldsState,
      };

      try {
        const url = editingItem
          ? `${API_BASE_URL}/${editingItem._id}`
          : API_BASE_URL;
        const method = editingItem ? "PUT" : "POST";
        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData: ApiResponse<never> = await response.json();
          toast.error(errorData.message || "Failed to save inventory item");
          throw new Error(
            errorData.error?.includes("duplicate key error")
              ? "This SKU already exists. Please use a unique SKU."
              : errorData.message || "Failed to save inventory item"
          );
        }
        const savedItem: ApiResponse<Inventory> = await response.json();
        if (editingItem) {
          setInventoryItems((prev) =>
            prev.map((i) =>
              i._id === savedItem.inventory!._id ? savedItem.inventory! : i
            )
          );
        } else {
          setInventoryItems((prev) => [savedItem.inventory!, ...prev]);
        }
        toast.success(
          savedItem.message ||
            `Inventory item ${editingItem ? "updated" : "added"} successfully!`
        );
        handleCloseForm();
      } catch (error: any) {
        console.error("Error saving inventory item:", error);
        toast.error(error.message || "Failed to save inventory item.");
        setFormError(error.message || "Failed to save inventory item.");
      }
    },
    [editingItem, fixedFields, customFieldsState, token, customFields]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (
        !window.confirm("Are you sure you want to delete this inventory item?")
      )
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
          toast.error(errorData.message || "Failed to delete inventory item");
          throw new Error(
            errorData.message || "Failed to delete inventory item"
          );
        }
        setInventoryItems((prev) => prev.filter((i) => i._id !== id));
        toast.success("Inventory item deleted successfully!");
      } catch (error: any) {
        console.error("Error deleting inventory item:", error);
        toast.error(error.message || "Failed to delete inventory item.");
        setFormError(error.message || "Failed to delete inventory item.");
      }
    },
    [token]
  );

  const handleCustomFieldChange = (
    fieldName: string,
    value: string | number | boolean | string[]
  ) => {
    setCustomFieldsState((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const filteredItems = useMemo(() => {
    let result = inventoryItems || [];
    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
    if (lowerCaseSearchTerm) {
      result = result.filter((item) => {
        const productName = item.fixedFields.productName || "";
        const sku = item.fixedFields.sku || "";
        const customFieldValues = Object.values(item.customFields || {})
          .join(" ")
          .toLowerCase();
        return (
          productName.toLowerCase().includes(lowerCaseSearchTerm) ||
          sku.toLowerCase().includes(lowerCaseSearchTerm) ||
          customFieldValues.includes(lowerCaseSearchTerm)
        );
      });
    }
    return result.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [inventoryItems, searchTerm]);

  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredItems.slice(startIndex, startIndex + pageSize);
  }, [filteredItems, page, pageSize]);

  const totalPages = useMemo(
    () => Math.ceil(filteredItems.length / pageSize),
    [filteredItems, pageSize]
  );

  const columns: ColumnDef<Inventory>[] = useMemo(
    () => [
      {
        accessorKey: "fixedFields.productName",
        header: "Product Name",
        cell: ({row}) => row.original.fixedFields.productName || "N/A",
      },
      {
        accessorKey: "fixedFields.sku",
        header: "SKU",
        cell: ({row}) => row.original.fixedFields.sku || "N/A",
      },
      {
        accessorKey: "fixedFields.quantity",
        header: "Quantity",
        cell: ({row}) => row.original.fixedFields.quantity ?? "0",
      },
      {
        accessorKey: "fixedFields.unitPrice",
        header: "Unit Price",
        cell: ({row}) => `₹${row.original.fixedFields.unitPrice.toFixed(2)}`,
      },
      {
        accessorKey: "createdAt",
        header: "Created At",
        cell: ({row}) => new Date(row.original.createdAt).toLocaleDateString(),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({row}) => (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditingItem(row.original)}
            >
              <FilePenLine className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(row.original._id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleDelete]
  );

  const table = useReactTable({
    data: paginatedItems,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
        <header className="flex justify-between items-center mb-8 pb-4 border-b">
          <h1 className="text-2xl font-bold text-gray-800">Inventory</h1>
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
                    Search Inventory
                  </label>
                  <Input
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by product name, SKU, or custom fields..."
                    className={inputStyle}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setSearchTerm("")}
                  >
                    Clear Search
                  </Button>
                  <Button
                    onClick={() => {
                      setEditingItem(null);
                      setShowForm(true);
                    }}
                  >
                    Add New Item
                  </Button>
                </div>
              </div>

              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead key={header.id}>
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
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
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center"
                        >
                          {error || "No inventory items found!"}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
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

          {/* Inventory Form Dialog */}
          <Dialog
            open={showForm}
            onOpenChange={setShowForm}
          >
            <DialogContent className="max-w-6xl">
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? "Edit Inventory Item" : "Add Inventory Item"}
                </DialogTitle>
                <DialogDescription>
                  {editingItem
                    ? "Update the inventory item details below."
                    : "Fill in the details to add a new inventory item."}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[70vh] pr-2">
                {formError && (
                  <div className="text-red-500 mb-4">{formError}</div>
                )}
                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  <div className="grid gap-6 mb-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <label
                        htmlFor="productName"
                        className={labelStyle}
                      >
                        Product Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="productName"
                        value={fixedFields.productName}
                        onChange={(e) =>
                          setFixedFields({
                            ...fixedFields,
                            productName: e.target.value,
                          })
                        }
                        placeholder="e.g., Laptop Charger"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sku"
                        className={labelStyle}
                      >
                        SKU <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="sku"
                        value={fixedFields.sku}
                        onChange={(e) =>
                          setFixedFields({...fixedFields, sku: e.target.value})
                        }
                        placeholder="e.g., LC-001"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="quantity"
                        className={labelStyle}
                      >
                        Quantity <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="number"
                        id="quantity"
                        value={fixedFields.quantity}
                        onChange={(e) =>
                          setFixedFields({
                            ...fixedFields,
                            quantity: Number(e.target.value),
                          })
                        }
                        placeholder="e.g., 100"
                        className={inputStyle}
                        min={0}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="unitPrice"
                        className={labelStyle}
                      >
                        Unit Price <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="number"
                        id="unitPrice"
                        value={fixedFields.unitPrice}
                        onChange={(e) =>
                          setFixedFields({
                            ...fixedFields,
                            unitPrice: Number(e.target.value),
                          })
                        }
                        placeholder="e.g., 29.99"
                        className={inputStyle}
                        min={0}
                        step="0.01"
                        required
                      />
                    </div>
                    {customFields.map((field) => (
                      <div
                        key={field._id}
                        className="flex flex-col gap-2"
                      >
                        <label
                          htmlFor={`custom-${field.name}`}
                          className={labelStyle}
                        >
                          {field.label}{" "}
                          {field.required && (
                            <span className="text-red-500">*</span>
                          )}
                        </label>
                        {field.type === "string" && (
                          <Input
                            type="text"
                            id={`custom-${field.name}`}
                            value={
                              (customFieldsState[field.name] as
                                | string
                                | undefined) || ""
                            }
                            onChange={(e) =>
                              handleCustomFieldChange(
                                field.name,
                                e.target.value
                              )
                            }
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === "number" && (
                          <Input
                            type="number"
                            id={`custom-${field.name}`}
                            value={
                              (customFieldsState[field.name] as
                                | number
                                | undefined) || ""
                            }
                            onChange={(e) =>
                              handleCustomFieldChange(
                                field.name,
                                Number(e.target.value)
                              )
                            }
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === "date" && (
                          <Input
                            type="date"
                            id={`custom-${field.name}`}
                            value={
                              customFieldsState[field.name]
                                ? new Date(
                                    customFieldsState[field.name] as string
                                  )
                                    .toISOString()
                                    .split("T")[0]
                                : ""
                            }
                            onChange={(e) =>
                              handleCustomFieldChange(
                                field.name,
                                e.target.value
                              )
                            }
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === "dropdown" && field.options && (
                          <Select
                            value={
                              (customFieldsState[field.name] as
                                | string
                                | undefined) || ""
                            }
                            onValueChange={(value) =>
                              handleCustomFieldChange(field.name, value)
                            }
                            required={field.required}
                          >
                            <SelectTrigger className={inputStyle}>
                              <SelectValue
                                placeholder={`Select ${field.label}`}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options.map((opt) => (
                                <SelectItem
                                  key={opt}
                                  value={opt}
                                >
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        {field.type === "boolean" && (
                          <Select
                            value={
                              customFieldsState[field.name]?.toString() ||
                              "false"
                            }
                            onValueChange={(value) =>
                              handleCustomFieldChange(
                                field.name,
                                value === "true"
                              )
                            }
                            required={field.required}
                          >
                            <SelectTrigger className={inputStyle}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="true">Yes</SelectItem>
                              <SelectItem value="false">No</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                        {field.type === "file" && (
                          <Input
                            type="text"
                            id={`custom-${field.name}`}
                            value={
                              (customFieldsState[field.name] as
                                | string
                                | undefined) || ""
                            }
                            onChange={(e) =>
                              handleCustomFieldChange(
                                field.name,
                                e.target.value
                              )
                            }
                            placeholder={`Enter file path for ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                      </div>
                    ))}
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
                      {editingItem ? "Update Item" : "Add Item"}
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
