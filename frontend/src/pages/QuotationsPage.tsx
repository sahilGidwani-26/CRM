// // // // // // // import React, { useEffect, useState, useContext } from 'react';
// // // // // // // import { useLocation, useNavigate } from 'react-router-dom';
// // // // // // // import { AuthContext } from '../contexts/AuthContext';
// // // // // // // import {
// // // // // // //   Table,
// // // // // // //   TableBody,
// // // // // // //   TableCell,
// // // // // // //   TableHead,
// // // // // // //   TableHeader,
// // // // // // //   TableRow,
// // // // // // // } from '@/components/ui/table';
// // // // // // // import {
// // // // // // //   flexRender,
// // // // // // //   getCoreRowModel,
// // // // // // //   useReactTable,
// // // // // // // } from '@tanstack/react-table';
// // // // // // // import type { ColumnDef } from '@tanstack/react-table';
// // // // // // // import { Button } from '@/components/ui/button';
// // // // // // // import { Input } from '@/components/ui/input';
// // // // // // // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // // // // // // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // // // // // // import { Checkbox } from '@/components/ui/checkbox';
// // // // // // // import { FilePenLine, Plus, Loader2, Trash2 } from 'lucide-react';
// // // // // // // import axios from 'axios';
// // // // // // // import { z } from 'zod';

// // // // // // // // Error Boundary Component
// // // // // // // interface ErrorBoundaryProps {
// // // // // // //   children: React.ReactNode;
// // // // // // // }

// // // // // // // interface ErrorBoundaryState {
// // // // // // //   hasError: boolean;
// // // // // // // }

// // // // // // // class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
// // // // // // //   state: ErrorBoundaryState = { hasError: false };

// // // // // // //   static getDerivedStateFromError(error: any): ErrorBoundaryState {
// // // // // // //     console.error('ErrorBoundary caught:', error);
// // // // // // //     return { hasError: true };
// // // // // // //   }

// // // // // // //   render() {
// // // // // // //     if (this.state.hasError) {
// // // // // // //       return <h1>Something went wrong. Please try again later.</h1>;
// // // // // // //     }
// // // // // // //     return this.props.children;
// // // // // // //   }
// // // // // // // }

// // // // // // // interface Customer {
// // // // // // //   _id: string;
// // // // // // //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// // // // // // //   customFields?: Record<string, any>;
// // // // // // // }

// // // // // // // interface Inventory {
// // // // // // //   _id: string;
// // // // // // //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// // // // // // //   customFields: Record<string, any>;
// // // // // // // }

// // // // // // // interface Quotation {
// // // // // // //   _id: string;
// // // // // // //   tenantId: string;
// // // // // // //   customerId: string | { _id: string; fixedFields: { name: string } };
// // // // // // //   leadId?: string;
// // // // // // //   quotationNumber: string;
// // // // // // //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// // // // // // //   totalAmount: number;
// // // // // // //   gstApplied: boolean;
// // // // // // //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// // // // // // //   createdAt: string;
// // // // // // // }

// // // // // // // const quotationSchema = z.object({
// // // // // // //   customerId: z.string().min(1, 'Customer is required'),
// // // // // // //   leadId: z.string().optional(),
// // // // // // //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// // // // // // //   items: z
// // // // // // //     .array(
// // // // // // //       z.object({
// // // // // // //         inventoryId: z.string().optional(),
// // // // // // //         description: z.string().min(1, 'Description is required'),
// // // // // // //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// // // // // // //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// // // // // // //         total: z.number().min(0, 'Total must be non-negative'),
// // // // // // //       })
// // // // // // //     )
// // // // // // //     .min(1, 'At least one item is required'),
// // // // // // //   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
// // // // // // //   gstApplied: z.boolean(),
// // // // // // //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // // // // // // });

// // // // // // // const API_BASE_URL = 'http://localhost:5000/api/quotations';
// // // // // // // const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// // // // // // // const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
// // // // // // // const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// // // // // // // export default function QuotationsPage() {
// // // // // // //   const { token } = useContext(AuthContext);
// // // // // // //   const navigate = useNavigate();
// // // // // // //   const location = useLocation();
// // // // // // //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// // // // // // //   const [customers, setCustomers] = useState<Customer[]>([]);
// // // // // // //   const [inventory, setInventory] = useState<Inventory[]>([]);
// // // // // // //   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
// // // // // // //   const [showForm, setShowForm] = useState(false);
// // // // // // //   const [isLoading, setIsLoading] = useState(false);
// // // // // // //   const [isSubmitting, setIsSubmitting] = useState(false);
// // // // // // //   const [error, setError] = useState<string | null>(null);
// // // // // // //   const [formError, setFormError] = useState<string | null>(null);

// // // // // // //   // Form state
// // // // // // //   const [formData, setFormData] = useState({
// // // // // // //     customerId: '',
// // // // // // //     leadId: undefined as string | undefined,
// // // // // // //     quotationNumber: '',
// // // // // // //     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // // //     totalAmount: 0,
// // // // // // //     gstApplied: false,
// // // // // // //     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
// // // // // // //   });

// // // // // // //   const axiosInstance = axios.create({
// // // // // // //     baseURL: API_BASE_URL,
// // // // // // //     headers: { Authorization: `Bearer ${token}` },
// // // // // // //   });

// // // // // // //   // Pre-fill form from lead
// // // // // // //   useEffect(() => {
// // // // // // //     if (location.state?.lead && location.state?.customerId) {
// // // // // // //       const { lead, customerId } = location.state;
// // // // // // //       setFormData({
// // // // // // //         customerId,
// // // // // // //         leadId: lead._id,
// // // // // // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // // //         totalAmount: 0,
// // // // // // //         gstApplied: false,
// // // // // // //         status: 'draft',
// // // // // // //       });
// // // // // // //       setShowForm(true);
// // // // // // //     }
// // // // // // //   }, [location.state]);

// // // // // // //   // Fetch data
// // // // // // //   useEffect(() => {
// // // // // // //     const fetchData = async () => {
// // // // // // //       if (!token) {
// // // // // // //         setError('No authentication token available');
// // // // // // //         return;
// // // // // // //       }
// // // // // // //       setIsLoading(true);
// // // // // // //       try {
// // // // // // //         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
// // // // // // //           axiosInstance.get('/'),
// // // // // // //           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // // // // //           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // // // // //         ]);
// // // // // // //         setQuotations(quotationsResponse.data.data || []);
// // // // // // //         setCustomers(customersResponse.data.data || []);
// // // // // // //         setInventory(inventoryResponse.data.data || []);
// // // // // // //         setError(null);
// // // // // // //       } catch (error: any) {
// // // // // // //         console.error('Error fetching data:', error);
// // // // // // //         setError(error.response?.data?.message || 'Failed to load data');
// // // // // // //       } finally {
// // // // // // //         setIsLoading(false);
// // // // // // //       }
// // // // // // //     };
// // // // // // //     fetchData();
// // // // // // //   }, [token]);

// // // // // // //   // Set form data when editing
// // // // // // //   useEffect(() => {
// // // // // // //     if (editingQuotation) {
// // // // // // //       setFormData({
// // // // // // //         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
// // // // // // //         leadId: editingQuotation.leadId,
// // // // // // //         quotationNumber: editingQuotation.quotationNumber,
// // // // // // //         items: editingQuotation.items.map(item => ({
// // // // // // //           ...item,
// // // // // // //           inventoryId: item.inventoryId || undefined,
// // // // // // //         })),
// // // // // // //         totalAmount: editingQuotation.totalAmount,
// // // // // // //         gstApplied: editingQuotation.gstApplied,
// // // // // // //         status: editingQuotation.status,
// // // // // // //       });
// // // // // // //       setShowForm(true);
// // // // // // //     } else {
// // // // // // //       setFormData({
// // // // // // //         customerId: '',
// // // // // // //         leadId: undefined,
// // // // // // //         quotationNumber: '',
// // // // // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // // //         totalAmount: 0,
// // // // // // //         gstApplied: false,
// // // // // // //         status: 'draft',
// // // // // // //       });
// // // // // // //     }
// // // // // // //   }, [editingQuotation]);

// // // // // // //   const handleAddItem = () => {
// // // // // // //     setFormData({
// // // // // // //       ...formData,
// // // // // // //       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // // //     });
// // // // // // //   };

// // // // // // //   const handleItemChange = (index: number, field: string, value: any) => {
// // // // // // //     const newItems = [...formData.items];
// // // // // // //     newItems[index] = { ...newItems[index], [field]: value };

// // // // // // //     if (field === 'inventoryId') {
// // // // // // //       if (value === 'manual') {
// // // // // // //         newItems[index].inventoryId = undefined;
// // // // // // //         newItems[index].description = '';
// // // // // // //         newItems[index].unitPrice = 0;
// // // // // // //         newItems[index].total = 0;
// // // // // // //       } else {
// // // // // // //         const selectedInventory = inventory.find((inv) => inv._id === value);
// // // // // // //         if (selectedInventory) {
// // // // // // //           newItems[index].inventoryId = value;
// // // // // // //           newItems[index].description = selectedInventory.fixedFields.productName;
// // // // // // //           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
// // // // // // //           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
// // // // // // //           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // // // // //             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // // // // //             return;
// // // // // // //           }
// // // // // // //         }
// // // // // // //       }
// // // // // // //     } else if (field === 'quantity' || field === 'unitPrice') {
// // // // // // //       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// // // // // // //       if (newItems[index].inventoryId) {
// // // // // // //         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
// // // // // // //         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // // // // //           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // // // // //           return;
// // // // // // //         }
// // // // // // //       }
// // // // // // //     }

// // // // // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // // // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // // // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // // // // //     setFormError(null);
// // // // // // //   };

// // // // // // //   const handleRemoveItem = (index: number) => {
// // // // // // //     const newItems = formData.items.filter((_, i) => i !== index);
// // // // // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // // // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // // // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // // // // //     setFormError(null);
// // // // // // //   };

// // // // // // //   const handleGstToggle = (checked: boolean) => {
// // // // // // //     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
// // // // // // //     const totalAmount = checked ? subtotal * 1.18 : subtotal;
// // // // // // //     setFormData({ ...formData, gstApplied: checked, totalAmount });
// // // // // // //   };

// // // // // // //   const handleCreateSalesOrder = async (quotation: Quotation) => {
// // // // // // //     try {
// // // // // // //       const salesOrderData = {
// // // // // // //         customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
// // // // // // //         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // // // //         quotationId: quotation._id,
// // // // // // //         items: quotation.items.map((item) => ({
// // // // // // //           partName: item.description,
// // // // // // //           description: item.description,
// // // // // // //           quantity: item.quantity,
// // // // // // //           rate: item.unitPrice,
// // // // // // //           warranty: '1 Year',
// // // // // // //           gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
// // // // // // //           total: item.total,
// // // // // // //         })),
// // // // // // //         totalAmount: quotation.totalAmount,
// // // // // // //         status: 'pending',
// // // // // // //       };

// // // // // // //       // Update inventory
// // // // // // //       for (const item of quotation.items) {
// // // // // // //         if (item.inventoryId) {
// // // // // // //           const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
// // // // // // //           if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
// // // // // // //             await axios.put(
// // // // // // //               `${INVENTORY_API_URL}/${inventoryItem._id}`,
// // // // // // //               {
// // // // // // //                 fixedFields: {
// // // // // // //                   ...inventoryItem.fixedFields,
// // // // // // //                   quantity: inventoryItem.fixedFields.quantity - item.quantity,
// // // // // // //                 },
// // // // // // //                 customFields: inventoryItem.customFields,
// // // // // // //               },
// // // // // // //               { headers: { Authorization: `Bearer ${token}` } }
// // // // // // //             );
// // // // // // //           } else {
// // // // // // //             throw new Error(`Insufficient inventory for ${item.description}`);
// // // // // // //           }
// // // // // // //         }
// // // // // // //       }

// // // // // // //       // Create sales order
// // // // // // //       await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
// // // // // // //         headers: { Authorization: `Bearer ${token}` },
// // // // // // //       });

// // // // // // //       // Update quotation status to accepted
// // // // // // //       await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
// // // // // // //         headers: { Authorization: `Bearer ${token}` },
// // // // // // //       });

// // // // // // //       // Refresh quotations
// // // // // // //       const response = await axiosInstance.get('/');
// // // // // // //       setQuotations(response.data.data || []);

// // // // // // //       navigate('/sales');
// // // // // // //     } catch (error: any) {
// // // // // // //       console.error('Error creating sales order:', error);
// // // // // // //       setFormError(error.message || 'Failed to create sales order.');
// // // // // // //     }
// // // // // // //   };

// // // // // // //   const handleSubmit = async (e: React.FormEvent) => {
// // // // // // //     e.preventDefault();
// // // // // // //     setFormError(null);
// // // // // // //     setIsSubmitting(true);

// // // // // // //     try {
// // // // // // //       // Omit leadId if undefined to avoid sending it as an empty string
// // // // // // //       const payload = {
// // // // // // //         ...formData,
// // // // // // //         leadId: formData.leadId || undefined,
// // // // // // //       };
// // // // // // //       quotationSchema.parse(payload);
// // // // // // //       if (editingQuotation) {
// // // // // // //         await axiosInstance.put(`/${editingQuotation._id}`, payload);
// // // // // // //         if (formData.status === 'accepted') {
// // // // // // //           await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
// // // // // // //         }
// // // // // // //       } else {
// // // // // // //         await axiosInstance.post('/', payload);
// // // // // // //       }
// // // // // // //       const response = await axiosInstance.get('/');
// // // // // // //       setQuotations(response.data.data || []);
// // // // // // //       setShowForm(false);
// // // // // // //       setEditingQuotation(null);
// // // // // // //     } catch (error: any) {
// // // // // // //       console.error('Error saving quotation:', error);
// // // // // // //       setFormError(error.response?.data?.message || 'Failed to save quotation.');
// // // // // // //     } finally {
// // // // // // //       setIsSubmitting(false);
// // // // // // //     }
// // // // // // //   };

// // // // // // //   const columns: ColumnDef<Quotation>[] = [
// // // // // // //     {
// // // // // // //       accessorKey: 'quotationNumber',
// // // // // // //       header: 'Quotation Number',
// // // // // // //     },
// // // // // // //     {
// // // // // // //       accessorKey: 'customerId',
// // // // // // //       header: 'Customer',
// // // // // // //       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
// // // // // // //     },
// // // // // // //     {
// // // // // // //       accessorKey: 'totalAmount',
// // // // // // //       header: 'Total Amount',
// // // // // // //       cell: ({ row }) => row.original.totalAmount.toFixed(2),
// // // // // // //     },
// // // // // // //     {
// // // // // // //       accessorKey: 'gstApplied',
// // // // // // //       header: 'GST Applied',
// // // // // // //       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
// // // // // // //     },
// // // // // // //     {
// // // // // // //       accessorKey: 'status',
// // // // // // //       header: 'Status',
// // // // // // //     },
// // // // // // //     {
// // // // // // //       id: 'actions',
// // // // // // //       header: 'Actions',
// // // // // // //       cell: ({ row }) => (
// // // // // // //         <div className="flex gap-2">
// // // // // // //           <Button
// // // // // // //             variant="ghost"
// // // // // // //             size="sm"
// // // // // // //             onClick={() => setEditingQuotation(row.original)}
// // // // // // //             title="Edit Quotation"
// // // // // // //           >
// // // // // // //             <FilePenLine className="h-4 w-4" />
// // // // // // //           </Button>
// // // // // // //           {row.original.status === 'sent' && (
// // // // // // //             <Button
// // // // // // //               variant="outline"
// // // // // // //               size="sm"
// // // // // // //               onClick={() => handleCreateSalesOrder(row.original)}
// // // // // // //               title="Create Sales Order"
// // // // // // //             >
// // // // // // //               Create Sales Order
// // // // // // //             </Button>
// // // // // // //           )}
// // // // // // //         </div>
// // // // // // //       ),
// // // // // // //     },
// // // // // // //   ];

// // // // // // //   const table = useReactTable({
// // // // // // //     data: quotations,
// // // // // // //     columns,
// // // // // // //     getCoreRowModel: getCoreRowModel(),
// // // // // // //   });

// // // // // // //   const inputStyle = 'border rounded-md p-2';
// // // // // // //   const labelStyle = 'text-sm font-medium';

// // // // // // //   return (
// // // // // // //     <ErrorBoundary>
// // // // // // //       <div className="p-4">
// // // // // // //         <div className="flex justify-between items-center mb-4">
// // // // // // //           <h1 className="text-2xl font-bold">Quotations</h1>
// // // // // // //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// // // // // // //             <Plus className="h-4 w-4" /> Add Quotation
// // // // // // //           </Button>
// // // // // // //         </div>

// // // // // // //         {isLoading ? (
// // // // // // //           <div className="flex justify-center">
// // // // // // //             <Loader2 className="h-8 w-8 animate-spin" />
// // // // // // //           </div>
// // // // // // //         ) : (
// // // // // // //           <Table>
// // // // // // //             <TableHeader>
// // // // // // //               {table.getHeaderGroups().map((headerGroup) => (
// // // // // // //                 <TableRow key={headerGroup.id}>
// // // // // // //                   {headerGroup.headers.map((header) => (
// // // // // // //                     <TableHead key={header.id}>
// // // // // // //                       {flexRender(header.column.columnDef.header, header.getContext())}
// // // // // // //                     </TableHead>
// // // // // // //                   ))}
// // // // // // //                 </TableRow>
// // // // // // //               ))}
// // // // // // //             </TableHeader>
// // // // // // //             <TableBody>
// // // // // // //               {table.getRowModel().rows.map((row) => (
// // // // // // //                 <TableRow key={row.id}>
// // // // // // //                   {row.getVisibleCells().map((cell) => (
// // // // // // //                     <TableCell key={cell.id}>
// // // // // // //                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // // // // // //                     </TableCell>
// // // // // // //                   ))}
// // // // // // //                 </TableRow>
// // // // // // //               ))}
// // // // // // //             </TableBody>
// // // // // // //           </Table>
// // // // // // //         )}

// // // // // // //         <Dialog open={showForm} onOpenChange={setShowForm}>
// // // // // // //           <DialogContent className="max-w-4xl">
// // // // // // //             <DialogHeader>
// // // // // // //               <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
// // // // // // //             </DialogHeader>
// // // // // // //             <form onSubmit={handleSubmit} className="space-y-4">
// // // // // // //               {formError && <div className="text-red-500">{formError}</div>}
// // // // // // //               <div>
// // // // // // //                 <label className={labelStyle}>Customer</label>
// // // // // // //                 <Select
// // // // // // //                   value={formData.customerId}
// // // // // // //                   onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// // // // // // //                 >
// // // // // // //                   <SelectTrigger className={inputStyle}>
// // // // // // //                     <SelectValue placeholder="Select customer" />
// // // // // // //                   </SelectTrigger>
// // // // // // //                   <SelectContent>
// // // // // // //                     {customers.map((customer) => (
// // // // // // //                       <SelectItem key={customer._id} value={customer._id}>
// // // // // // //                         {customer.fixedFields.name}
// // // // // // //                       </SelectItem>
// // // // // // //                     ))}
// // // // // // //                   </SelectContent>
// // // // // // //                 </Select>
// // // // // // //               </div>
// // // // // // //               <div>
// // // // // // //                 <label className={labelStyle}>Quotation Number</label>
// // // // // // //                 <Input
// // // // // // //                   value={formData.quotationNumber}
// // // // // // //                   onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// // // // // // //                   className={inputStyle}
// // // // // // //                   required
// // // // // // //                 />
// // // // // // //               </div>
// // // // // // //               <div>
// // // // // // //                 <label className={labelStyle}>Apply GST (18%)</label>
// // // // // // //                 <Checkbox
// // // // // // //                   checked={formData.gstApplied}
// // // // // // //                   onCheckedChange={handleGstToggle}
// // // // // // //                   className="ml-2"
// // // // // // //                 />
// // // // // // //               </div>
// // // // // // //               <div>
// // // // // // //                 <label className={labelStyle}>Items</label>
// // // // // // //                 {formData.items.map((item, index) => (
// // // // // // //                   <div key={index} className="flex gap-2 mb-2">
// // // // // // //                     <Select
// // // // // // //                       value={item.inventoryId || 'manual'}
// // // // // // //                       onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
// // // // // // //                     >
// // // // // // //                       <SelectTrigger className={inputStyle}>
// // // // // // //                         <SelectValue placeholder="Select inventory item" />
// // // // // // //                       </SelectTrigger>
// // // // // // //                       <SelectContent>
// // // // // // //                         <SelectItem value="manual">Manual Entry</SelectItem>
// // // // // // //                         {inventory.map((inv) => (
// // // // // // //                           <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
// // // // // // //                             {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
// // // // // // //                           </SelectItem>
// // // // // // //                         ))}
// // // // // // //                       </SelectContent>
// // // // // // //                     </Select>
// // // // // // //                     <Input
// // // // // // //                       placeholder="Description"
// // // // // // //                       value={item.description}
// // // // // // //                       onChange={(e) => handleItemChange(index, 'description', e.target.value)}
// // // // // // //                       className={inputStyle}
// // // // // // //                       required
// // // // // // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // // // // //                     />
// // // // // // //                     <Input
// // // // // // //                       type="number"
// // // // // // //                       placeholder="Quantity"
// // // // // // //                       value={item.quantity}
// // // // // // //                       onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
// // // // // // //                       className={inputStyle}
// // // // // // //                       required
// // // // // // //                       min={1}
// // // // // // //                     />
// // // // // // //                     <Input
// // // // // // //                       type="number"
// // // // // // //                       placeholder="Unit Price"
// // // // // // //                       value={item.unitPrice}
// // // // // // //                       onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
// // // // // // //                       className={inputStyle}
// // // // // // //                       required
// // // // // // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // // // // //                       min={0}
// // // // // // //                     />
// // // // // // //                     <Button
// // // // // // //                       variant="outline"
// // // // // // //                       size="sm"
// // // // // // //                       onClick={() => handleRemoveItem(index)}
// // // // // // //                     >
// // // // // // //                       <Trash2 className="h-4 w-4" />
// // // // // // //                     </Button>
// // // // // // //                   </div>
// // // // // // //                 ))}
// // // // // // //                 <Button variant="outline" onClick={handleAddItem}>
// // // // // // //                   Add Item
// // // // // // //                 </Button>
// // // // // // //               </div>
// // // // // // //               <div>
// // // // // // //                 <label className={labelStyle}>Total Amount</label>
// // // // // // //                 <Input
// // // // // // //                   type="number"
// // // // // // //                   value={formData.totalAmount.toFixed(2)}
// // // // // // //                   readOnly
// // // // // // //                   className={inputStyle}
// // // // // // //                 />
// // // // // // //               </div>
// // // // // // //               <div>
// // // // // // //                 <label className={labelStyle}>Status</label>
// // // // // // //                 <Select
// // // // // // //                   value={formData.status}
// // // // // // //                   onValueChange={(value) => setFormData({ ...formData, status: value as any })}
// // // // // // //                 >
// // // // // // //                   <SelectTrigger className={inputStyle}>
// // // // // // //                     <SelectValue placeholder="Select status" />
// // // // // // //                   </SelectTrigger>
// // // // // // //                   <SelectContent>
// // // // // // //                     <SelectItem value="draft">Draft</SelectItem>
// // // // // // //                     <SelectItem value="sent">Sent</SelectItem>
// // // // // // //                     <SelectItem value="accepted">Accepted</SelectItem>
// // // // // // //                     <SelectItem value="rejected">Rejected</SelectItem>
// // // // // // //                   </SelectContent>
// // // // // // //                 </Select>
// // // // // // //               </div>
// // // // // // //               <DialogFooter>
// // // // // // //                 <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
// // // // // // //                   Cancel
// // // // // // //                 </Button>
// // // // // // //                 <Button type="submit" disabled={isSubmitting}>
// // // // // // //                   {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
// // // // // // //                   Save
// // // // // // //                 </Button>
// // // // // // //               </DialogFooter>
// // // // // // //             </form>
// // // // // // //           </DialogContent>
// // // // // // //         </Dialog>
// // // // // // //       </div>
// // // // // // //     </ErrorBoundary>
// // // // // // //   );
// // // // // // // }

// // // // // // import React, { useEffect, useState, useContext } from 'react';
// // // // // // import { useLocation, useNavigate } from 'react-router-dom';
// // // // // // import { AuthContext } from '../contexts/AuthContext';
// // // // // // import {
// // // // // //   Table,
// // // // // //   TableBody,
// // // // // //   TableCell,
// // // // // //   TableHead,
// // // // // //   TableHeader,
// // // // // //   TableRow,
// // // // // // } from '@/components/ui/table';
// // // // // // import {
// // // // // //   flexRender,
// // // // // //   getCoreRowModel,
// // // // // //   useReactTable,
// // // // // // } from '@tanstack/react-table';
// // // // // // import type { ColumnDef } from '@tanstack/react-table';
// // // // // // import { Button } from '@/components/ui/button';
// // // // // // import { Input } from '@/components/ui/input';
// // // // // // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // // // // // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // // // // // import { Checkbox } from '@/components/ui/checkbox';
// // // // // // import { FilePenLine, Plus, Loader2, Trash2 } from 'lucide-react';
// // // // // // import axios from 'axios';
// // // // // // import { z } from 'zod';

// // // // // // // Error Boundary Component
// // // // // // interface ErrorBoundaryProps {
// // // // // //   children: React.ReactNode;
// // // // // // }

// // // // // // interface ErrorBoundaryState {
// // // // // //   hasError: boolean;
// // // // // // }

// // // // // // class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
// // // // // //   state: ErrorBoundaryState = { hasError: false };

// // // // // //   static getDerivedStateFromError(error: any): ErrorBoundaryState {
// // // // // //     console.error('ErrorBoundary caught:', error);
// // // // // //     return { hasError: true };
// // // // // //   }

// // // // // //   render() {
// // // // // //     if (this.state.hasError) {
// // // // // //       return <h1>Something went wrong. Please try again later.</h1>;
// // // // // //     }
// // // // // //     return this.props.children;
// // // // // //   }
// // // // // // }

// // // // // // interface Customer {
// // // // // //   _id: string;
// // // // // //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// // // // // //   customFields?: Record<string, any>;
// // // // // // }

// // // // // // interface Inventory {
// // // // // //   _id: string;
// // // // // //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// // // // // //   customFields: Record<string, any>;
// // // // // // }

// // // // // // interface Quotation {
// // // // // //   _id: string;
// // // // // //   tenantId: string;
// // // // // //   customerId: string | { _id: string; fixedFields: { name: string } };
// // // // // //   leadId?: string;
// // // // // //   quotationNumber: string;
// // // // // //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// // // // // //   totalAmount: number;
// // // // // //   gstApplied: boolean;
// // // // // //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// // // // // //   createdAt: string;
// // // // // // }

// // // // // // const quotationSchema = z.object({
// // // // // //   customerId: z.string().min(1, 'Customer is required'),
// // // // // //   leadId: z.string().optional(),
// // // // // //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// // // // // //   items: z
// // // // // //     .array(
// // // // // //       z.object({
// // // // // //         inventoryId: z.string().optional(),
// // // // // //         description: z.string().min(1, 'Description is required'),
// // // // // //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// // // // // //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// // // // // //         total: z.number().min(0, 'Total must be non-negative'),
// // // // // //       })
// // // // // //     )
// // // // // //     .min(1, 'At least one item is required'),
// // // // // //   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
// // // // // //   gstApplied: z.boolean(),
// // // // // //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // // // // // });

// // // // // // const API_BASE_URL = 'http://localhost:5000/api/quotations';
// // // // // // const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// // // // // // const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
// // // // // // const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// // // // // // export default function QuotationsPage() {
// // // // // //   const { token } = useContext(AuthContext);
// // // // // //   const navigate = useNavigate();
// // // // // //   const location = useLocation();
// // // // // //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// // // // // //   const [customers, setCustomers] = useState<Customer[]>([]);
// // // // // //   const [inventory, setInventory] = useState<Inventory[]>([]);
// // // // // //   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
// // // // // //   const [showForm, setShowForm] = useState(false);
// // // // // //   const [isLoading, setIsLoading] = useState(false);
// // // // // //   const [isSubmitting, setIsSubmitting] = useState(false);
// // // // // //   const [error, setError] = useState<string | null>(null);
// // // // // //   const [formError, setFormError] = useState<string | null>(null);

// // // // // //   // Form state
// // // // // //   const [formData, setFormData] = useState({
// // // // // //     customerId: '',
// // // // // //     leadId: undefined as string | undefined,
// // // // // //     quotationNumber: '',
// // // // // //     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // //     totalAmount: 0,
// // // // // //     gstApplied: false,
// // // // // //     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
// // // // // //   });

// // // // // //   const axiosInstance = axios.create({
// // // // // //     baseURL: API_BASE_URL,
// // // // // //     headers: { Authorization: `Bearer ${token}` },
// // // // // //   });

// // // // // //   // Pre-fill form from lead
// // // // // //   useEffect(() => {
// // // // // //     if (location.state?.lead && location.state?.customerId) {
// // // // // //       const { lead, customerId } = location.state;
// // // // // //       setFormData({
// // // // // //         customerId,
// // // // // //         leadId: lead._id,
// // // // // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // //         totalAmount: 0,
// // // // // //         gstApplied: false,
// // // // // //         status: 'draft',
// // // // // //       });
// // // // // //       setShowForm(true);
// // // // // //     }
// // // // // //   }, [location.state]);

// // // // // //   // Fetch data
// // // // // //   useEffect(() => {
// // // // // //     const fetchData = async () => {
// // // // // //       if (!token) {
// // // // // //         setError('No authentication token available');
// // // // // //         return;
// // // // // //       }
// // // // // //       setIsLoading(true);
// // // // // //       try {
// // // // // //         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
// // // // // //           axiosInstance.get('/'),
// // // // // //           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // // // //           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // // // //         ]);
// // // // // //         setQuotations(quotationsResponse.data.data || []);
// // // // // //         setCustomers(customersResponse.data.data || []);
// // // // // //         setInventory(inventoryResponse.data.data || []);
// // // // // //         setError(null);
// // // // // //       } catch (error: any) {
// // // // // //         console.error('Error fetching data:', error);
// // // // // //         setError(error.response?.data?.message || 'Failed to load data');
// // // // // //       } finally {
// // // // // //         setIsLoading(false);
// // // // // //       }
// // // // // //     };
// // // // // //     fetchData();
// // // // // //   }, [token]);

// // // // // //   // Set form data when editing
// // // // // //   useEffect(() => {
// // // // // //     if (editingQuotation) {
// // // // // //       setFormData({
// // // // // //         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
// // // // // //         leadId: editingQuotation.leadId,
// // // // // //         quotationNumber: editingQuotation.quotationNumber,
// // // // // //         items: editingQuotation.items.map(item => ({
// // // // // //           ...item,
// // // // // //           inventoryId: item.inventoryId || undefined,
// // // // // //         })),
// // // // // //         totalAmount: editingQuotation.totalAmount,
// // // // // //         gstApplied: editingQuotation.gstApplied,
// // // // // //         status: editingQuotation.status,
// // // // // //       });
// // // // // //       setShowForm(true);
// // // // // //     } else {
// // // // // //       setFormData({
// // // // // //         customerId: '',
// // // // // //         leadId: undefined,
// // // // // //         quotationNumber: '',
// // // // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // //         totalAmount: 0,
// // // // // //         gstApplied: false,
// // // // // //         status: 'draft',
// // // // // //       });
// // // // // //     }
// // // // // //   }, [editingQuotation]);

// // // // // //   const handleAddItem = () => {
// // // // // //     setFormData({
// // // // // //       ...formData,
// // // // // //       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // // //     });
// // // // // //   };

// // // // // //   const handleItemChange = (index: number, field: string, value: any) => {
// // // // // //     const newItems = [...formData.items];
// // // // // //     newItems[index] = { ...newItems[index], [field]: value };

// // // // // //     if (field === 'inventoryId') {
// // // // // //       if (value === 'manual') {
// // // // // //         newItems[index].inventoryId = undefined;
// // // // // //         newItems[index].description = '';
// // // // // //         newItems[index].unitPrice = 0;
// // // // // //         newItems[index].total = 0;
// // // // // //       } else {
// // // // // //         const selectedInventory = inventory.find((inv) => inv._id === value);
// // // // // //         if (selectedInventory) {
// // // // // //           newItems[index].inventoryId = value;
// // // // // //           newItems[index].description = selectedInventory.fixedFields.productName;
// // // // // //           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
// // // // // //           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
// // // // // //           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // // // //             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // // // //             return;
// // // // // //           }
// // // // // //         }
// // // // // //       }
// // // // // //     } else if (field === 'quantity' || field === 'unitPrice') {
// // // // // //       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// // // // // //       if (newItems[index].inventoryId) {
// // // // // //         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
// // // // // //         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // // // //           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // // // //           return;
// // // // // //         }
// // // // // //       }
// // // // // //     }

// // // // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // // // //     setFormError(null);
// // // // // //   };

// // // // // //   const handleRemoveItem = (index: number) => {
// // // // // //     const newItems = formData.items.filter((_, i) => i !== index);
// // // // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // // // //     setFormError(null);
// // // // // //   };

// // // // // //   const handleGstToggle = (checked: boolean) => {
// // // // // //     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
// // // // // //     const totalAmount = checked ? subtotal * 1.18 : subtotal;
// // // // // //     setFormData({ ...formData, gstApplied: checked, totalAmount });
// // // // // //   };

// // // // // //   const handleCreateSalesOrder = async (quotation: Quotation) => {
// // // // // //     try {
// // // // // //       const salesOrderData = {
// // // // // //         customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
// // // // // //         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // // //         quotationId: quotation._id,
// // // // // //         items: quotation.items.map((item) => ({
// // // // // //           partName: item.description,
// // // // // //           description: item.description,
// // // // // //           quantity: item.quantity,
// // // // // //           rate: item.unitPrice,
// // // // // //           warranty: '1 Year',
// // // // // //           gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
// // // // // //           total: item.total,
// // // // // //         })),
// // // // // //         totalAmount: quotation.totalAmount,
// // // // // //         status: 'pending',
// // // // // //       };

// // // // // //       // Update inventory
// // // // // //       for (const item of quotation.items) {
// // // // // //         if (item.inventoryId) {
// // // // // //           const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
// // // // // //           if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
// // // // // //             await axios.put(
// // // // // //               `${INVENTORY_API_URL}/${inventoryItem._id}`,
// // // // // //               {
// // // // // //                 fixedFields: {
// // // // // //                   ...inventoryItem.fixedFields,
// // // // // //                   quantity: inventoryItem.fixedFields.quantity - item.quantity,
// // // // // //                 },
// // // // // //                 customFields: inventoryItem.customFields,
// // // // // //               },
// // // // // //               { headers: { Authorization: `Bearer ${token}` } }
// // // // // //             );
// // // // // //           } else {
// // // // // //             throw new Error(`Insufficient inventory for ${item.description}`);
// // // // // //           }
// // // // // //         }
// // // // // //       }

// // // // // //       // Create sales order
// // // // // //       await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
// // // // // //         headers: { Authorization: `Bearer ${token}` },
// // // // // //       });

// // // // // //       // Update quotation status to accepted
// // // // // //       await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
// // // // // //         headers: { Authorization: `Bearer ${token}` },
// // // // // //       });

// // // // // //       // Refresh quotations
// // // // // //       const response = await axiosInstance.get('/');
// // // // // //       setQuotations(response.data.data || []);

// // // // // //       navigate('/sales');
// // // // // //     } catch (error: any) {
// // // // // //       console.error('Error creating sales order:', error);
// // // // // //       setFormError(error.message || 'Failed to create sales order.');
// // // // // //     }
// // // // // //   };

// // // // // //   const handleSubmit = async (e: React.FormEvent) => {
// // // // // //     e.preventDefault();
// // // // // //     setFormError(null);
// // // // // //     setIsSubmitting(true);

// // // // // //     try {
// // // // // //       // Omit leadId if undefined to avoid sending it as an empty string
// // // // // //       const payload = {
// // // // // //         ...formData,
// // // // // //         leadId: formData.leadId || undefined,
// // // // // //       };
// // // // // //       quotationSchema.parse(payload);
// // // // // //       if (editingQuotation) {
// // // // // //         await axiosInstance.put(`/${editingQuotation._id}`, payload);
// // // // // //         if (formData.status === 'accepted') {
// // // // // //           await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
// // // // // //         }
// // // // // //       } else {
// // // // // //         await axiosInstance.post('/', payload);
// // // // // //       }
// // // // // //       const response = await axiosInstance.get('/');
// // // // // //       setQuotations(response.data.data || []);
// // // // // //       setShowForm(false);
// // // // // //       setEditingQuotation(null);
// // // // // //     } catch (error: any) {
// // // // // //       console.error('Error saving quotation:', error);
// // // // // //       setFormError(error.response?.data?.message || 'Failed to save quotation.');
// // // // // //     } finally {
// // // // // //       setIsSubmitting(false);
// // // // // //     }
// // // // // //   };

// // // // // //   const columns: ColumnDef<Quotation>[] = [
// // // // // //     {
// // // // // //       accessorKey: 'quotationNumber',
// // // // // //       header: 'Quotation Number',
// // // // // //     },
// // // // // //     {
// // // // // //       accessorKey: 'customerId',
// // // // // //       header: 'Customer',
// // // // // //       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
// // // // // //     },
// // // // // //     {
// // // // // //       accessorKey: 'totalAmount',
// // // // // //       header: 'Total Amount',
// // // // // //       cell: ({ row }) => row.original.totalAmount.toFixed(2),
// // // // // //     },
// // // // // //     {
// // // // // //       accessorKey: 'gstApplied',
// // // // // //       header: 'GST Applied',
// // // // // //       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
// // // // // //     },
// // // // // //     {
// // // // // //       accessorKey: 'status',
// // // // // //       header: 'Status',
// // // // // //     },
// // // // // //     {
// // // // // //       id: 'actions',
// // // // // //       header: 'Actions',
// // // // // //       cell: ({ row }) => (
// // // // // //         <div className="flex gap-2">
// // // // // //           <Button
// // // // // //             variant="ghost"
// // // // // //             size="sm"
// // // // // //             onClick={() => setEditingQuotation(row.original)}
// // // // // //             title="Edit Quotation"
// // // // // //           >
// // // // // //             <FilePenLine className="h-4 w-4" />
// // // // // //           </Button>
// // // // // //           {row.original.status === 'sent' && (
// // // // // //             <Button
// // // // // //               variant="outline"
// // // // // //               size="sm"
// // // // // //               onClick={() => handleCreateSalesOrder(row.original)}
// // // // // //               title="Create Sales Order"
// // // // // //             >
// // // // // //               Create Sales Order
// // // // // //             </Button>
// // // // // //           )}
// // // // // //         </div>
// // // // // //       ),
// // // // // //     },
// // // // // //   ];

// // // // // //   const table = useReactTable({
// // // // // //     data: quotations,
// // // // // //     columns,
// // // // // //     getCoreRowModel: getCoreRowModel(),
// // // // // //   });

// // // // // //   const inputStyle = 'border rounded-md p-2';
// // // // // //   const labelStyle = 'text-sm font-medium';

// // // // // //   return (
// // // // // //     <ErrorBoundary>
// // // // // //       <div className="p-4">
// // // // // //         <div className="flex justify-between items-center mb-4">
// // // // // //           <h1 className="text-2xl font-bold">Quotations</h1>
// // // // // //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// // // // // //             <Plus className="h-4 w-4" /> Add Quotation
// // // // // //           </Button>
// // // // // //         </div>

// // // // // //         {isLoading ? (
// // // // // //           <div className="flex justify-center">
// // // // // //             <Loader2 className="h-8 w-8 animate-spin" />
// // // // // //           </div>
// // // // // //         ) : (
// // // // // //           <Table>
// // // // // //             <TableHeader>
// // // // // //               {table.getHeaderGroups().map((headerGroup) => (
// // // // // //                 <TableRow key={headerGroup.id}>
// // // // // //                   {headerGroup.headers.map((header) => (
// // // // // //                     <TableHead key={header.id}>
// // // // // //                       {flexRender(header.column.columnDef.header, header.getContext())}
// // // // // //                     </TableHead>
// // // // // //                   ))}
// // // // // //                 </TableRow>
// // // // // //               ))}
// // // // // //             </TableHeader>
// // // // // //             <TableBody>
// // // // // //               {table.getRowModel().rows.map((row) => (
// // // // // //                 <TableRow key={row.id}>
// // // // // //                   {row.getVisibleCells().map((cell) => (
// // // // // //                     <TableCell key={cell.id}>
// // // // // //                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // // // // //                     </TableCell>
// // // // // //                   ))}
// // // // // //                 </TableRow>
// // // // // //               ))}
// // // // // //             </TableBody>
// // // // // //           </Table>
// // // // // //         )}

// // // // // //         <Dialog open={showForm} onOpenChange={setShowForm}>
// // // // // //           <DialogContent className="max-w-4xl">
// // // // // //             <DialogHeader>
// // // // // //               <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
// // // // // //             </DialogHeader>
// // // // // //             <form onSubmit={handleSubmit} className="space-y-4">
// // // // // //               {formError && <div className="text-red-500">{formError}</div>}
// // // // // //               <div>
// // // // // //                 <label className={labelStyle}>Customer</label>
// // // // // //                 <Select
// // // // // //                   value={formData.customerId}
// // // // // //                   onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// // // // // //                 >
// // // // // //                   <SelectTrigger className={inputStyle}>
// // // // // //                     <SelectValue placeholder="Select customer" />
// // // // // //                   </SelectTrigger>
// // // // // //                   <SelectContent>
// // // // // //                     {customers.map((customer) => (
// // // // // //                       <SelectItem key={customer._id} value={customer._id}>
// // // // // //                         {customer.fixedFields.name}
// // // // // //                       </SelectItem>
// // // // // //                     ))}
// // // // // //                   </SelectContent>
// // // // // //                 </Select>
// // // // // //               </div>
// // // // // //               <div>
// // // // // //                 <label className={labelStyle}>Quotation Number</label>
// // // // // //                 <Input
// // // // // //                   value={formData.quotationNumber}
// // // // // //                   onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// // // // // //                   className={inputStyle}
// // // // // //                   required
// // // // // //                 />
// // // // // //               </div>
// // // // // //               <div>
// // // // // //                 <label className={labelStyle}>Apply GST (18%)</label>
// // // // // //                 <Checkbox
// // // // // //                   checked={formData.gstApplied}
// // // // // //                   onCheckedChange={handleGstToggle}
// // // // // //                   className="ml-2"
// // // // // //                 />
// // // // // //               </div>
// // // // // //               <div>
// // // // // //                 <label className={labelStyle}>Items</label>
// // // // // //                 {formData.items.map((item, index) => (
// // // // // //                   <div key={index} className="flex gap-2 mb-2">
// // // // // //                     <Select
// // // // // //                       value={item.inventoryId || 'manual'}
// // // // // //                       onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
// // // // // //                     >
// // // // // //                       <SelectTrigger className={inputStyle}>
// // // // // //                         <SelectValue placeholder="Select inventory item" />
// // // // // //                       </SelectTrigger>
// // // // // //                       <SelectContent>
// // // // // //                         <SelectItem value="manual">Manual Entry</SelectItem>
// // // // // //                         {inventory.map((inv) => (
// // // // // //                           <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
// // // // // //                             {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
// // // // // //                           </SelectItem>
// // // // // //                         ))}
// // // // // //                       </SelectContent>
// // // // // //                     </Select>
// // // // // //                     <Input
// // // // // //                       placeholder="Description"
// // // // // //                       value={item.description}
// // // // // //                       onChange={(e) => handleItemChange(index, 'description', e.target.value)}
// // // // // //                       className={inputStyle}
// // // // // //                       required
// // // // // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // // // //                     />
// // // // // //                     <Input
// // // // // //                       type="number"
// // // // // //                       placeholder="Quantity"
// // // // // //                       value={item.quantity}
// // // // // //                       onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
// // // // // //                       className={inputStyle}
// // // // // //                       required
// // // // // //                       min={1}
// // // // // //                     />
// // // // // //                     <Input
// // // // // //                       type="number"
// // // // // //                       placeholder="Unit Price"
// // // // // //                       value={item.unitPrice}
// // // // // //                       onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
// // // // // //                       className={inputStyle}
// // // // // //                       required
// // // // // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // // // //                       min={0}
// // // // // //                     />
// // // // // //                     <Button
// // // // // //                       variant="outline"
// // // // // //                       size="sm"
// // // // // //                       onClick={() => handleRemoveItem(index)}
// // // // // //                     >
// // // // // //                       <Trash2 className="h-4 w-4" />
// // // // // //                     </Button>
// // // // // //                   </div>
// // // // // //                 ))}
// // // // // //                 <Button variant="outline" onClick={handleAddItem}>
// // // // // //                   Add Item
// // // // // //                 </Button>
// // // // // //               </div>
// // // // // //               <div>
// // // // // //                 <label className={labelStyle}>Total Amount</label>
// // // // // //                 <Input
// // // // // //                   type="number"
// // // // // //                   value={formData.totalAmount.toFixed(2)}
// // // // // //                   readOnly
// // // // // //                   className={inputStyle}
// // // // // //                 />
// // // // // //               </div>
// // // // // //               <div>
// // // // // //                 <label className={labelStyle}>Status</label>
// // // // // //                 <Select
// // // // // //                   value={formData.status}
// // // // // //                   onValueChange={(value) => setFormData({ ...formData, status: value as any })}
// // // // // //                 >
// // // // // //                   <SelectTrigger className={inputStyle}>
// // // // // //                     <SelectValue placeholder="Select status" />
// // // // // //                   </SelectTrigger>
// // // // // //                   <SelectContent>
// // // // // //                     <SelectItem value="draft">Draft</SelectItem>
// // // // // //                     <SelectItem value="sent">Sent</SelectItem>
// // // // // //                     <SelectItem value="accepted">Accepted</SelectItem>
// // // // // //                     <SelectItem value="rejected">Rejected</SelectItem>
// // // // // //                   </SelectContent>
// // // // // //                 </Select>
// // // // // //               </div>
// // // // // //               <DialogFooter>
// // // // // //                 <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
// // // // // //                   Cancel
// // // // // //                 </Button>
// // // // // //                 <Button type="submit" disabled={isSubmitting}>
// // // // // //                   {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
// // // // // //                   Save
// // // // // //                 </Button>
// // // // // //               </DialogFooter>
// // // // // //             </form>
// // // // // //           </DialogContent>
// // // // // //         </Dialog>
// // // // // //       </div>
// // // // // //     </ErrorBoundary>
// // // // // //   );
// // // // // // }


// // // // // import React, { useEffect, useState, useContext } from 'react';
// // // // // import { useLocation, useNavigate } from 'react-router-dom';
// // // // // import { AuthContext } from '../contexts/AuthContext';
// // // // // import {
// // // // //   Table,
// // // // //   TableBody,
// // // // //   TableCell,
// // // // //   TableHead,
// // // // //   TableHeader,
// // // // //   TableRow,
// // // // // } from '@/components/ui/table';
// // // // // import {
// // // // //   flexRender,
// // // // //   getCoreRowModel,
// // // // //   useReactTable,
// // // // // } from '@tanstack/react-table';
// // // // // import type { ColumnDef } from '@tanstack/react-table';
// // // // // import { Button } from '@/components/ui/button';
// // // // // import { Input } from '@/components/ui/input';
// // // // // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // // // // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // // // // import { Checkbox } from '@/components/ui/checkbox';
// // // // // import { FilePenLine, Plus, Loader2, Trash2, Send, Check, X } from 'lucide-react';
// // // // // import axios from 'axios';
// // // // // import { z } from 'zod';

// // // // // // Error Boundary Component
// // // // // interface ErrorBoundaryProps {
// // // // //   children: React.ReactNode;
// // // // // }

// // // // // interface ErrorBoundaryState {
// // // // //   hasError: boolean;
// // // // // }

// // // // // class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
// // // // //   state: ErrorBoundaryState = { hasError: false };

// // // // //   static getDerivedStateFromError(error: any): ErrorBoundaryState {
// // // // //     console.error('ErrorBoundary caught:', error);
// // // // //     return { hasError: true };
// // // // //   }

// // // // //   render() {
// // // // //     if (this.state.hasError) {
// // // // //       return <h1>Something went wrong. Please try again later.</h1>;
// // // // //     }
// // // // //     return this.props.children;
// // // // //   }
// // // // // }

// // // // // interface Customer {
// // // // //   _id: string;
// // // // //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// // // // //   customFields?: Record<string, any>;
// // // // // }

// // // // // interface Inventory {
// // // // //   _id: string;
// // // // //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// // // // //   customFields: Record<string, any>;
// // // // // }

// // // // // interface Quotation {
// // // // //   _id: string;
// // // // //   tenantId: string;
// // // // //   customerId: string | { _id: string; fixedFields: { name: string } };
// // // // //   leadId?: string;
// // // // //   quotationNumber: string;
// // // // //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// // // // //   totalAmount: number;
// // // // //   gstApplied: boolean;
// // // // //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// // // // //   createdAt: string;
// // // // //   uniqueId?: string; // Added for client URL
// // // // // }

// // // // // const quotationSchema = z.object({
// // // // //   customerId: z.string().min(1, 'Customer is required'),
// // // // //   leadId: z.string().optional(),
// // // // //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// // // // //   items: z
// // // // //     .array(
// // // // //       z.object({
// // // // //         inventoryId: z.string().optional(),
// // // // //         description: z.string().min(1, 'Description is required'),
// // // // //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// // // // //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// // // // //         total: z.number().min(0, 'Total must be non-negative'),
// // // // //       })
// // // // //     )
// // // // //     .min(1, 'At least one item is required'),
// // // // //   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
// // // // //   gstApplied: z.boolean(),
// // // // //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // // // // });

// // // // // const API_BASE_URL = 'http://localhost:5000/api/quotations';
// // // // // const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// // // // // const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
// // // // // const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// // // // // export default function QuotationsPage() {
// // // // //   const { token } = useContext(AuthContext);
// // // // //   const navigate = useNavigate();
// // // // //   const location = useLocation();
// // // // //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// // // // //   const [customers, setCustomers] = useState<Customer[]>([]);
// // // // //   const [inventory, setInventory] = useState<Inventory[]>([]);
// // // // //   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
// // // // //   const [showForm, setShowForm] = useState(false);
// // // // //   const [showPreview, setShowPreview] = useState(false);
// // // // //   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
// // // // //   const [isLoading, setIsLoading] = useState(false);
// // // // //   const [isSubmitting, setIsSubmitting] = useState(false);
// // // // //   const [error, setError] = useState<string | null>(null);
// // // // //   const [formError, setFormError] = useState<string | null>(null);

// // // // //   // Form state
// // // // //   const [formData, setFormData] = useState({
// // // // //     customerId: '',
// // // // //     leadId: undefined as string | undefined,
// // // // //     quotationNumber: '',
// // // // //     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // //     totalAmount: 0,
// // // // //     gstApplied: false,
// // // // //     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
// // // // //   });

// // // // //   const axiosInstance = axios.create({
// // // // //     baseURL: API_BASE_URL,
// // // // //     headers: { Authorization: `Bearer ${token}` },
// // // // //   });

// // // // //   // Pre-fill form from lead
// // // // //   useEffect(() => {
// // // // //     if (location.state?.lead && location.state?.customerId) {
// // // // //       const { lead, customerId } = location.state;
// // // // //       setFormData({
// // // // //         customerId,
// // // // //         leadId: lead._id,
// // // // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // //         totalAmount: 0,
// // // // //         gstApplied: false,
// // // // //         status: 'draft',
// // // // //       });
// // // // //       setShowForm(true);
// // // // //     }
// // // // //   }, [location.state]);

// // // // //   // Fetch data
// // // // //   useEffect(() => {
// // // // //     const fetchData = async () => {
// // // // //       if (!token) {
// // // // //         setError('No authentication token available');
// // // // //         return;
// // // // //       }
// // // // //       setIsLoading(true);
// // // // //       try {
// // // // //         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
// // // // //           axiosInstance.get('/'),
// // // // //           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // // //           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // // //         ]);
// // // // //         setQuotations(quotationsResponse.data.data || []);
// // // // //         setCustomers(customersResponse.data.data || []);
// // // // //         setInventory(inventoryResponse.data.data || []);
// // // // //         setError(null);
// // // // //       } catch (error: any) {
// // // // //         console.error('Error fetching data:', error);
// // // // //         setError(error.response?.data?.message || 'Failed to load data');
// // // // //       } finally {
// // // // //         setIsLoading(false);
// // // // //       }
// // // // //     };
// // // // //     fetchData();
// // // // //   }, [token]);

// // // // //   // Set form data when editing
// // // // //   useEffect(() => {
// // // // //     if (editingQuotation) {
// // // // //       setFormData({
// // // // //         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
// // // // //         leadId: editingQuotation.leadId,
// // // // //         quotationNumber: editingQuotation.quotationNumber,
// // // // //         items: editingQuotation.items.map(item => ({
// // // // //           ...item,
// // // // //           inventoryId: item.inventoryId || undefined,
// // // // //         })),
// // // // //         totalAmount: editingQuotation.totalAmount,
// // // // //         gstApplied: editingQuotation.gstApplied,
// // // // //         status: editingQuotation.status,
// // // // //       });
// // // // //       setShowForm(true);
// // // // //     } else if (showForm) {
// // // // //       setFormData({
// // // // //         customerId: '',
// // // // //         leadId: undefined,
// // // // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // //         totalAmount: 0,
// // // // //         gstApplied: false,
// // // // //         status: 'draft',
// // // // //       });
// // // // //     }
// // // // //   }, [editingQuotation, showForm]);

// // // // //   const handleAddItem = () => {
// // // // //     setFormData({
// // // // //       ...formData,
// // // // //       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // // //     });
// // // // //   };

// // // // //   const handleItemChange = (index: number, field: string, value: any) => {
// // // // //     const newItems = [...formData.items];
// // // // //     newItems[index] = { ...newItems[index], [field]: value };

// // // // //     if (field === 'inventoryId') {
// // // // //       if (value === 'manual') {
// // // // //         newItems[index].inventoryId = undefined;
// // // // //         newItems[index].description = '';
// // // // //         newItems[index].unitPrice = 0;
// // // // //         newItems[index].total = 0;
// // // // //       } else {
// // // // //         const selectedInventory = inventory.find((inv) => inv._id === value);
// // // // //         if (selectedInventory) {
// // // // //           newItems[index].inventoryId = value;
// // // // //           newItems[index].description = selectedInventory.fixedFields.productName;
// // // // //           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
// // // // //           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
// // // // //           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // // //             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // // //             return;
// // // // //           }
// // // // //         }
// // // // //       }
// // // // //     } else if (field === 'quantity' || field === 'unitPrice') {
// // // // //       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// // // // //       if (newItems[index].inventoryId) {
// // // // //         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
// // // // //         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // // //           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // // //           return;
// // // // //         }
// // // // //       }
// // // // //     }

// // // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // // //     setFormError(null);
// // // // //   };

// // // // //   const handleRemoveItem = (index: number) => {
// // // // //     const newItems = formData.items.filter((_, i) => i !== index);
// // // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // // //     setFormError(null);
// // // // //   };

// // // // //   const handleGstToggle = (checked: boolean) => {
// // // // //     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
// // // // //     const totalAmount = checked ? subtotal * 1.18 : subtotal;
// // // // //     setFormData({ ...formData, gstApplied: checked, totalAmount });
// // // // //   };

// // // // //   const handleCreateSalesOrder = async (quotation: Quotation) => {
// // // // //     try {
// // // // //       const salesOrderData = {
// // // // //         customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
// // // // //         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // // //         quotationId: quotation._id,
// // // // //         items: quotation.items.map((item) => ({
// // // // //           partName: item.description,
// // // // //           description: item.description,
// // // // //           quantity: item.quantity,
// // // // //           rate: item.unitPrice,
// // // // //           warranty: '1 Year',
// // // // //           gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
// // // // //           total: item.total,
// // // // //         })),
// // // // //         totalAmount: quotation.totalAmount,
// // // // //         status: 'pending',
// // // // //       };

// // // // //       for (const item of quotation.items) {
// // // // //         if (item.inventoryId) {
// // // // //           const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
// // // // //           if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
// // // // //             await axios.put(
// // // // //               `${INVENTORY_API_URL}/${inventoryItem._id}`,
// // // // //               {
// // // // //                 fixedFields: {
// // // // //                   ...inventoryItem.fixedFields,
// // // // //                   quantity: inventoryItem.fixedFields.quantity - item.quantity,
// // // // //                 },
// // // // //                 customFields: inventoryItem.customFields,
// // // // //               },
// // // // //               { headers: { Authorization: `Bearer ${token}` } }
// // // // //             );
// // // // //           } else {
// // // // //             throw new Error(`Insufficient inventory for ${item.description}`);
// // // // //           }
// // // // //         }
// // // // //       }

// // // // //       await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
// // // // //         headers: { Authorization: `Bearer ${token}` },
// // // // //       });

// // // // //       await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
// // // // //         headers: { Authorization: `Bearer ${token}` },
// // // // //       });

// // // // //       const response = await axiosInstance.get('/');
// // // // //       setQuotations(response.data.data || []);

// // // // //       navigate('/sales');
// // // // //     } catch (error: any) {
// // // // //       console.error('Error creating sales order:', error);
// // // // //       setFormError(error.message || 'Failed to create sales order.');
// // // // //     }
// // // // //   };

// // // // //   const handleSubmit = async (e: React.FormEvent) => {
// // // // //     e.preventDefault();
// // // // //     setFormError(null);
// // // // //     setIsSubmitting(true);

// // // // //     try {
// // // // //       const payload = {
// // // // //         ...formData,
// // // // //         leadId: formData.leadId || undefined,
// // // // //       };
// // // // //       quotationSchema.parse(payload);
// // // // //       if (editingQuotation) {
// // // // //         await axiosInstance.put(`/${editingQuotation._id}`, payload);
// // // // //         if (formData.status === 'accepted') {
// // // // //           await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
// // // // //         }
// // // // //       } else {
// // // // //         const response = await axiosInstance.post('/', payload);
// // // // //         const newQuotation = response.data.data;
// // // // //         setPreviewQuotation(newQuotation);
// // // // //         setShowPreview(true);
// // // // //       }
// // // // //       const response = await axiosInstance.get('/');
// // // // //       setQuotations(response.data.data || []);
// // // // //       setShowForm(false);
// // // // //       setEditingQuotation(null);
// // // // //     } catch (error: any) {
// // // // //       console.error('Error saving quotation:', error);
// // // // //       setFormError(error.response?.data?.message || 'Failed to save quotation.');
// // // // //     } finally {
// // // // //       setIsSubmitting(false);
// // // // //     }
// // // // //   };

// // // // //   const sendQuotation = async (quotation: Quotation) => {
// // // // //     try {
// // // // //       const uniqueId = quotation._id; // Using _id as unique identifier
// // // // //       const url = `${window.location.origin}/quotation/${uniqueId}`; // Simulated URL
// // // // //       await axios.put(`${API_BASE_URL}/${quotation._id}`, {
// // // // //         ...quotation,
// // // // //         status: 'sent',
// // // // //         uniqueId,
// // // // //       }, { headers: { Authorization: `Bearer ${token}` } });
// // // // //       const response = await axiosInstance.get('/');
// // // // //       setQuotations(response.data.data || []);
// // // // //       setPreviewQuotation({ ...quotation, status: 'sent', uniqueId });
// // // // //       alert(`Quotation sent! Share this URL with the client: ${url}`);
// // // // //     } catch (error: any) {
// // // // //       console.error('Error sending quotation:', error);
// // // // //       setFormError(error.response?.data?.message || 'Failed to send quotation.');
// // // // //     }
// // // // //   };

// // // // //   const handleClientAction = async (quotation: Quotation, action: 'accept' | 'reject', notes: string) => {
// // // // //     try {
// // // // //       await axios.put(`${API_BASE_URL}/${quotation._id}`, {
// // // // //         ...quotation,
// // // // //         status: action,
// // // // //         notes,
// // // // //       }, { headers: { Authorization: `Bearer ${token}` } });
// // // // //       const response = await axiosInstance.get('/');
// // // // //       setQuotations(response.data.data || []);
// // // // //       setPreviewQuotation(null);
// // // // //       setShowPreview(false);
// // // // //       if (action === 'accepted') {
// // // // //         await handleCreateSalesOrder(quotation);
// // // // //       }
// // // // //     } catch (error: any) {
// // // // //       console.error('Error processing client action:', error);
// // // // //       setFormError(error.response?.data?.message || 'Failed to process action.');
// // // // //     }
// // // // //   };

// // // // //   const columns: ColumnDef<Quotation>[] = [
// // // // //     {
// // // // //       accessorKey: '_id',
// // // // //       header: 'Unique ID',
// // // // //     },
// // // // //     {
// // // // //       accessorKey: 'quotationNumber',
// // // // //       header: 'Quotation Number',
// // // // //     },
// // // // //     {
// // // // //       accessorKey: 'customerId',
// // // // //       header: 'Customer',
// // // // //       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
// // // // //     },
// // // // //     {
// // // // //       accessorKey: 'totalAmount',
// // // // //       header: 'Total Amount',
// // // // //       cell: ({ row }) => row.original.totalAmount.toFixed(2),
// // // // //     },
// // // // //     {
// // // // //       accessorKey: 'gstApplied',
// // // // //       header: 'GST Applied',
// // // // //       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
// // // // //     },
// // // // //     {
// // // // //       accessorKey: 'status',
// // // // //       header: 'Status',
// // // // //     },
// // // // //     {
// // // // //       id: 'actions',
// // // // //       header: 'Actions',
// // // // //       cell: ({ row }) => (
// // // // //         <div className="flex gap-2">
// // // // //           <Button
// // // // //             variant="ghost"
// // // // //             size="sm"
// // // // //             onClick={() => setEditingQuotation(row.original)}
// // // // //             title="Edit Quotation"
// // // // //           >
// // // // //             <FilePenLine className="h-4 w-4" />
// // // // //           </Button>
// // // // //           {row.original.status === 'sent' && (
// // // // //             <Button
// // // // //               variant="outline"
// // // // //               size="sm"
// // // // //               onClick={() => handleCreateSalesOrder(row.original)}
// // // // //               title="Create Sales Order"
// // // // //             >
// // // // //               Create Sales Order
// // // // //             </Button>
// // // // //           )}
// // // // //         </div>
// // // // //       ),
// // // // //     },
// // // // //   ];

// // // // //   const table = useReactTable({
// // // // //     data: quotations,
// // // // //     columns,
// // // // //     getCoreRowModel: getCoreRowModel(),
// // // // //   });

// // // // //   const inputStyle = 'border rounded-md p-2';
// // // // //   const labelStyle = 'text-sm font-medium';

// // // // //   return (
// // // // //     <ErrorBoundary>
// // // // //       <div className="p-4">
// // // // //         <div className="flex justify-between items-center mb-4">
// // // // //           <h1 className="text-2xl font-bold">Quotations</h1>
// // // // //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// // // // //             <Plus className="h-4 w-4" /> Add Quotation
// // // // //           </Button>
// // // // //         </div>

// // // // //         {isLoading ? (
// // // // //           <div className="flex justify-center">
// // // // //             <Loader2 className="h-8 w-8 animate-spin" />
// // // // //           </div>
// // // // //         ) : (
// // // // //           <Table>
// // // // //             <TableHeader>
// // // // //               {table.getHeaderGroups().map((headerGroup) => (
// // // // //                 <TableRow key={headerGroup.id}>
// // // // //                   {headerGroup.headers.map((header) => (
// // // // //                     <TableHead key={header.id}>
// // // // //                       {flexRender(header.column.columnDef.header, header.getContext())}
// // // // //                     </TableHead>
// // // // //                   ))}
// // // // //                 </TableRow>
// // // // //               ))}
// // // // //             </TableHeader>
// // // // //             <TableBody>
// // // // //               {table.getRowModel().rows.map((row) => (
// // // // //                 <TableRow key={row.id}>
// // // // //                   {row.getVisibleCells().map((cell) => (
// // // // //                     <TableCell key={cell.id}>
// // // // //                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // // // //                     </TableCell>
// // // // //                   ))}
// // // // //                 </TableRow>
// // // // //               ))}
// // // // //             </TableBody>
// // // // //           </Table>
// // // // //         )}

// // // // //         <Dialog open={showForm} onOpenChange={setShowForm}>
// // // // //           <DialogContent className="max-w-4xl">
// // // // //             <DialogHeader>
// // // // //               <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
// // // // //             </DialogHeader>
// // // // //             <form onSubmit={handleSubmit} className="space-y-4">
// // // // //               {formError && <div className="text-red-500">{formError}</div>}
// // // // //               <div>
// // // // //                 <label className={labelStyle}>Customer</label>
// // // // //                 <Select
// // // // //                   value={formData.customerId}
// // // // //                   onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// // // // //                 >
// // // // //                   <SelectTrigger className={inputStyle}>
// // // // //                     <SelectValue placeholder="Select customer" />
// // // // //                   </SelectTrigger>
// // // // //                   <SelectContent>
// // // // //                     {customers.map((customer) => (
// // // // //                       <SelectItem key={customer._id} value={customer._id}>
// // // // //                         {customer.fixedFields.name}
// // // // //                       </SelectItem>
// // // // //                     ))}
// // // // //                   </SelectContent>
// // // // //                 </Select>
// // // // //               </div>
// // // // //               <div>
// // // // //                 <label className={labelStyle}>Quotation Number</label>
// // // // //                 <Input
// // // // //                   value={formData.quotationNumber}
// // // // //                   onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// // // // //                   className={inputStyle}
// // // // //                   required
// // // // //                 />
// // // // //               </div>
// // // // //               <div>
// // // // //                 <label className={labelStyle}>Apply GST (18%)</label>
// // // // //                 <Checkbox
// // // // //                   checked={formData.gstApplied}
// // // // //                   onCheckedChange={handleGstToggle}
// // // // //                   className="ml-2"
// // // // //                 />
// // // // //               </div>
// // // // //               <div>
// // // // //                 <label className={labelStyle}>Items</label>
// // // // //                 {formData.items.map((item, index) => (
// // // // //                   <div key={index} className="flex gap-2 mb-2">
// // // // //                     <Select
// // // // //                       value={item.inventoryId || 'manual'}
// // // // //                       onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
// // // // //                     >
// // // // //                       <SelectTrigger className={inputStyle}>
// // // // //                         <SelectValue placeholder="Select inventory item" />
// // // // //                       </SelectTrigger>
// // // // //                       <SelectContent>
// // // // //                         <SelectItem value="manual">Manual Entry</SelectItem>
// // // // //                         {inventory.map((inv) => (
// // // // //                           <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
// // // // //                             {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
// // // // //                           </SelectItem>
// // // // //                         ))}
// // // // //                       </SelectContent>
// // // // //                     </Select>
// // // // //                     <Input
// // // // //                       placeholder="Description"
// // // // //                       value={item.description}
// // // // //                       onChange={(e) => handleItemChange(index, 'description', e.target.value)}
// // // // //                       className={inputStyle}
// // // // //                       required
// // // // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // // //                     />
// // // // //                     <Input
// // // // //                       type="number"
// // // // //                       placeholder="Quantity"
// // // // //                       value={item.quantity}
// // // // //                       onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
// // // // //                       className={inputStyle}
// // // // //                       required
// // // // //                       min={1}
// // // // //                     />
// // // // //                     <Input
// // // // //                       type="number"
// // // // //                       placeholder="Unit Price"
// // // // //                       value={item.unitPrice}
// // // // //                       onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
// // // // //                       className={inputStyle}
// // // // //                       required
// // // // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // // //                       min={0}
// // // // //                     />
// // // // //                     <Button
// // // // //                       variant="outline"
// // // // //                       size="sm"
// // // // //                       onClick={() => handleRemoveItem(index)}
// // // // //                     >
// // // // //                       <Trash2 className="h-4 w-4" />
// // // // //                     </Button>
// // // // //                   </div>
// // // // //                 ))}
// // // // //                 <Button variant="outline" onClick={handleAddItem}>
// // // // //                   Add Item
// // // // //                 </Button>
// // // // //               </div>
// // // // //               <div>
// // // // //                 <label className={labelStyle}>Total Amount</label>
// // // // //                 <Input
// // // // //                   type="number"
// // // // //                   value={formData.totalAmount.toFixed(2)}
// // // // //                   readOnly
// // // // //                   className={inputStyle}
// // // // //                 />
// // // // //               </div>
// // // // //               <div>
// // // // //                 <label className={labelStyle}>Status</label>
// // // // //                 <Select
// // // // //                   value={formData.status}
// // // // //                   onValueChange={(value) => setFormData({ ...formData, status: value as any })}
// // // // //                 >
// // // // //                   <SelectTrigger className={inputStyle}>
// // // // //                     <SelectValue placeholder="Select status" />
// // // // //                   </SelectTrigger>
// // // // //                   <SelectContent>
// // // // //                     <SelectItem value="draft">Draft</SelectItem>
// // // // //                     <SelectItem value="sent">Sent</SelectItem>
// // // // //                     <SelectItem value="accepted">Accepted</SelectItem>
// // // // //                     <SelectItem value="rejected">Rejected</SelectItem>
// // // // //                   </SelectContent>
// // // // //                 </Select>
// // // // //               </div>
// // // // //               <DialogFooter>
// // // // //                 <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
// // // // //                   Cancel
// // // // //                 </Button>
// // // // //                 <Button type="submit" disabled={isSubmitting}>
// // // // //                   {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
// // // // //                   Save
// // // // //                 </Button>
// // // // //               </DialogFooter>
// // // // //             </form>
// // // // //           </DialogContent>
// // // // //         </Dialog>

// // // // //         <Dialog open={showPreview} onOpenChange={setShowPreview}>
// // // // //           <DialogContent className="max-w-4xl">
// // // // //             <DialogHeader>
// // // // //               <DialogTitle>Quotation Preview</DialogTitle>
// // // // //             </DialogHeader>
// // // // //             {previewQuotation && (
// // // // //               <div className="space-y-4">
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>Unique ID:</label>
// // // // //                   <Input value={previewQuotation._id} readOnly className={inputStyle} />
// // // // //                 </div>
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>Quotation Number:</label>
// // // // //                   <Input value={previewQuotation.quotationNumber} readOnly className={inputStyle} />
// // // // //                 </div>
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>Customer:</label>
// // // // //                   <Input
// // // // //                     value={typeof previewQuotation.customerId === 'string' ? previewQuotation.customerId : previewQuotation.customerId.fixedFields.name}
// // // // //                     readOnly
// // // // //                     className={inputStyle}
// // // // //                   />
// // // // //                 </div>
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>Items:</label>
// // // // //                   <Table>
// // // // //                     <TableHeader>
// // // // //                       <TableRow>
// // // // //                         <TableHead>Description</TableHead>
// // // // //                         <TableHead>Quantity</TableHead>
// // // // //                         <TableHead>Unit Price (₹)</TableHead>
// // // // //                         <TableHead>Total (₹)</TableHead>
// // // // //                       </TableRow>
// // // // //                     </TableHeader>
// // // // //                     <TableBody>
// // // // //                       {previewQuotation.items.map((item, index) => (
// // // // //                         <TableRow key={index}>
// // // // //                           <TableCell>{item.description}</TableCell>
// // // // //                           <TableCell>{item.quantity}</TableCell>
// // // // //                           <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
// // // // //                           <TableCell>{item.total.toFixed(2)}</TableCell>
// // // // //                         </TableRow>
// // // // //                       ))}
// // // // //                     </TableBody>
// // // // //                   </Table>
// // // // //                 </div>
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>Total Amount:</label>
// // // // //                   <Input value={previewQuotation.totalAmount.toFixed(2)} readOnly className={inputStyle} />
// // // // //                 </div>
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>GST Applied:</label>
// // // // //                   <Input value={previewQuotation.gstApplied ? 'Yes' : 'No'} readOnly className={inputStyle} />
// // // // //                 </div>
// // // // //                 <div>
// // // // //                   <label className={labelStyle}>Status:</label>
// // // // //                   <Input value={previewQuotation.status} readOnly className={inputStyle} />
// // // // //                 </div>
// // // // //                 {previewQuotation.status === 'draft' && (
// // // // //                   <Button
// // // // //                     variant="default"
// // // // //                     onClick={() => sendQuotation(previewQuotation)}
// // // // //                     className="flex items-center gap-2"
// // // // //                   >
// // // // //                     <Send className="h-4 w-4" /> Send Quotation
// // // // //                   </Button>
// // // // //                 )}
// // // // //                 {previewQuotation.status === 'sent' && (
// // // // //                   <div className="space-y-2">
// // // // //                     <Button
// // // // //                       variant="default"
// // // // //                       onClick={() => handleClientAction(previewQuotation, 'accept', '')}
// // // // //                       className="flex items-center gap-2"
// // // // //                     >
// // // // //                       <Check className="h-4 w-4" /> Accept
// // // // //                     </Button>
// // // // //                     <div className="flex items-center gap-2">
// // // // //                       <Button
// // // // //                         variant="destructive"
// // // // //                         onClick={() => handleClientAction(previewQuotation, 'reject', '')}
// // // // //                         className="flex items-center gap-2"
// // // // //                       >
// // // // //                         <X className="h-4 w-4" /> Reject
// // // // //                       </Button>
// // // // //                       <Input
// // // // //                         placeholder="Add notes (optional)"
// // // // //                         className={inputStyle}
// // // // //                         onChange={(e) => setPreviewQuotation({ ...previewQuotation, notes: e.target.value })}
// // // // //                       />
// // // // //                     </div>
// // // // //                   </div>
// // // // //                 )}
// // // // //               </div>
// // // // //             )}
// // // // //             <DialogFooter>
// // // // //               <Button type="button" variant="outline" onClick={() => setShowPreview(false)}>
// // // // //                 Close
// // // // //               </Button>
// // // // //             </DialogFooter>
// // // // //           </DialogContent>
// // // // //         </Dialog>
// // // // //       </div>
// // // // //     </ErrorBoundary>
// // // // //   );
// // // // // }

// // // // // QuotationPage.tsx
// // // // import React, { useEffect, useState, useContext } from 'react';
// // // // import { useLocation } from 'react-router-dom';
// // // // import { AuthContext } from '../contexts/AuthContext';
// // // // import {
// // // //   Table,
// // // //   TableBody,
// // // //   TableCell,
// // // //   TableHead,
// // // //   TableHeader,
// // // //   TableRow,
// // // // } from '@/components/ui/table';
// // // // import {
// // // //   flexRender,
// // // //   getCoreRowModel,
// // // //   useReactTable,
// // // // } from '@tanstack/react-table';
// // // // import type { ColumnDef } from '@tanstack/react-table';
// // // // import { Button } from '@/components/ui/button';
// // // // import { Input } from '@/components/ui/input';
// // // // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // // // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // // // import { Checkbox } from '@/components/ui/checkbox';
// // // // import { FilePenLine, Plus, Loader2, Trash2, Send, Copy } from 'lucide-react';
// // // // import axios from 'axios';
// // // // import { z } from 'zod';

// // // // interface ErrorBoundaryProps {
// // // //   children: React.ReactNode;
// // // // }

// // // // interface ErrorBoundaryState {
// // // //   hasError: boolean;
// // // // }

// // // // class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
// // // //   state: ErrorBoundaryState = { hasError: false };

// // // //   static getDerivedStateFromError(error: any): ErrorBoundaryState {
// // // //     console.error('ErrorBoundary caught:', error);
// // // //     return { hasError: true };
// // // //   }

// // // //   render() {
// // // //     if (this.state.hasError) {
// // // //       return <h1>Something went wrong. Please try again later.</h1>;
// // // //     }
// // // //     return this.props.children;
// // // //   }
// // // // }

// // // // interface Customer {
// // // //   _id: string;
// // // //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// // // //   customFields?: Record<string, any>;
// // // // }

// // // // interface Inventory {
// // // //   _id: string;
// // // //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// // // //   customFields: Record<string, any>;
// // // // }

// // // // interface Quotation {
// // // //   _id: string;
// // // //   tenantId: string;
// // // //   customerId: string | { _id: string; fixedFields: { name: string } };
// // // //   leadId?: string;
// // // //   quotationNumber: string;
// // // //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// // // //   totalAmount: number;
// // // //   gstApplied: boolean;
// // // //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// // // //   createdAt: string;
// // // //   uniqueId?: string;
// // // //   notes?: string;
// // // // }

// // // // const quotationSchema = z.object({
// // // //   customerId: z.string().min(1, 'Customer is required'),
// // // //   leadId: z.string().optional(),
// // // //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// // // //   items: z
// // // //     .array(
// // // //       z.object({
// // // //         inventoryId: z.string().optional(),
// // // //         // description: z.string().min(1, 'Description is required'),
// // // //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// // // //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// // // //         total: z.number().min(0, 'Total must be non-negative'),
// // // //       })
// // // //     )
// // // //     .min(1, 'At least one item is required'),
// // // //   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
// // // //   gstApplied: z.boolean(),
// // // //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // // // });

// // // // const API_BASE_URL = 'http://localhost:5000/api/quotations';
// // // // const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// // // // const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// // // // export default function QuotationsPage() {
// // // //   const { token } = useContext(AuthContext);
// // // //   const location = useLocation();
// // // //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// // // //   const [customers, setCustomers] = useState<Customer[]>([]);
// // // //   const [inventory, setInventory] = useState<Inventory[]>([]);
// // // //   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
// // // //   const [showForm, setShowForm] = useState(false);
// // // //   const [showPreview, setShowPreview] = useState(false);
// // // //   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
// // // //   const [isLoading, setIsLoading] = useState(false);
// // // //   const [isSubmitting, setIsSubmitting] = useState(false);
// // // //   const [error, setError] = useState<string | null>(null);
// // // //   const [formError, setFormError] = useState<string | null>(null);
// // // //   const [pdfUrl, setPdfUrl] = useState<string | null>(null);
// // // //   const [loadingPdf, setLoadingPdf] = useState(false);

// // // //   // Form state
// // // //   const [formData, setFormData] = useState({
// // // //     customerId: '',
// // // //     leadId: undefined as string | undefined,
// // // //     quotationNumber: '',
// // // //     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // //     totalAmount: 0,
// // // //     gstApplied: false,
// // // //     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
// // // //   });

// // // //   const axiosInstance = axios.create({
// // // //     baseURL: API_BASE_URL,
// // // //     headers: { Authorization: `Bearer ${token}` },
// // // //   });

// // // //   useEffect(() => {
// // // //     if (location.state?.lead && location.state?.customerId) {
// // // //       const { lead, customerId } = location.state;
// // // //       setFormData({
// // // //         customerId,
// // // //         leadId: lead._id,
// // // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // //         totalAmount: 0,
// // // //         gstApplied: false,
// // // //         status: 'draft',
// // // //       });
// // // //       setShowForm(true);
// // // //     }
// // // //   }, [location.state]);

// // // //   useEffect(() => {
// // // //     const fetchData = async () => {
// // // //       if (!token) {
// // // //         setError('No authentication token available');
// // // //         return;
// // // //       }
// // // //       setIsLoading(true);
// // // //       try {
// // // //         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
// // // //           axiosInstance.get('/'),
// // // //           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // //           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // // //         ]);
// // // //         setQuotations(quotationsResponse.data.data || []);
// // // //         setCustomers(customersResponse.data.data || []);
// // // //         setInventory(inventoryResponse.data.data || []);
// // // //         setError(null);
// // // //       } catch (error: any) {
// // // //         console.error('Error fetching data:', error);
// // // //         setError(error.response?.data?.message || 'Failed to load data');
// // // //       } finally {
// // // //         setIsLoading(false);
// // // //       }
// // // //     };
// // // //     fetchData();
// // // //   }, [token]);

// // // //   useEffect(() => {
// // // //     if (editingQuotation) {
// // // //       setFormData({
// // // //         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
// // // //         leadId: editingQuotation.leadId,
// // // //         quotationNumber: editingQuotation.quotationNumber,
// // // //         items: editingQuotation.items.map(item => ({
// // // //           ...item,
// // // //           inventoryId: item.inventoryId || undefined,
// // // //         })),
// // // //         totalAmount: editingQuotation.totalAmount,
// // // //         gstApplied: editingQuotation.gstApplied,
// // // //         status: editingQuotation.status,
// // // //       });
// // // //       setShowForm(true);
// // // //     } else if (showForm) {
// // // //       setFormData({
// // // //         customerId: '',
// // // //         leadId: undefined,
// // // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // //         totalAmount: 0,
// // // //         gstApplied: false,
// // // //         status: 'draft',
// // // //       });
// // // //     }
// // // //   }, [editingQuotation, showForm]);

// // // //   const handleAddItem = () => {
// // // //     setFormData({
// // // //       ...formData,
// // // //       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // // //     });
// // // //   };

// // // //   const handleItemChange = (index: number, field: string, value: any) => {
// // // //     const newItems = [...formData.items];
// // // //     newItems[index] = { ...newItems[index], [field]: value };

// // // //     if (field === 'inventoryId') {
// // // //       if (value === 'manual') {
// // // //         newItems[index].inventoryId = undefined;
// // // //         newItems[index].description = '';
// // // //         newItems[index].unitPrice = 0;
// // // //         newItems[index].total = 0;
// // // //       } else {
// // // //         const selectedInventory = inventory.find((inv) => inv._id === value);
// // // //         if (selectedInventory) {
// // // //           newItems[index].inventoryId = value;
// // // //           newItems[index].description = selectedInventory.fixedFields.productName;
// // // //           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
// // // //           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
// // // //           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // //             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // //             return;
// // // //           }
// // // //         }
// // // //       }
// // // //     } else if (field === 'quantity' || field === 'unitPrice') {
// // // //       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// // // //       if (newItems[index].inventoryId) {
// // // //         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
// // // //         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // // //           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // // //           return;
// // // //         }
// // // //       }
// // // //     }

// // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // //     setFormError(null);
// // // //   };

// // // //   const handleRemoveItem = (index: number) => {
// // // //     const newItems = formData.items.filter((_, i) => i !== index);
// // // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // // //     setFormData({ ...formData, items: newItems, totalAmount });
// // // //     setFormError(null);
// // // //   };

// // // //   const handleGstToggle = (checked: boolean) => {
// // // //     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
// // // //     const totalAmount = checked ? subtotal * 1.18 : subtotal;
// // // //     setFormData({ ...formData, gstApplied: checked, totalAmount });
// // // //   };

// // // //   const handleSubmit = async (e: React.FormEvent) => {
// // // //     e.preventDefault();
// // // //     setFormError(null);
// // // //     setIsSubmitting(true);

// // // //     try {
// // // //       const payload = {
// // // //         ...formData,
// // // //         leadId: formData.leadId || undefined,
// // // //       };
// // // //       quotationSchema.parse(payload);
// // // //       let savedQuotation;
// // // //       if (editingQuotation) {
// // // //         const response = await axiosInstance.put(`/${editingQuotation._id}`, payload);
// // // //         savedQuotation = response.data.data;
// // // //       } else {
// // // //         const response = await axiosInstance.post('/', payload);
// // // //         savedQuotation = response.data.data;
// // // //       }
// // // //       const response = await axiosInstance.get('/');
// // // //       setQuotations(response.data.data || []);
// // // //       setPreviewQuotation(savedQuotation);
// // // //       if (formData.status === 'sent') {
// // // //         const sendRes = await axiosInstance.post(`/${savedQuotation._id}/send`);
// // // //         setPdfUrl(sendRes.data.pdfUrl);
// // // //         navigator.clipboard.writeText(sendRes.data.acceptanceUrl);
// // // //         alert(`Quotation sent! URL copied: ${sendRes.data.acceptanceUrl}`);
// // // //       }
// // // //       setShowPreview(true);
// // // //       setShowForm(false);
// // // //       setEditingQuotation(null);
// // // //     } catch (error: any) {
// // // //       console.error('Error saving quotation:', error);
// // // //       setFormError(error.response?.data?.message || 'Failed to save quotation.');
// // // //     } finally {
// // // //       setIsSubmitting(false);
// // // //     }
// // // //   };

// // // //   // const sendQuotation = async (quotation: Quotation) => {
// // // //   //   try {
// // // //   //     await axiosInstance.put(`/${quotation._id}/status`, { status: 'sent' });
// // // //   //     const response = await axiosInstance.get('/');
// // // //   //     setQuotations(response.data.data || []);
// // // //   //     const url = `${window.location.origin}/quotation/${quotation._id}`;
// // // //   //     alert(`Quotation sent! Share this URL with the client: ${url}`);
// // // //   //     setShowPreview(false);
// // // //   //   } catch (error: any) {
// // // //   //     console.error('Error sending quotation:', error);
// // // //   //     setFormError(error.response?.data?.message || 'Failed to send quotation.');
// // // //   //   }
// // // //   // };


// // // //   const sendQuotation = async (quotation: Quotation) => {
// // // //   try {
// // // //     const res = await axiosInstance.post(`/quotations/${quotation._id}/send`);
// // // //     alert('Quotation sent! URL copied.');
// // // //     navigator.clipboard.writeText(res.data.acceptanceUrl);
// // // //     setShowPreview(false); // Close preview after send
// // // //   } catch (err) {
// // // //     console.error('Send failed', err);
// // // //     alert('Failed to send quotation');
// // // //   }
// // // // };

// // // //   const openPreview = async (quotation: Quotation) => {
// // // //     setPreviewQuotation(quotation);
// // // //     setShowPreview(true);
// // // //     setLoadingPdf(true);
// // // //     try {
// // // //       // Call generate-pdf endpoint to get or create pdfUrl
// // // //       const res = await axiosInstance.post(`/quotations/${quotation._id}/generate-pdf`);
// // // //       setPdfUrl(res.data.pdfUrl);
// // // //     } catch (err) {
// // // //       console.error('Failed to load PDF', err);
// // // //       alert('Failed to load PDF preview');
// // // //     } finally {
// // // //       setLoadingPdf(false);
// // // //     }
// // // //   };

// // // //   const columns: ColumnDef<Quotation>[] = [
// // // //     {
// // // //       accessorKey: 'quotationNumber',
// // // //       header: 'Quotation Number',
// // // //     },
// // // //     {
// // // //       accessorKey: 'customerId',
// // // //       header: 'Customer',
// // // //       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
// // // //     },
// // // //     {
// // // //       accessorKey: 'totalAmount',
// // // //       header: 'Total Amount',
// // // //       cell: ({ row }) => row.original.totalAmount.toFixed(2),
// // // //     },
// // // //     {
// // // //       accessorKey: 'gstApplied',
// // // //       header: 'GST Applied',
// // // //       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
// // // //     },
// // // //     {
// // // //       accessorKey: 'status',
// // // //       header: 'Status',
// // // //     },
// // // //     {
// // // //       id: 'actions',
// // // //       header: 'Actions',
// // // //       cell: ({ row }) => (
// // // //         <div className="flex gap-2">
// // // //           <Button
// // // //             variant="ghost"
// // // //             size="sm"
// // // //             onClick={() => setEditingQuotation(row.original)}
// // // //             title="Edit Quotation"
// // // //           >
// // // //             <FilePenLine className="h-4 w-4" />
// // // //           </Button>
// // // //           <Button
// // // //             variant="ghost"
// // // //             size="sm"
// // // //             onClick={() => {
// // // //               setPreviewQuotation(row.original);
// // // //               setShowPreview(true);
// // // //             }}
// // // //             title="Preview Quotation"
// // // //           >
// // // //             <Send className="h-4 w-4" />
// // // //           </Button>
// // // //           <Button
// // // //             variant="ghost"
// // // //             size="sm"
// // // //             onClick={() => {
// // // //               if (window.confirm('Are you sure you want to delete this quotation?')) {
// // // //                 axiosInstance.delete(`/${row.original._id}`)
// // // //                   .then(() => {
// // // //                     setQuotations(quotations.filter(q => q._id !== row.original._id));
// // // //                   })
// // // //                   .catch(err => console.error(err));
// // // //               }
// // // //             }}
// // // //             title="Delete Quotation"
// // // //           >
// // // //             <Trash2 className="h-4 w-4" />
// // // //           </Button>
// // // //         </div>
// // // //       ),
// // // //     },
// // // //   ];

// // // //   const table = useReactTable({
// // // //     data: quotations,
// // // //     columns,
// // // //     getCoreRowModel: getCoreRowModel(),
// // // //   });

// // // //   const inputStyle = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
// // // //   const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

// // // //   return (
// // // //     <ErrorBoundary>
// // // //       <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
// // // //         <header className="flex justify-between items-center mb-8 pb-4 border-b">
// // // //           <h1 className="text-2xl font-bold text-gray-800">Quotations</h1>
// // // //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// // // //             <Plus className="h-4 w-4" /> Add Quotation
// // // //           </Button>
// // // //         </header>
// // // //         <div className="max-w-full mx-auto">
// // // //           {error && <div className="text-red-500 mb-4">{error}</div>}
// // // //           {isLoading && <div className="text-gray-500 mb-4">Loading...</div>}
// // // //           {!isLoading && (
// // // //             <div className="rounded-md border overflow-x-auto">
// // // //               <Table>
// // // //                 <TableHeader>
// // // //                   {table.getHeaderGroups().map((headerGroup) => (
// // // //                     <TableRow key={headerGroup.id}>
// // // //                       {headerGroup.headers.map((header) => (
// // // //                         <TableHead key={header.id}>
// // // //                           {header.isPlaceholder
// // // //                             ? null
// // // //                             : flexRender(header.column.columnDef.header, header.getContext())}
// // // //                         </TableHead>
// // // //                       ))}
// // // //                     </TableRow>
// // // //                   ))}
// // // //                 </TableHeader>
// // // //                 <TableBody>
// // // //                   {table.getRowModel().rows.length ? (
// // // //                     table.getRowModel().rows.map((row) => (
// // // //                       <TableRow key={row.id}>
// // // //                         {row.getVisibleCells().map((cell) => (
// // // //                           <TableCell key={cell.id}>
// // // //                             {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // // //                           </TableCell>
// // // //                         ))}
// // // //                       </TableRow>
// // // //                     ))
// // // //                   ) : (
// // // //                     <TableRow>
// // // //                       <TableCell colSpan={columns.length} className="h-24 text-center">
// // // //                         No quotations found.
// // // //                       </TableCell>
// // // //                     </TableRow>
// // // //                   )}
// // // //                 </TableBody>
// // // //               </Table>
// // // //             </div>
// // // //           )}

// // // //           <Dialog open={showForm} onOpenChange={setShowForm}>
// // // //             <DialogContent className="max-w-6xl">
// // // //               <DialogHeader>
// // // //                 <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
// // // //               </DialogHeader>
// // // //               <div className="overflow-y-auto max-h-[70vh] pr-2">
// // // //                 {formError && <div className="text-red-500 mb-4">{formError}</div>}
// // // //                 <form onSubmit={handleSubmit} className="space-y-6">
// // // //                   <div className="grid gap-6 mb-4 md:grid-cols-2">
// // // //                     <div>
// // // //                       <label htmlFor="customerId" className={labelStyle}>
// // // //                         Customer <span className="text-red-500">*</span>
// // // //                       </label>
// // // //                       <Select
// // // //                         value={formData.customerId}
// // // //                         onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// // // //                       >
// // // //                         <SelectTrigger className={inputStyle}>
// // // //                           <SelectValue placeholder="Select customer" />
// // // //                         </SelectTrigger>
// // // //                         <SelectContent>
// // // //                           {customers.map((customer) => (
// // // //                             <SelectItem key={customer._id} value={customer._id}>
// // // //                               {customer.fixedFields.name}
// // // //                             </SelectItem>
// // // //                           ))}
// // // //                         </SelectContent>
// // // //                       </Select>
// // // //                     </div>
// // // //                     <div>
// // // //                       <label htmlFor="quotationNumber" className={labelStyle}>
// // // //                         Quotation Number <span className="text-red-500">*</span>
// // // //                       </label>
// // // //                       <Input
// // // //                         id="quotationNumber"
// // // //                         value={formData.quotationNumber}
// // // //                         onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// // // //                         placeholder="e.g., QUO-001"
// // // //                         className={inputStyle}
// // // //                         required
// // // //                       />
// // // //                     </div>
// // // //                     <div className="md:col-span-2">
// // // //                       <label className={labelStyle}>Apply GST (18%)</label>
// // // //                       <Checkbox
// // // //                         checked={formData.gstApplied}
// // // //                         onCheckedChange={handleGstToggle}
// // // //                       />
// // // //                     </div>
// // // //                     <div className="md:col-span-2">
// // // //                       <label className={labelStyle}>Items</label>
// // // //                       {formData.items.map((item, index) => (
// // // //                         <div key={index} className="grid gap-4 md:grid-cols-5 mb-4 border p-4 rounded-md">
// // // //                           <div>
// // // //                             <label htmlFor={`inventoryId-${index}`} className={labelStyle}>
// // // //                               Inventory Item
// // // //                             </label>
// // // //                             <Select
// // // //                               value={item.inventoryId || 'manual'}
// // // //                               onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
// // // //                             >
// // // //                               <SelectTrigger className={inputStyle}>
// // // //                                 <SelectValue placeholder="Select inventory item" />
// // // //                               </SelectTrigger>
// // // //                               <SelectContent>
// // // //                                 <SelectItem value="manual">Manual Entry</SelectItem>
// // // //                                 {inventory.map((inv) => (
// // // //                                   <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
// // // //                                     {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
// // // //                                   </SelectItem>
// // // //                                 ))}
// // // //                               </SelectContent>
// // // //                             </Select>
// // // //                           </div>
// // // //                           {/* <div>
// // // //                             <label htmlFor={`description-${index}`} className={labelStyle}>
// // // //                               Description <span className="text-red-500">*</span>
// // // //                             </label>
// // // //                             <Input
// // // //                               id={`description-${index}`}
// // // //                               placeholder="Description"
// // // //                               value={item.description}
// // // //                               onChange={(e) => handleItemChange(index, 'description', e.target.value)}
// // // //                               className={inputStyle}
// // // //                               required
// // // //                               disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // //                             />
// // // //                           </div> */}
// // // //                           <div>
// // // //                             <label htmlFor={`quantity-${index}`} className={labelStyle}>
// // // //                               Quantity <span className="text-red-500">*</span>
// // // //                             </label>
// // // //                             <Input
// // // //                               id={`quantity-${index}`}
// // // //                               type="number"
// // // //                               placeholder="Quantity"
// // // //                               value={item.quantity}
// // // //                               onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
// // // //                               className={inputStyle}
// // // //                               required
// // // //                               min={1}
// // // //                             />
// // // //                           </div>
// // // //                           <div>
// // // //                             <label htmlFor={`unitPrice-${index}`} className={labelStyle}>
// // // //                               Unit Price <span className="text-red-500">*</span>
// // // //                             </label>
// // // //                             <Input
// // // //                               id={`unitPrice-${index}`}
// // // //                               type="number"
// // // //                               placeholder="Unit Price"
// // // //                               value={item.unitPrice}
// // // //                               onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
// // // //                               className={inputStyle}
// // // //                               required
// // // //                               disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // // //                               min={0}
// // // //                             />
// // // //                           </div>
// // // //                           <div className="flex items-end">
// // // //                             <Button
// // // //                               type="button"
// // // //                               variant="destructive"
// // // //                               size="sm"
// // // //                               onClick={() => handleRemoveItem(index)}
// // // //                               disabled={formData.items.length === 1}
// // // //                             >
// // // //                               Remove
// // // //                             </Button>
// // // //                           </div>
// // // //                         </div>
// // // //                       ))}
// // // //                       <Button type="button" onClick={handleAddItem} className="mt-2">
// // // //                         Add Item
// // // //                       </Button>
// // // //                     </div>
// // // //                     <div className="md:col-span-2">
// // // //                       <label className={labelStyle}>Total Amount</label>
// // // //                       <Input
// // // //                         type="number"
// // // //                         value={formData.totalAmount.toFixed(2)}
// // // //                         readOnly
// // // //                         className={inputStyle}
// // // //                       />
// // // //                     </div>
// // // //                   </div>
// // // //                   <DialogFooter>
// // // //                     <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
// // // //                       Cancel
// // // //                     </Button>
// // // //                     <Button type="submit" disabled={isSubmitting}>
// // // //                       {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
// // // //                       {editingQuotation ? 'Update' : 'Create'}
// // // //                     </Button>
// // // //                   </DialogFooter>
// // // //                 </form>
// // // //               </div>
// // // //             </DialogContent>
// // // //           </Dialog>

// // // //           {/* <Dialog open={showPreview} onOpenChange={setShowPreview}>
// // // //             <DialogContent className="max-w-6xl">
// // // //               <DialogHeader>
// // // //                 <DialogTitle>Quotation Preview</DialogTitle>
// // // //               </DialogHeader>
// // // //               {previewQuotation && (
// // // //                 <div className="space-y-6">
// // // //                   <div className="grid gap-6 md:grid-cols-2">
// // // //                     <div>
// // // //                       <label className={labelStyle}>Quotation Number</label>
// // // //                       <Input value={previewQuotation.quotationNumber} readOnly className={inputStyle} />
// // // //                     </div>
// // // //                     <div>
// // // //                       <label className={labelStyle}>Customer</label>
// // // //                       <Input
// // // //                         value={typeof previewQuotation.customerId === 'string' ? previewQuotation.customerId : previewQuotation.customerId.fixedFields.name}
// // // //                         readOnly
// // // //                         className={inputStyle}
// // // //                       />
// // // //                     </div>
// // // //                     <div className="md:col-span-2">
// // // //                       <label className={labelStyle}>Items</label>
// // // //                       <Table>
// // // //                         <TableHeader>
// // // //                           <TableRow>
// // // //                             <TableHead>Description</TableHead>
// // // //                             <TableHead>Quantity</TableHead>
// // // //                             <TableHead>Unit Price</TableHead>
// // // //                             <TableHead>Total</TableHead>
// // // //                           </TableRow>
// // // //                         </TableHeader>
// // // //                         <TableBody>
// // // //                           {previewQuotation.items.map((item, index) => (
// // // //                             <TableRow key={index}>
// // // //                               <TableCell>{item.description}</TableCell>
// // // //                               <TableCell>{item.quantity}</TableCell>
// // // //                               <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
// // // //                               <TableCell>{item.total.toFixed(2)}</TableCell>
// // // //                             </TableRow>
// // // //                           ))}
// // // //                         </TableBody>
// // // //                       </Table>
// // // //                     </div>
// // // //                     <div>
// // // //                       <label className={labelStyle}>Total Amount</label>
// // // //                       <Input value={previewQuotation.totalAmount.toFixed(2)} readOnly className={inputStyle} />
// // // //                     </div>
// // // //                     <div>
// // // //                       <label className={labelStyle}>GST Applied</label>
// // // //                       <Input value={previewQuotation.gstApplied ? 'Yes' : 'No'} readOnly className={inputStyle} />
// // // //                     </div>
// // // //                     <div>
// // // //                       <label className={labelStyle}>Status</label>
// // // //                       <Input value={previewQuotation.status} readOnly className={inputStyle} />
// // // //                     </div>
// // // //                   </div>
// // // //                   {previewQuotation.status === 'draft' && (
// // // //                     <Button onClick={() => sendQuotation(previewQuotation)} className="mt-4">
// // // //                       Send Quotation
// // // //                     </Button>
// // // //                   )}
// // // //                 </div>
// // // //               )}
// // // //             </DialogContent>
// // // //           </Dialog> */}

// // // //           <Dialog open={showPreview} onOpenChange={setShowPreview}>
// // // //             <DialogContent className="max-w-6xl">
// // // //               <DialogHeader>
// // // //                 <DialogTitle>Quotation Preview (PDF)</DialogTitle>
// // // //               </DialogHeader>
// // // //               {loadingPdf ? (
// // // //                 <p>Loading PDF...</p>
// // // //               ) : pdfUrl ? (
// // // //                 <iframe src={pdfUrl} width="100%" height="600px" title="Quotation PDF" />
// // // //               ) : (
// // // //                 <p>Failed to load PDF.</p>
// // // //               )}
// // // //               <Button
// // // //                 onClick={() => previewQuotation && sendQuotation(previewQuotation)}
// // // //                 className="mt-4"
// // // //                 disabled={!previewQuotation || loadingPdf || !pdfUrl}
// // // //               >
// // // //                 <div onClick={() => openPreview}>
// // // //                   Laxman
// // // //                 </div>
// // // //                 <Send className="h-4 w-4 mr-2" /> Send Quotation
// // // //               </Button>
// // // //               <Button
// // // //                 variant="outline"
// // // //                 onClick={() =>
// // // //                   previewQuotation &&
// // // //                   navigator.clipboard.writeText(`${window.location.origin}/quotation/${previewQuotation._id}`)
// // // //                 }
// // // //                 disabled={!previewQuotation}
// // // //               >
// // // //                 <Copy className="h-4 w-4 mr-2" /> Copy Acceptance URL
// // // //               </Button>
// // // //             </DialogContent>
// // // //           </Dialog>

// // // //         </div>
// // // //       </div>
// // // //     </ErrorBoundary>
// // // //   );
// // // // }


// // // import React, { useEffect, useState, useContext } from 'react';
// // // import { AuthContext } from '../contexts/AuthContext';
// // // import {
// // //   Table,
// // //   TableBody,
// // //   TableCell,
// // //   TableHead,
// // //   TableHeader,
// // //   TableRow,
// // // } from '@/components/ui/table';
// // // import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
// // // import type { ColumnDef } from '@tanstack/react-table';
// // // import { Button } from '@/components/ui/button';
// // // import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
// // // import { Send, Copy } from 'lucide-react';
// // // import axios from 'axios';

// // // interface ErrorBoundaryProps {
// // //   children: React.ReactNode;
// // // }

// // // interface ErrorBoundaryState {
// // //   hasError: boolean;
// // // }

// // // class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
// // //   state: ErrorBoundaryState = { hasError: false };

// // //   static getDerivedStateFromError(error: any): ErrorBoundaryState {
// // //     console.error('ErrorBoundary caught:', error);
// // //     return { hasError: true };
// // //   }

// // //   render() {
// // //     if (this.state.hasError) {
// // //       return <h1>Something went wrong. Please try again later.</h1>;
// // //     }
// // //     return this.props.children;
// // //   }
// // // }

// // // interface Quotation {
// // //   _id: string;
// // //   tenantId: string;
// // //   customerId: { _id: string; fixedFields: { name: string; email: string } };
// // //   quotationNumber: string;
// // //   items: { description: string; quantity: number; unitPrice: number; total: number; inventoryId?: string }[];
// // //   totalAmount: number;
// // //   gstApplied: boolean;
// // //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// // //   createdAt: string;
// // //   notes?: string;
// // // }

// // // const API_BASE_URL = 'http://localhost:5000/api/quotations';

// // // export default function QuotationsPage() {
// // //   const { token } = useContext(AuthContext);
// // //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// // //   const [showPreview, setShowPreview] = useState(false);
// // //   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
// // //   const [pdfUrl, setPdfUrl] = useState<string | null>(null);
// // //   const [loadingPdf, setLoadingPdf] = useState(false);
// // //   const [error, setError] = useState<string | null>(null);

// // //   // Fetch quotations
// // //   useEffect(() => {
// // //     const fetchQuotations = async () => {
// // //       try {
// // //         const response = await axios.get(`${API_BASE_URL}`, {
// // //           headers: { Authorization: `Bearer ${token}` },
// // //         });
// // //         setQuotations(response.data.data);
// // //       } catch (err) {
// // //         console.error('Fetch quotations error:', err);
// // //         setError('Failed to load quotations');
// // //       }
// // //     };
// // //     fetchQuotations();
// // //   }, [token]);

// // //   // Open preview and fetch PDF
// // //   const openPreview = async (quotation: Quotation) => {
// // //     setPreviewQuotation(quotation);
// // //     setShowPreview(true);
// // //     setLoadingPdf(true);
// // //     try {
// // //       const response = await axios.post(
// // //         `${API_BASE_URL}/${quotation._id}/generate-pdf`,
// // //         {},
// // //         { headers: { Authorization: `Bearer ${token}` } }
// // //       );
// // //       setPdfUrl(response.data.pdfUrl);
// // //     } catch (err) {
// // //       console.error('Generate PDF error:', err);
// // //       setError('Failed to load PDF preview');
// // //     } finally {
// // //       setLoadingPdf(false);
// // //     }
// // //   };

// // //   // Send quotation
// // //   const sendQuotation = async (quotation: Quotation) => {
// // //     try {
// // //       const response = await axios.post(
// // //         `${API_BASE_URL}/${quotation._id}/send`,
// // //         {},
// // //         { headers: { Authorization: `Bearer ${token}` } }
// // //       );
// // //       alert('Quotation sent successfully! URL copied.');
// // //       navigator.clipboard.writeText(response.data.acceptanceUrl);
// // //       setShowPreview(false);
// // //       // Update local state
// // //       setQuotations((prev) =>
// // //         prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent' } : q))
// // //       );
// // //     } catch (err) {
// // //       console.error('Send quotation error:', err);
// // //       setError('Failed to send quotation');
// // //     }
// // //   };

// // //   // Table columns
// // //   const columns: ColumnDef<Quotation>[] = [
// // //     {
// // //       accessorKey: 'quotationNumber',
// // //       header: 'Quotation Number',
// // //     },
// // //     {
// // //       accessorKey: 'customerId.fixedFields.name',
// // //       header: 'Customer',
// // //     },
// // //     {
// // //       accessorKey: 'totalAmount',
// // //       header: 'Total Amount',
// // //       cell: ({ row }) => `₹${row.original.totalAmount.toFixed(2)}`,
// // //     },
// // //     {
// // //       accessorKey: 'status',
// // //       header: 'Status',
// // //     },
// // //     {
// // //       id: 'actions',
// // //       cell: ({ row }) => (
// // //         <div className="flex gap-2">
// // //           <Button
// // //             variant="outline"
// // //             size="sm"
// // //             onClick={() => openPreview(row.original)}
// // //             disabled={row.original.status !== 'draft'}
// // //           >
// // //             <Send className="h-4 w-4" />
// // //           </Button>
// // //         </div>
// // //       ),
// // //     },
// // //   ];

// // //   const table = useReactTable({
// // //     data: quotations,
// // //     columns,
// // //     getCoreRowModel: getCoreRowModel(),
// // //   });

// // //   return (
// // //     <ErrorBoundary>
// // //     <div className="p-4">
// // //       {error && <div className="text-red-500 mb-4">{error}</div>}
// // //       <Table>
// // //         <TableHeader>
// // //           {table.getHeaderGroups().map((headerGroup) => (
// // //             <TableRow key={headerGroup.id}>
// // //               {headerGroup.headers.map((header) => (
// // //                 <TableHead key={header.id}>
// // //                   {flexRender(header.column.columnDef.header, header.getContext())}
// // //                 </TableHead>
// // //               ))}
// // //             </TableRow>
// // //           ))}
// // //         </TableHeader>
// // //         <TableBody>
// // //           {table.getRowModel().rows.map((row) => (
// // //             <TableRow key={row.id}>
// // //               {row.getVisibleCells().map((cell) => (
// // //                 <TableCell key={cell.id}>
// // //                   {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // //                 </TableCell>
// // //               ))}
// // //             </TableRow>
// // //           ))}
// // //         </TableBody>
// // //       </Table>

// // //       <Dialog open={showPreview} onOpenChange={setShowPreview}>
// // //         <DialogContent className="max-w-6xl">
// // //           <DialogHeader>
// // //             <DialogTitle>Quotation Preview (PDF)</DialogTitle>
// // //           </DialogHeader>
// // //           {loadingPdf ? (
// // //             <p>Loading PDF...</p>
// // //           ) : error ? (
// // //             <p className="text-red-500">{error}</p>
// // //           ) : pdfUrl ? (
// // //             <iframe src={pdfUrl} width="100%" height="600px" title="Quotation PDF" />
// // //           ) : (
// // //             <p>Failed to load PDF.</p>
// // //           )}
// // //           <div className="flex gap-2 mt-4">
// // //             <Button
// // //               onClick={() => previewQuotation && sendQuotation(previewQuotation)}
// // //               disabled={!previewQuotation || loadingPdf || !pdfUrl}
// // //             >
// // //               <Send className="h-4 w-4 mr-2" /> Send Quotation
// // //             </Button>
// // //             <Button
// // //               variant="outline"
// // //               onClick={() =>
// // //                 previewQuotation &&
// // //                 navigator.clipboard.writeText(`${window.location.origin}/quotation/${previewQuotation._id}`)
// // //               }
// // //               disabled={!previewQuotation}
// // //             >
// // //               <Copy className="h-4 w-4 mr-2" /> Copy Acceptance URL
// // //             </Button>
// // //           </div>
// // //         </DialogContent>
// // //       </Dialog>
// // //     </div>
// // //     </ErrorBoundary>
// // //   );
// // // }



// // import { useEffect, useState, useContext } from 'react';
// // import { useNavigate } from 'react-router-dom';
// // import { AuthContext } from '../contexts/AuthContext';
// // import {
// //   Table,
// //   TableBody,
// //   TableCell,
// //   TableHead,
// //   TableHeader,
// //   TableRow,
// // } from '@/components/ui/table';
// // import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
// // import type { ColumnDef } from '@tanstack/react-table';
// // import { Button } from '@/components/ui/button';
// // import { Input } from '@/components/ui/input';
// // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // import { Checkbox } from '@/components/ui/checkbox';
// // import { FilePenLine, Plus, Trash2, Send, Copy } from 'lucide-react';
// // import axios from 'axios';
// // import { z } from 'zod';

// // interface Customer {
// //   _id: string;
// //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// //   customFields?: Record<string, any>;
// // }

// // interface Inventory {
// //   _id: string;
// //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// //   customFields?: Record<string, any>;
// // }

// // interface Quotation {
// //   _id: string;
// //   tenantId: string;
// //   customerId: string | { _id: string; fixedFields: { name: string; email?: string } };
// //   leadId?: string;
// //   quotationNumber: string;
// //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// //   totalAmount: number;
// //   gstApplied: boolean;
// //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// //   createdAt: string;
// //   notes?: string;
// //   pdfUrl?: string;
// // }

// // const quotationSchema = z.object({
// //   customerId: z.string().min(1, 'Customer is required'),
// //   leadId: z.string().optional(),
// //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// //   items: z
// //     .array(
// //       z.object({
// //         inventoryId: z.string().optional(),
// //         description: z.string().min(1, 'Description is required'),
// //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// //         total: z.number().min(0, 'Total must be non-negative'),
// //       })
// //     )
// //     .min(1, 'At least one item is required'),
// //   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
// //   gstApplied: z.boolean(),
// //   notes: z.string().optional(),
// // });

// // const API_BASE_URL = 'http://localhost:5000/api/quotations';

// // export default function QuotationsPage() {
// //   const { token } = useContext(AuthContext);
// //   const navigate = useNavigate();
// //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// //   const [customers, setCustomers] = useState<Customer[]>([]);
// //   const [inventory, setInventory] = useState<Inventory[]>([]);
// //   const [showCreateDialog, setShowCreateDialog] = useState(false);
// //   const [showPreview, setShowPreview] = useState(false);
// //   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
// //   const [pdfUrl, setPdfUrl] = useState<string | null>(null);
// //   const [loadingPdf, setLoadingPdf] = useState(false);
// //   const [error, setError] = useState<string | null>(null);
// //   const [formData, setFormData] = useState({
// //     customerId: '',
// //     leadId: '',
// //     quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// //     items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //     totalAmount: 0,
// //     gstApplied: false,
// //     notes: '',
// //   });
// //   const [formErrors, setFormErrors] = useState<Record<string, string>>({});

// //   // Fetch data
// //   useEffect(() => {
// //     const fetchData = async () => {
// //       try {
// //         const [quotationsRes, customersRes, inventoryRes] = await Promise.all([
// //           axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
// //           axios.get('http://localhost:5000/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
// //           axios.get('http://localhost:5000/api/inventory', { headers: { Authorization: `Bearer ${token}` } }),
// //         ]);
// //         setQuotations(quotationsRes.data.data);
// //         setCustomers(customersRes.data.data);
// //         setInventory(inventoryRes.data.data);
// //       } catch (err) {
// //         console.error('Fetch data error:', err);
// //         setError('Failed to load data');
// //       }
// //     };
// //     fetchData();
// //   }, [token]);

// //   // Open preview and fetch PDF
// //   const openPreview = async (quotation: Quotation) => {
// //     setPreviewQuotation(quotation);
// //     setShowPreview(true);
// //     setLoadingPdf(true);
// //     setError(null);
// //     try {
// //       const response = await axios.post(
// //         `${API_BASE_URL}/${quotation._id}/generate-pdf`,
// //         {},
// //         { headers: { Authorization: `Bearer ${token}` } }
// //       );
// //       setPdfUrl(response.data.pdfUrl);
// //     } catch (err) {
// //       console.error('Generate PDF error:', err);
// //       setError('Failed to load PDF preview');
// //     } finally {
// //       setLoadingPdf(false);
// //     }
// //   };

// //   // Send quotation
// //   const sendQuotation = async (quotation: Quotation) => {
// //     try {
// //       const response = await axios.post(
// //         `${API_BASE_URL}/${quotation._id}/send`,
// //         {},
// //         { headers: { Authorization: `Bearer ${token}` } }
// //       );
// //       alert('Quotation sent successfully! PDF URL copied.');
// //       navigator.clipboard.writeText(response.data.pdfUrl); // Copy PDF URL instead
// //       setShowPreview(false);
// //       setQuotations((prev) =>
// //         prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl: response.data.pdfUrl } : q))
// //       );
// //     } catch (err) {
// //       console.error('Send quotation error:', err);
// //       setError('Failed to send quotation');
// //     }
// //   };

// //   // Create quotation
// //   const handleCreate = async () => {
// //     try {
// //       const parsed = quotationSchema.safeParse(formData);
// //       if (!parsed.success) {
// //         const errors = parsed.error.errors.reduce((acc, err) => {
// //           acc[err.path.join('.')] = err.message;
// //           return acc;
// //         }, {} as Record<string, string>);
// //         setFormErrors(errors);
// //         return;
// //       }
// //       const response = await axios.post(API_BASE_URL, formData, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       setQuotations((prev) => [...prev, response.data.data]);
// //       setShowCreateDialog(false);
// //       setFormData({
// //         customerId: '',
// //         leadId: '',
// //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// //         items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //         totalAmount: 0,
// //         gstApplied: false,
// //         notes: '',
// //       });
// //       setFormErrors({});
// //     } catch (err) {
// //       console.error('Create quotation error:', err);
// //       setError('Failed to create quotation');
// //     }
// //   };

// //   // Table columns
// //   const columns: ColumnDef<Quotation>[] = [
// //     {
// //       accessorKey: 'quotationNumber',
// //       header: 'Quotation Number',
// //     },
// //     {
// //       accessorKey: 'customerId.fixedFields.name',
// //       header: 'Customer',
// //     },
// //     {
// //       accessorKey: 'totalAmount',
// //       header: 'Total Amount',
// //       cell: ({ row }) => `₹${row.original.totalAmount.toFixed(2)}`,
// //     },
// //     {
// //       accessorKey: 'status',
// //       header: 'Status',
// //     },
// //     {
// //       id: 'actions',
// //       cell: ({ row }) => (
// //         <div className="flex gap-2">
// //           <Button
// //             variant="outline"
// //             size="sm"
// //             onClick={() => navigate(`/quotations/${row.original._id}`)}
// //           >
// //             <FilePenLine className="h-4 w-4" />
// //           </Button>
// //           <Button
// //             variant="outline"
// //             size="sm"
// //             onClick={() => openPreview(row.original)}
// //             disabled={row.original.status !== 'draft'}
// //           >
// //             <Send className="h-4 w-4" />
// //           </Button>
// //         </div>
// //       ),
// //     },
// //   ];

// //   const table = useReactTable({
// //     data: quotations,
// //     columns,
// //     getCoreRowModel: getCoreRowModel(),
// //   });

// //   return (
// //     <div className="p-4">
// //       {error && <div className="text-red-500 mb-4">{error}</div>}
// //       <div className="flex justify-between mb-4">
// //         <Button onClick={() => setShowCreateDialog(true)}>
// //           <Plus className="h-4 w-4 mr-2" /> Create Quotation
// //         </Button>
// //       </div>
// //       <Table>
// //         <TableHeader>
// //           {table.getHeaderGroups().map((headerGroup) => (
// //             <TableRow key={headerGroup.id}>
// //               {headerGroup.headers.map((header) => (
// //                 <TableHead key={header.id}>
// //                   {flexRender(header.column.columnDef.header, header.getContext())}
// //                 </TableHead>
// //               ))}
// //             </TableRow>
// //           ))}
// //         </TableHeader>
// //         <TableBody>
// //           {table.getRowModel().rows.map((row) => (
// //             <TableRow key={row.id}>
// //               {row.getVisibleCells().map((cell) => (
// //                 <TableCell key={cell.id}>
// //                   {flexRender(cell.column.columnDef.cell, cell.getContext())}
// //                 </TableCell>
// //               ))}
// //             </TableRow>
// //           ))}
// //         </TableBody>
// //       </Table>

// //       {/* Create Quotation Dialog */}
// //       <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
// //         <DialogContent>
// //           <DialogHeader>
// //             <DialogTitle>Create Quotation</DialogTitle>
// //           </DialogHeader>
// //           <div className="space-y-4">
// //             <div>
// //               <label className="text-sm font-medium">Customer</label>
// //               <Select
// //                 value={formData.customerId}
// //                 onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// //               >
// //                 <SelectTrigger>
// //                   <SelectValue placeholder="Select customer" />
// //                 </SelectTrigger>
// //                 <SelectContent>
// //                   {customers.map((customer) => (
// //                     <SelectItem key={customer._id} value={customer._id}>
// //                       {customer.fixedFields.name}
// //                     </SelectItem>
// //                   ))}
// //                 </SelectContent>
// //               </Select>
// //               {formErrors.customerId && <p className="text-red-500 text-sm">{formErrors.customerId}</p>}
// //             </div>
// //             <div>
// //               <label className="text-sm font-medium">Quotation Number</label>
// //               <Input
// //                 value={formData.quotationNumber}
// //                 onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// //               />
// //               {formErrors.quotationNumber && (
// //                 <p className="text-red-500 text-sm">{formErrors.quotationNumber}</p>
// //               )}
// //             </div>
// //             <div>
// //               <label className="text-sm font-medium">Items</label>
// //               {formData.items.map((item, index) => (
// //                 <div key={index} className="flex gap-2 mb-2">
// //                   <Select
// //                     value={item.inventoryId}
// //                     onValueChange={(value:any) => {
// //                       const inventory = inventory.find((inv:any) => inv._id === value);
// //                       const newItems = [...formData.items];
// //                       newItems[index] = {
// //                         ...newItems[index],
// //                         inventoryId: value,
// //                         description: inventory?.fixedFields.productName || item.description,
// //                         unitPrice: inventory?.fixedFields.unitPrice || item.unitPrice,
// //                         total: (inventory?.fixedFields.unitPrice || item.unitPrice) * item.quantity,
// //                       };
// //                       setFormData({
// //                         ...formData,
// //                         items: newItems,
// //                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
// //                       });
// //                     }}
// //                   >
// //                     <SelectTrigger>
// //                       <SelectValue placeholder="Select item" />
// //                     </SelectTrigger>
// //                     <SelectContent>
// //                       {inventory.map((inv) => (
// //                         <SelectItem key={inv._id} value={inv._id}>
// //                           {inv.fixedFields.productName}
// //                         </SelectItem>
// //                       ))}
// //                     </SelectContent>
// //                   </Select>
// //                   <Input
// //                     type="number"
// //                     placeholder="Quantity"
// //                     value={item.quantity}
// //                     onChange={(e) => {
// //                       const newItems = [...formData.items];
// //                       newItems[index].quantity = Number(e.target.value);
// //                       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// //                       setFormData({
// //                         ...formData,
// //                         items: newItems,
// //                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
// //                       });
// //                     }}
// //                   />
// //                   <Button
// //                     variant="destructive"
// //                     size="sm"
// //                     onClick={() => {
// //                       const newItems = formData.items.filter((_, i) => i !== index);
// //                       setFormData({
// //                         ...formData,
// //                         items: newItems,
// //                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
// //                       });
// //                     }}
// //                   >
// //                     <Trash2 className="h-4 w-4" />
// //                   </Button>
// //                 </div>
// //               ))}
// //               <Button
// //                 variant="outline"
// //                 onClick={() =>
// //                   setFormData({
// //                     ...formData,
// //                     items: [...formData.items, { inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //                   })
// //                 }
// //               >
// //                 Add Item
// //               </Button>
// //             </div>
// //             <div>
// //               <label className="text-sm font-medium">GST Applied</label>
// //               <Checkbox
// //                 checked={formData.gstApplied}
// //                 onCheckedChange={(checked) =>
// //                   setFormData({
// //                     ...formData,
// //                     gstApplied: !!checked,
// //                     totalAmount: formData.items.reduce((sum, i) => sum + i.total, 0) * (checked ? 1.18 : 1),
// //                   })
// //                 }
// //               />
// //             </div>
// //             <div>
// //               <label className="text-sm font-medium">Notes</label>
// //               <Input
// //                 value={formData.notes}
// //                 onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
// //               />
// //             </div>
// //           </div>
// //           <DialogFooter>
// //             <Button onClick={handleCreate}>Create</Button>
// //           </DialogFooter>
// //         </DialogContent>
// //       </Dialog>

// //       {/* Preview Dialog */}
// //       <Dialog open={showPreview} onOpenChange={setShowPreview}>
// //         <DialogContent className="max-w-6xl">
// //           <DialogHeader>
// //             <DialogTitle>Quotation Preview (PDF)</DialogTitle>
// //           </DialogHeader>
// //           {loadingPdf ? (
// //             <p>Loading PDF...</p>
// //           ) : error ? (
// //             <p className="text-red-500">{error}</p>
// //           ) : pdfUrl ? (
// //             <iframe src={pdfUrl} width="100%" height="600px" title="Quotation PDF" />
// //           ) : (
// //             <p>Failed to load PDF.</p>
// //           )}
// //           <div className="flex gap-2 mt-4">
// //             <Button
// //               onClick={() => previewQuotation && sendQuotation(previewQuotation)}
// //               disabled={!previewQuotation || loadingPdf || !pdfUrl}
// //             >
// //               <Send className="h-4 w-4 mr-2" /> Send Quotation
// //             </Button>
// //             <Button
// //               variant="outline"
// //               onClick={() => pdfUrl && navigator.clipboard.writeText(pdfUrl)}
// //               disabled={!pdfUrl}
// //             >
// //               <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
// //             </Button>
// //           </div>
// //         </DialogContent>
// //       </Dialog>
// //     </div>
// //   );
// // }


// import React, { useEffect, useState, useContext } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { AuthContext } from '../contexts/AuthContext';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
// import type { ColumnDef } from '@tanstack/react-table';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { Checkbox } from '@/components/ui/checkbox';
// import { FilePenLine, Plus, Loader2, Trash2, Send, Copy } from 'lucide-react';
// import axios from 'axios';
// import { z } from 'zod';

// interface Customer {
//   _id: string;
//   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
//   customFields?: Record<string, any>;
// }

// interface Inventory {
//   _id: string;
//   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
//   customFields?: Record<string, any>;
// }

// interface Quotation {
//   _id: string;
//   tenantId: string;
//   customerId: string | { _id: string; fixedFields: { name: string; email?: string } };
//   leadId?: string;
//   quotationNumber: string;
//   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
//   totalAmount: number;
//   gstApplied: boolean;
//   status: 'draft' | 'sent' | 'accepted' | 'rejected';
//   createdAt: string;
//   notes?: string;
//   pdfUrl?: string;
// }

// const quotationSchema = z.object({
//   customerId: z.string().min(1, 'Customer is required'),
//   leadId: z.string().optional(),
//   quotationNumber: z.string().min(1, 'Quotation number is required'),
//   items: z
//     .array(
//       z.object({
//         inventoryId: z.string().optional(),
//         description: z.string().min(1, 'Description is required'),
//         quantity: z.number().min(1, 'Quantity must be at least 1'),
//         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
//         total: z.number().min(0, 'Total must be non-negative'),
//       })
//     )
//     .min(1, 'At least one item is required'),
//   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
//   gstApplied: z.boolean(),
//   notes: z.string().optional(),
// });

// const API_BASE_URL = 'http://localhost:5000/api/quotations';

// export default function QuotationsPage() {
//   const { token } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const [quotations, setQuotations] = useState<Quotation[]>([]);
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [inventory, setInventory] = useState<Inventory[]>([]); // Type annotation for inventory
//   const [showCreateDialog, setShowCreateDialog] = useState(false);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
//   const [pdfUrl, setPdfUrl] = useState<string | null>(null);
//   const [loadingPdf, setLoadingPdf] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [formData, setFormData] = useState({
//     customerId: '',
//     leadId: '',
//     quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//     items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
//     totalAmount: 0,
//     gstApplied: false,
//     notes: '',
//   });
//   const [formErrors, setFormErrors] = useState<Record<string, string>>({});

//   // Fetch data
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [quotationsRes, customersRes, inventoryRes] = await Promise.all([
//           axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get('http://localhost:5000/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get('http://localhost:5000/api/inventory', { headers: { Authorization: `Bearer ${token}` } }),
//         ]);
//         setQuotations(quotationsRes.data.data);
//         setCustomers(customersRes.data.data);
//         setInventory(inventoryRes.data.data);
//       } catch (err) {
//         console.error('Fetch data error:', err);
//         setError('Failed to load data');
//       }
//     };
//     fetchData();
//   }, [token]);

//   // Open preview and fetch PDF
//   const openPreview = async (quotation: Quotation) => {
//     setPreviewQuotation(quotation);
//     setShowPreview(true);
//     setLoadingPdf(true);
//     setError(null);
//     try {
//       const response = await axios.post(
//         `${API_BASE_URL}/${quotation._id}/generate-pdf`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       const pdfUrl = response.data.pdfUrl;
//       // Test PDF accessibility
//       await axios.get(pdfUrl, { responseType: 'blob' }); // Verify URL is accessible
//       console.log(pdfUrl)
//       setPdfUrl(pdfUrl);
//     } catch (err) {
//       console.error('Generate PDF error:', err);
//       setError('Failed to load PDF preview. Please check if the PDF file is accessible.');
//     } finally {
//       setLoadingPdf(false);
//     }
//   };

//   // Send quotation
//   const sendQuotation = async (quotation: Quotation) => {
//     try {
//       const response = await axios.post(
//         `${API_BASE_URL}/${quotation._id}/send`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert('Quotation sent successfully! PDF URL copied.');
//       navigator.clipboard.writeText(response.data.pdfUrl); // Copy PDF URL
//       setShowPreview(false);
//       setQuotations((prev) =>
//         prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl: response.data.pdfUrl } : q))
//       );
//     } catch (err) {
//       console.error('Send quotation error:', err);
//       setError('Failed to send quotation. Please check server logs.');
//     }
//   };

//   // Create quotation
//   const handleCreate = async () => {
//     try {
//       const parsed = quotationSchema.safeParse(formData);
//       if (!parsed.success) {
//         const errors = parsed.error.errors.reduce((acc, err) => {
//           acc[err.path.join('.')] = err.message;
//           return acc;
//         }, {} as Record<string, string>);
//         setFormErrors(errors);
//         return;
//       }
//       const response = await axios.post(API_BASE_URL, formData, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setQuotations((prev) => [...prev, response.data.data]);
//       setShowCreateDialog(false);
//       setFormData({
//         customerId: '',
//         leadId: '',
//         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
//         totalAmount: 0,
//         gstApplied: false,
//         notes: '',
//       });
//       setFormErrors({});
//     } catch (err) {
//       console.error('Create quotation error:', err);
//       setError('Failed to create quotation');
//     }
//   };

//   // Table columns
//   const columns: ColumnDef<Quotation>[] = [
//     {
//       accessorKey: 'quotationNumber',
//       header: 'Quotation Number',
//     },
//     {
//       accessorKey: 'customerId.fixedFields.name',
//       header: 'Customer',
//       cell: ({ row }) =>
//         typeof row.original.customerId === 'string'
//           ? 'Loading...'
//           : row.original.customerId.fixedFields.name,
//     },
//     {
//       accessorKey: 'totalAmount',
//       header: 'Total Amount',
//       cell: ({ row }) => `₹${row.original.totalAmount.toFixed(2)}`,
//     },
//     {
//       accessorKey: 'status',
//       header: 'Status',
//     },
//     {
//       id: 'actions',
//       cell: ({ row }) => (
//         <div className="flex gap-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => navigate(`/quotations/${row.original._id}`)}
//           >
//             <FilePenLine className="h-4 w-4" />
//           </Button>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => openPreview(row.original)}
//             disabled={row.original.status !== 'draft'}
//           >
//             <Send className="h-4 w-4" />
//           </Button>
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: quotations,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   return (
//     <div className="p-4">
//       {error && <div className="text-red-500 mb-4">{error}</div>}
//       <div className="flex justify-between mb-4">
//         <Button onClick={() => setShowCreateDialog(true)}>
//           <Plus className="h-4 w-4 mr-2" /> Create Quotation
//         </Button>
//       </div>
//       <Table>
//         <TableHeader>
//           {table.getHeaderGroups().map((headerGroup) => (
//             <TableRow key={headerGroup.id}>
//               {headerGroup.headers.map((header) => (
//                 <TableHead key={header.id}>
//                   {flexRender(header.column.columnDef.header, header.getContext())}
//                 </TableHead>
//               ))}
//             </TableRow>
//           ))}
//         </TableHeader>
//         <TableBody>
//           {table.getRowModel().rows.map((row) => (
//             <TableRow key={row.id}>
//               {row.getVisibleCells().map((cell) => (
//                 <TableCell key={cell.id}>
//                   {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                 </TableCell>
//               ))}
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>

//       {/* Create Quotation Dialog */}
//       <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Create Quotation</DialogTitle>
//           </DialogHeader>
//           <div className="space-y-4">
//             <div>
//               <label className="text-sm font-medium">Customer</label>
//               <Select
//                 value={formData.customerId}
//                 onValueChange={(value) => setFormData({ ...formData, customerId: value })}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select customer" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {customers.map((customer) => (
//                     <SelectItem key={customer._id} value={customer._id}>
//                       {customer.fixedFields.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {formErrors.customerId && <p className="text-red-500 text-sm">{formErrors.customerId}</p>}
//             </div>
//             <div>
//               <label className="text-sm font-medium">Quotation Number</label>
//               <Input
//                 value={formData.quotationNumber}
//                 onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
//               />
//               {formErrors.quotationNumber && (
//                 <p className="text-red-500 text-sm">{formErrors.quotationNumber}</p>
//               )}
//             </div>
//             <div>
//               <label className="text-sm font-medium">Items</label>
//               {formData.items.map((item, index) => (
//                 <div key={index} className="flex gap-2 mb-2">
//                   <Select
//                     value={item.inventoryId}
//                     onValueChange={(value: string) => {
//                       const selectedInventory = inventory.find((inv: Inventory) => inv._id === value);
//                       const newItems = [...formData.items];
//                       newItems[index] = {
//                         ...newItems[index],
//                         inventoryId: value,
//                         description: selectedInventory?.fixedFields.productName || item.description,
//                         unitPrice: selectedInventory?.fixedFields.unitPrice || item.unitPrice,
//                         total: (selectedInventory?.fixedFields.unitPrice || item.unitPrice) * item.quantity,
//                       };
//                       setFormData({
//                         ...formData,
//                         items: newItems,
//                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
//                       });
//                     }}
//                   >
//                     <SelectTrigger>
//                       <SelectValue placeholder="Select item" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {inventory.map((inv: Inventory) => (
//                         <SelectItem key={inv._id} value={inv._id}>
//                           {inv.fixedFields.productName}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                   <Input
//                     type="number"
//                     placeholder="Quantity"
//                     value={item.quantity}
//                     onChange={(e) => {
//                       const newItems = [...formData.items];
//                       newItems[index].quantity = Number(e.target.value);
//                       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
//                       setFormData({
//                         ...formData,
//                         items: newItems,
//                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
//                       });
//                     }}
//                   />
//                   <Button
//                     variant="destructive"
//                     size="sm"
//                     onClick={() => {
//                       const newItems = formData.items.filter((_, i) => i !== index);
//                       setFormData({
//                         ...formData,
//                         items: newItems,
//                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
//                       });
//                     }}
//                   >
//                     <Trash2 className="h-4 w-4" />
//                   </Button>
//                 </div>
//               ))}
//               <Button
//                 variant="outline"
//                 onClick={() =>
//                   setFormData({
//                     ...formData,
//                     items: [...formData.items, { inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
//                   })
//                 }
//               >
//                 Add Item
//               </Button>
//             </div>
//             <div>
//               <label className="text-sm font-medium">GST Applied</label>
//               <Checkbox
//                 checked={formData.gstApplied}
//                 onCheckedChange={(checked) =>
//                   setFormData({
//                     ...formData,
//                     gstApplied: !!checked,
//                     totalAmount: formData.items.reduce((sum, i) => sum + i.total, 0) * (checked ? 1.18 : 1),
//                   })
//                 }
//               />
//             </div>
//             <div>
//               <label className="text-sm font-medium">Notes</label>
//               <Input
//                 value={formData.notes}
//                 onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
//               />
//             </div>
//           </div>
//           <DialogFooter>
//             <Button onClick={handleCreate}>Create</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* Preview Dialog */}
//       <Dialog open={showPreview} onOpenChange={setShowPreview}>
//         <DialogContent className="max-w-6xl">
//           <DialogHeader>
//             <DialogTitle>Quotation Preview (PDF)</DialogTitle>
//           </DialogHeader>
//           {loadingPdf ? (
//             <p>Loading PDF...</p>
//           ) : error ? (
//             <p className="text-red-500">{error}</p>
//           ) : pdfUrl ? (
//             <iframe src={pdfUrl} width="100%" height="600px" title="Quotation PDF" />
//           ) : (
//             <p>Failed to load PDF.</p>
//           )}
//           <div className="flex gap-2 mt-4">
//             <Button
//               onClick={() => previewQuotation && sendQuotation(previewQuotation)}
//               disabled={!previewQuotation || loadingPdf || !pdfUrl}
//             >
//               <Send className="h-4 w-4 mr-2" /> Send Quotation
//             </Button>
//             <Button
//               variant="outline"
//               onClick={() => pdfUrl && navigator.clipboard.writeText(pdfUrl)}
//               disabled={!pdfUrl}
//             >
//               <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }


// import React, { useEffect, useState, useContext } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { AuthContext } from '../contexts/AuthContext';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
// import type { ColumnDef } from '@tanstack/react-table';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { Checkbox } from '@/components/ui/checkbox';
// import { FilePenLine, Plus, Loader2, Trash2, Send, Copy } from 'lucide-react';
// import axios from 'axios';
// import { z } from 'zod';

// interface Customer {
//   _id: string;
//   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
//   customFields?: Record<string, any>;
// }

// interface Inventory {
//   _id: string;
//   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
//   customFields?: Record<string, any>;
// }

// interface Quotation {
//   _id: string;
//   tenantId: string;
//   customerId: string | { _id: string; fixedFields: { name: string; email?: string } };
//   leadId?: string;
//   quotationNumber: string;
//   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
//   totalAmount: number;
//   gstApplied: boolean;
//   status: 'draft' | 'sent' | 'accepted' | 'rejected';
//   createdAt: string;
//   notes?: string;
//   pdfUrl?: string;
// }

// const quotationSchema = z.object({
//   customerId: z.string().min(1, 'Customer is required'),
//   leadId: z.string().optional(),
//   quotationNumber: z.string().min(1, 'Quotation number is required'),
//   items: z
//     .array(
//       z.object({
//         inventoryId: z.string().optional(),
//         description: z.string().min(1, 'Description is required'),
//         quantity: z.number().min(1, 'Quantity must be at least 1'),
//         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
//         total: z.number().min(0, 'Total must be non-negative'),
//       })
//     )
//     .min(1, 'At least one item is required'),
//   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
//   gstApplied: z.boolean(),
//   notes: z.string().optional(),
// });

// const API_BASE_URL = 'http://localhost:5000/api/quotations';

// export default function QuotationsPage() {
//   const { token } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const [quotations, setQuotations] = useState<Quotation[]>([]);
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [inventory, setInventory] = useState<Inventory[]>([]);
//   const [showCreateDialog, setShowCreateDialog] = useState(false);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
//   const [pdfUrl, setPdfUrl] = useState<string | null>(null);
//   const [loadingPdf, setLoadingPdf] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [formData, setFormData] = useState({
//     customerId: '',
//     leadId: '',
//     quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//     items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
//     totalAmount: 0,
//     gstApplied: false,
//     notes: '',
//   });
//   const [formErrors, setFormErrors] = useState<Record<string, string>>({});

//   // Fetch data
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [quotationsRes, customersRes, inventoryRes] = await Promise.all([
//           axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get('http://localhost:5000/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get('http://localhost:5000/api/inventory', { headers: { Authorization: `Bearer ${token}` } }),
//         ]);
//         setQuotations(quotationsRes.data.data);
//         setCustomers(customersRes.data.data);
//         setInventory(inventoryRes.data.data);
//       } catch (err) {
//         console.error('Fetch data error:', err);
//         setError('Failed to load data');
//       }
//     };
//     fetchData();
//   }, [token]);

//   // Open preview and fetch PDF
//   const openPreview = async (quotation: Quotation) => {
//     setPreviewQuotation(quotation);
//     setShowPreview(true);
//     setLoadingPdf(true);
//     setError(null);
//     try {
//       const response = await axios.post(
//         `${API_BASE_URL}/${quotation._id}/generate-pdf`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       console.log('Generate PDF response:', response.data); // Log full response
//       const pdfUrl = response.data.data.pdfUrl; // Correct path
//       if (!pdfUrl) {
//         throw new Error('PDF URL not found in response');
//       }
//       // Test PDF accessibility
//       await axios.get(pdfUrl, { responseType: 'blob' });
//       console.log('PDF URL:', pdfUrl);
//       setPdfUrl(pdfUrl);
//     } catch (err: any) {
//       console.error('Generate PDF error:', err);
//       setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}`);
//     } finally {
//       setLoadingPdf(false);
//     }
//   };

//   // Send quotation
//   const sendQuotation = async (quotation: Quotation) => {
//     try {
//       const response = await axios.post(
//         `${API_BASE_URL}/${quotation._id}/send`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       console.log('Send quotation response:', response.data); // Log response
//       const pdfUrl = response.data.pdfUrl; // Ensure this matches response structure
//       if (!pdfUrl) {
//         throw new Error('PDF URL not found in send response');
//       }
//       alert('Quotation sent successfully! PDF URL copied.');
//       navigator.clipboard.writeText(pdfUrl);
//       setShowPreview(false);
//       setQuotations((prev) =>
//         prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
//       );
//     } catch (err) {
//       console.error('Send quotation error:', err);
//       setError('Failed to send quotation. Please check server logs.');
//     }
//   };

//   // Create quotation
//   const handleCreate = async () => {
//     try {
//       const parsed = quotationSchema.safeParse(formData);
//       if (!parsed.success) {
//         const errors = parsed.error.errors.reduce((acc, err) => {
//           acc[err.path.join('.')] = err.message;
//           return acc;
//         }, {} as Record<string, string>);
//         setFormErrors(errors);
//         return;
//       }
//       const response = await axios.post(API_BASE_URL, formData, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setQuotations((prev) => [...prev, response.data.data]);
//       setShowCreateDialog(false);
//       setFormData({
//         customerId: '',
//         leadId: '',
//         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
//         totalAmount: 0,
//         gstApplied: false,
//         notes: '',
//       });
//       setFormErrors({});
//     } catch (err) {
//       console.error('Create quotation error:', err);
//       setError('Failed to create quotation');
//     }
//   };

//   // Table columns
//   const columns: ColumnDef<Quotation>[] = [
//     {
//       accessorKey: 'quotationNumber',
//       header: 'Quotation Number',
//     },
//     {
//       accessorKey: 'customerId.fixedFields.name',
//       header: 'Customer',
//       cell: ({ row }) =>
//         typeof row.original.customerId === 'string'
//           ? 'Loading...'
//           : row.original.customerId.fixedFields.name,
//     },
//     {
//       accessorKey: 'totalAmount',
//       header: 'Total Amount',
//       cell: ({ row }) => `₹${row.original.totalAmount.toFixed(2)}`,
//     },
//     {
//       accessorKey: 'status',
//       header: 'Status',
//     },
//     {
//       id: 'actions',
//       cell: ({ row }) => (
//         <div className="flex gap-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => navigate(`/quotations/${row.original._id}`)}
//           >
//             <FilePenLine className="h-4 w-4" />
//           </Button>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => openPreview(row.original)}
//             disabled={row.original.status !== 'draft'}
//           >
//             <Send className="h-4 w-4" />
//           </Button>
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: quotations,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   return (
//     <div className="p-4">
//       {error && <div className="text-red-500 mb-4">{error}</div>}
//       <div className="flex justify-between mb-4">
//         <Button onClick={() => setShowCreateDialog(true)}>
//           <Plus className="h-4 w-4 mr-2" /> Create Quotation
//         </Button>
//       </div>
//       <Table>
//         <TableHeader>
//           {table.getHeaderGroups().map((headerGroup) => (
//             <TableRow key={headerGroup.id}>
//               {headerGroup.headers.map((header) => (
//                 <TableHead key={header.id}>
//                   {flexRender(header.column.columnDef.header, header.getContext())}
//                 </TableHead>
//               ))}
//             </TableRow>
//           ))}
//         </TableHeader>
//         <TableBody>
//           {table.getRowModel().rows.map((row) => (
//             <TableRow key={row.id}>
//               {row.getVisibleCells().map((cell) => (
//                 <TableCell key={cell.id}>
//                   {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                 </TableCell>
//               ))}
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>

//       {/* Create Quotation Dialog */}
//       <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Create Quotation</DialogTitle>
//           </DialogHeader>
//           <div className="space-y-4">
//             <div>
//               <label className="text-sm font-medium">Customer</label>
//               <Select
//                 value={formData.customerId}
//                 onValueChange={(value) => setFormData({ ...formData, customerId: value })}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select customer" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {customers.map((customer) => (
//                     <SelectItem key={customer._id} value={customer._id}>
//                       {customer.fixedFields.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {formErrors.customerId && <p className="text-red-500 text-sm">{formErrors.customerId}</p>}
//             </div>
//             <div>
//               <label className="text-sm font-medium">Quotation Number</label>
//               <Input
//                 value={formData.quotationNumber}
//                 onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
//               />
//               {formErrors.quotationNumber && (
//                 <p className="text-red-500 text-sm">{formErrors.quotationNumber}</p>
//               )}
//             </div>
//             <div>
//               <label className="text-sm font-medium">Items</label>
//               {formData.items.map((item, index) => (
//                 <div key={index} className="flex gap-2 mb-2">
//                   <Select
//                     value={item.inventoryId}
//                     onValueChange={(value: string) => {
//                       const selectedInventory = inventory.find((inv: Inventory) => inv._id === value);
//                       const newItems = [...formData.items];
//                       newItems[index] = {
//                         ...newItems[index],
//                         inventoryId: value,
//                         description: selectedInventory?.fixedFields.productName || item.description,
//                         unitPrice: selectedInventory?.fixedFields.unitPrice || item.unitPrice,
//                         total: (selectedInventory?.fixedFields.unitPrice || item.unitPrice) * item.quantity,
//                       };
//                       setFormData({
//                         ...formData,
//                         items: newItems,
//                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
//                       });
//                     }}
//                   >
//                     <SelectTrigger>
//                       <SelectValue placeholder="Select item" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {inventory.map((inv: Inventory) => (
//                         <SelectItem key={inv._id} value={inv._id}>
//                           {inv.fixedFields.productName}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                   <Input
//                     type="number"
//                     placeholder="Quantity"
//                     value={item.quantity}
//                     onChange={(e) => {
//                       const newItems = [...formData.items];
//                       newItems[index].quantity = Number(e.target.value);
//                       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
//                       setFormData({
//                         ...formData,
//                         items: newItems,
//                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
//                       });
//                     }}
//                   />
//                   <Button
//                     variant="destructive"
//                     size="sm"
//                     onClick={() => {
//                       const newItems = formData.items.filter((_, i) => i !== index);
//                       setFormData({
//                         ...formData,
//                         items: newItems,
//                         totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
//                       });
//                     }}
//                   >
//                     <Trash2 className="h-4 w-4" />
//                   </Button>
//                 </div>
//               ))}
//               <Button
//                 variant="outline"
//                 onClick={() =>
//                   setFormData({
//                     ...formData,
//                     items: [...formData.items, { inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
//                   })
//                 }
//               >
//                 Add Item
//               </Button>
//             </div>
//             <div>
//               <label className="text-sm font-medium">GST Applied</label>
//               <Checkbox
//                 checked={formData.gstApplied}
//                 onCheckedChange={(checked) =>
//                   setFormData({
//                     ...formData,
//                     gstApplied: !!checked,
//                     totalAmount: formData.items.reduce((sum, i) => sum + i.total, 0) * (checked ? 1.18 : 1),
//                   })
//                 }
//               />
//             </div>
//             <div>
//               <label className="text-sm font-medium">Notes</label>
//               <Input
//                 value={formData.notes}
//                 onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
//               />
//             </div>
//           </div>
//           <DialogFooter>
//             <Button onClick={handleCreate}>Create</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* Preview Dialog */}
//       <Dialog open={showPreview} onOpenChange={setShowPreview}>
//         <DialogContent className="max-w-6xl">
//           <DialogHeader>
//             <DialogTitle>Quotation Preview (PDF)</DialogTitle>
//           </DialogHeader>
//           {loadingPdf ? (
//             <p>Loading PDF...</p>
//           ) : error ? (
//             <p className="text-red-500">{error}</p>
//           ) : pdfUrl ? (
//             <iframe src={pdfUrl} width="100%" height="600px" title="Quotation PDF" />
//           ) : (
//             <p>Failed to load PDF.</p>
//           )}
//           <div className="flex gap-2 mt-4">
//             <Button
//               onClick={() => previewQuotation && sendQuotation(previewQuotation)}
//               disabled={!previewQuotation || loadingPdf || !pdfUrl}
//             >
//               <Send className="h-4 w-4 mr-2" /> Send Quotation
//             </Button>
//             <Button
//               variant="outline"
//               onClick={() => pdfUrl && navigator.clipboard.writeText(pdfUrl)}
//               disabled={!pdfUrl}
//             >
//               <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }


import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { FilePenLine, Plus, Loader2, Trash2, Send, Copy } from 'lucide-react';
import axios from 'axios';
import { z } from 'zod';

interface Customer {
  _id: string;
  fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
  customFields?: Record<string, any>;
}

interface Inventory {
  _id: string;
  fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
  customFields?: Record<string, any>;
}

interface Quotation {
  _id: string;
  tenantId: string;
  customerId: string | { _id: string; fixedFields: { name: string; email?: string } };
  leadId?: string;
  quotationNumber: string;
  items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
  totalAmount: number;
  gstApplied: boolean;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  notes?: string;
  pdfUrl?: string;
}

const quotationSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  leadId: z.string().optional(),
  quotationNumber: z.string().min(1, 'Quotation number is required'),
  items: z
    .array(
      z.object({
        inventoryId: z.string().optional(),
        description: z.string().min(1, 'Description is required'),
        quantity: z.number().min(1, 'Quantity must be at least 1'),
        unitPrice: z.number().min(0, 'Unit price must be non-negative'),
        total: z.number().min(0, 'Total must be non-negative'),
      })
    )
    .min(1, 'At least one item is required'),
  totalAmount: z.number().min(0, 'Total amount must be non-negative'),
  gstApplied: z.boolean(),
  notes: z.string().optional(),
});

const API_BASE_URL = 'http://localhost:5000/api/quotations';

export default function QuotationsPage() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customerId: '',
    leadId: '',
    quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
    totalAmount: 0,
    gstApplied: false,
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quotationsRes, customersRes, inventoryRes] = await Promise.all([
          axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5000/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5000/api/inventory', { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setQuotations(quotationsRes.data.data);
        setCustomers(customersRes.data.data);
        setInventory(inventoryRes.data.data);
      } catch (err) {
        console.error('Fetch data error:', err);
        setError('Failed to load data. Please check the server connection.');
      }
    };
    fetchData();
  }, [token]);

  // Open preview and fetch PDF
  // const openPreview = async (quotation: Quotation) => {
  //   setPreviewQuotation(quotation);
  //   setShowPreview(true);
  //   setLoadingPdf(true);
  //   setError(null);
  //   try {
  //     const response = await axios.post(
  //       `${API_BASE_URL}/${quotation._id}/generate-pdf`,
  //       {},
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );
  //     console.log('Generate PDF response:', response.data);
  //     const pdfUrl = response.data.data.pdfUrl;
  //     if (!pdfUrl) {
  //       throw new Error('PDF URL not found in response');
  //     }
  //     // Test PDF accessibility
  //     try {
  //       await axios.get(pdfUrl, { responseType: 'blob' });
  //       console.log('PDF URL accessible:', pdfUrl);
  //     } catch (fetchError) {
  //       console.error('PDF fetch error:', fetchError);
  //       throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError}`);
  //     }
  //     setPdfUrl(pdfUrl);
  //   } catch (err: any) {
  //     console.error('Generate PDF error:', err);
  //     setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}. Check server logs for details.`);
  //   } finally {
  //     setLoadingPdf(false);
  //   }
  // };

  // Send quotation
  // const sendQuotation = async (quotation: Quotation) => {
  //   try {
  //     const response = await axios.post(
  //       `${API_BASE_URL}/${quotation._id}/send`,
  //       {},
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );
  //     console.log('Send quotation response:', response.data);
  //     // const pdfUrl = response.data.pdfUrl;
  //     const pdfUrl = response.data.data?.pdfUrl || response.data.pdfUrl; // Handle both response structures
  //     console.log("___________________________________******************", pdfUrl)
  //     if (!pdfUrl) {
  //       throw new Error('PDF URL not found in send response');
  //     }
  //     alert('Quotation sent successfully! PDF URL copied.');
  //     navigator.clipboard.writeText(pdfUrl);
  //     setShowPreview(false);
  //     setQuotations((prev) =>
  //       prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
  //     );
  //   } catch (err: any) {
  //     console.error('Send quotation error:', err);
  //     setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
  //   }
  // };


  // Inside QuotationsPage.tsx
  // const sendQuotation = async (quotation: Quotation) => {
  //   try {
  //     const response = await axios.post(
  //       `${API_BASE_URL}/${quotation._id}/send`,
  //       {},
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );
  //     console.log('Send quotation response:', response.data);
  //     const pdfUrl = response.data.data?.pdfUrl || response.data.pdfUrl; // Handle both response structures
  //     if (!pdfUrl) {
  //       throw new Error('PDF URL not found in send response');
  //     }
  //     alert('Quotation sent successfully! PDF URL copied.');
  //     navigator.clipboard.writeText(pdfUrl);
  //     setShowPreview(false);
  //     setQuotations((prev) =>
  //       prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
  //     );
  //   } catch (err: any) {
  //     console.error('Send quotation error:', err);
  //     setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
  //   }
  // };

  // const openPreview = async (quotation: Quotation) => {
  //   setPreviewQuotation(quotation);
  //   setShowPreview(true);
  //   setLoadingPdf(true);
  //   setError(null);
  //   try {
  //     const response = await axios.post(
  //       `${API_BASE_URL}/${quotation._id}/generate-pdf`,
  //       {},
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );
  //     console.log('Generate PDF response:', JSON.stringify(response.data, null, 2));
  //     const pdfUrl = response.data.data.pdfUrl;
  //     if (!pdfUrl) {
  //       throw new Error('PDF URL not found in response');
  //     }
  //     if (!pdfUrl.startsWith('http')) {
  //       throw new Error(`Invalid PDF URL: ${pdfUrl}`);
  //     }
  //     try {
  //       await axios.get(pdfUrl, { responseType: 'blob' });
  //       console.log('PDF URL accessible:', pdfUrl);
  //     } catch (fetchError: any) {
  //       console.error('PDF fetch error:', fetchError);
  //       throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError.message}`);
  //     }
  //     setPdfUrl(pdfUrl);
  //   } catch (err: any) {
  //     console.error('Generate PDF error:', err);
  //     setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}. Check server logs.`);
  //   } finally {
  //     setLoadingPdf(false);
  //   }
  // };


  const openPreview = async (quotation: Quotation) => {
    setPreviewQuotation(quotation);
    setShowPreview(true);
    setLoadingPdf(true);
    setError(null);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/${quotation._id}/generate-pdf`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Generate PDF response:', JSON.stringify(response.data, null, 2));
      const pdfUrl = response.data.data.pdfUrl;
      if (!pdfUrl) {
        throw new Error('PDF URL not found in response');
      }
      if (!pdfUrl.startsWith('http')) {
        throw new Error(`Invalid PDF URL: ${pdfUrl}`);
      }
      try {
        await axios.get(pdfUrl, { responseType: 'blob' });
        console.log('PDF URL accessible:', pdfUrl);
      } catch (fetchError: any) {
        console.error('PDF fetch error:', fetchError);
        throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError.message}`);
      }
      setPdfUrl(pdfUrl);
    } catch (err: any) {
      console.error('Generate PDF error:', err);
      setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}. Check server logs.`);
    } finally {
      setLoadingPdf(false);
    }
  };

  const sendQuotation = async (quotation: Quotation) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/${quotation._id}/send`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Send quotation response:', JSON.stringify(response.data, null, 2));
      const pdfUrl = response.data.data?.pdfUrl || response.data.pdfUrl;
      if (!pdfUrl) {
        throw new Error('PDF URL not found in send response');
      }
      if (!pdfUrl.startsWith('http')) {
        throw new Error(`Invalid PDF URL: ${pdfUrl}`);
      }
      alert('Quotation sent successfully! PDF URL copied.');
      navigator.clipboard.writeText(pdfUrl);
      setShowPreview(false);
      setQuotations((prev) =>
        prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
      );
    } catch (err: any) {
      console.error('Send quotation error:', err);
      setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
    }
  };

  // Create quotation
  const handleCreate = async () => {
    try {
      const parsed = quotationSchema.safeParse(formData);
      if (!parsed.success) {
        const errors = parsed.error.errors.reduce((acc, err) => {
          acc[err.path.join('.')] = err.message;
          return acc;
        }, {} as Record<string, string>);
        setFormErrors(errors);
        return;
      }
      const response = await axios.post(API_BASE_URL, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuotations((prev) => [...prev, response.data.data]);
      setShowCreateDialog(false);
      setFormData({
        customerId: '',
        leadId: '',
        quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        items: [{ inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        totalAmount: 0,
        gstApplied: false,
        notes: '',
      });
      setFormErrors({});
    } catch (err) {
      console.error('Create quotation error:', err);
      setError('Failed to create quotation. Check server logs.');
    }
  };

  // Table columns
  const columns: ColumnDef<Quotation>[] = [
    {
      accessorKey: 'quotationNumber',
      header: 'Quotation Number',
    },
    {
      accessorKey: 'customerId.fixedFields.name',
      header: 'Customer',
      cell: ({ row }) =>
        typeof row.original.customerId === 'string'
          ? 'Loading...'
          : row.original.customerId.fixedFields.name,
    },
    {
      accessorKey: 'totalAmount',
      header: 'Total Amount',
      cell: ({ row }) => `₹${row.original.totalAmount.toFixed(2)}`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/quotations/${row.original._id}`)}
          >
            <FilePenLine className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openPreview(row.original)}
            disabled={row.original.status !== 'draft'}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: quotations,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="p-4">
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <div className="flex justify-between mb-4">
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create Quotation
        </Button>
      </div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Create Quotation Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Quotation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Customer</label>
              <Select
                value={formData.customerId}
                onValueChange={(value) => setFormData({ ...formData, customerId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer._id} value={customer._id}>
                      {customer.fixedFields.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.customerId && <p className="text-red-500 text-sm">{formErrors.customerId}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Quotation Number</label>
              <Input
                value={formData.quotationNumber}
                onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
              />
              {formErrors.quotationNumber && (
                <p className="text-red-500 text-sm">{formErrors.quotationNumber}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Items</label>
              {formData.items.map((item, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Select
                    value={item.inventoryId}
                    onValueChange={(value: string) => {
                      const selectedInventory = inventory.find((inv: Inventory) => inv._id === value);
                      const newItems = [...formData.items];
                      newItems[index] = {
                        ...newItems[index],
                        inventoryId: value,
                        description: selectedInventory?.fixedFields.productName || item.description,
                        unitPrice: selectedInventory?.fixedFields.unitPrice || item.unitPrice,
                        total: (selectedInventory?.fixedFields.unitPrice || item.unitPrice) * item.quantity,
                      };
                      setFormData({
                        ...formData,
                        items: newItems,
                        totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select item" />
                    </SelectTrigger>
                    <SelectContent>
                      {inventory.map((inv: Inventory) => (
                        <SelectItem key={inv._id} value={inv._id}>
                          {inv.fixedFields.productName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Quantity"
                    value={item.quantity}
                    onChange={(e) => {
                      const newItems = [...formData.items];
                      newItems[index].quantity = Number(e.target.value);
                      newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
                      setFormData({
                        ...formData,
                        items: newItems,
                        totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
                      });
                    }}
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      const newItems = formData.items.filter((_, i) => i !== index);
                      setFormData({
                        ...formData,
                        items: newItems,
                        totalAmount: newItems.reduce((sum, i) => sum + i.total, 0) * (formData.gstApplied ? 1.18 : 1),
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() =>
                  setFormData({
                    ...formData,
                    items: [...formData.items, { inventoryId: '', description: '', quantity: 1, unitPrice: 0, total: 0 }],
                  })
                }
              >
                Add Item
              </Button>
            </div>
            <div>
              <label className="text-sm font-medium">GST Applied</label>
              <Checkbox
                checked={formData.gstApplied}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    gstApplied: !!checked,
                    totalAmount: formData.items.reduce((sum, i) => sum + i.total, 0) * (checked ? 1.18 : 1),
                  })
                }
              />
            </div>
            <div>
              <label className="text-sm font-medium">Notes</label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Quotation Preview (PDF)</DialogTitle>
          </DialogHeader>
          {loadingPdf ? (
            <p>Loading PDF...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : pdfUrl ? (
            <iframe src={pdfUrl} width="100%" height="600px" title="Quotation PDF" />
          ) : (
            <p>Failed to load PDF. Please check server logs.</p>
          )}
          <div className="flex gap-2 mt-4">
            <Button
              onClick={() => previewQuotation && sendQuotation(previewQuotation)}
              disabled={!previewQuotation || loadingPdf || !pdfUrl}
            >
              <Send className="h-4 w-4 mr-2" /> Send Quotation
            </Button>
            <Button
              variant="outline"
              onClick={() => pdfUrl && navigator.clipboard.writeText(pdfUrl)}
              disabled={!pdfUrl}
            >
              <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}