// // // import React, { useEffect, useState, useContext } from 'react';
// // // import { useLocation, useNavigate } from 'react-router-dom';
// // // import { AuthContext } from '../contexts/AuthContext';
// // // import {
// // //   Table,
// // //   TableBody,
// // //   TableCell,
// // //   TableHead,
// // //   TableHeader,
// // //   TableRow,
// // // } from '@/components/ui/table';
// // // import {
// // //   flexRender,
// // //   getCoreRowModel,
// // //   useReactTable,
// // // } from '@tanstack/react-table';
// // // import type { ColumnDef } from '@tanstack/react-table';
// // // import { Button } from '@/components/ui/button';
// // // import { Input } from '@/components/ui/input';
// // // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // // import { Checkbox } from '@/components/ui/checkbox';
// // // import { FilePenLine, Plus, Loader2, Trash2 } from 'lucide-react';
// // // import axios from 'axios';
// // // import { z } from 'zod';

// // // // Error Boundary Component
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

// // // interface Customer {
// // //   _id: string;
// // //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// // //   customFields?: Record<string, any>;
// // // }

// // // interface Inventory {
// // //   _id: string;
// // //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// // //   customFields: Record<string, any>;
// // // }

// // // interface Quotation {
// // //   _id: string;
// // //   tenantId: string;
// // //   customerId: string | { _id: string; fixedFields: { name: string } };
// // //   leadId?: string;
// // //   quotationNumber: string;
// // //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// // //   totalAmount: number;
// // //   gstApplied: boolean;
// // //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// // //   createdAt: string;
// // // }

// // // const quotationSchema = z.object({
// // //   customerId: z.string().min(1, 'Customer is required'),
// // //   leadId: z.string().optional(),
// // //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// // //   items: z
// // //     .array(
// // //       z.object({
// // //         inventoryId: z.string().optional(),
// // //         description: z.string().min(1, 'Description is required'),
// // //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// // //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// // //         total: z.number().min(0, 'Total must be non-negative'),
// // //       })
// // //     )
// // //     .min(1, 'At least one item is required'),
// // //   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
// // //   gstApplied: z.boolean(),
// // //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // // });

// // // const API_BASE_URL = 'http://localhost:5000/api/quotations';
// // // const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// // // const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
// // // const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// // // export default function QuotationsPage() {
// // //   const { token } = useContext(AuthContext);
// // //   const navigate = useNavigate();
// // //   const location = useLocation();
// // //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// // //   const [customers, setCustomers] = useState<Customer[]>([]);
// // //   const [inventory, setInventory] = useState<Inventory[]>([]);
// // //   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
// // //   const [showForm, setShowForm] = useState(false);
// // //   const [isLoading, setIsLoading] = useState(false);
// // //   const [isSubmitting, setIsSubmitting] = useState(false);
// // //   const [error, setError] = useState<string | null>(null);
// // //   const [formError, setFormError] = useState<string | null>(null);

// // //   // Form state
// // //   const [formData, setFormData] = useState({
// // //     customerId: '',
// // //     leadId: undefined as string | undefined,
// // //     quotationNumber: '',
// // //     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // //     totalAmount: 0,
// // //     gstApplied: false,
// // //     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
// // //   });

// // //   const axiosInstance = axios.create({
// // //     baseURL: API_BASE_URL,
// // //     headers: { Authorization: `Bearer ${token}` },
// // //   });

// // //   // Pre-fill form from lead
// // //   useEffect(() => {
// // //     if (location.state?.lead && location.state?.customerId) {
// // //       const { lead, customerId } = location.state;
// // //       setFormData({
// // //         customerId,
// // //         leadId: lead._id,
// // //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // //         totalAmount: 0,
// // //         gstApplied: false,
// // //         status: 'draft',
// // //       });
// // //       setShowForm(true);
// // //     }
// // //   }, [location.state]);

// // //   // Fetch data
// // //   useEffect(() => {
// // //     const fetchData = async () => {
// // //       if (!token) {
// // //         setError('No authentication token available');
// // //         return;
// // //       }
// // //       setIsLoading(true);
// // //       try {
// // //         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
// // //           axiosInstance.get('/'),
// // //           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // //           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// // //         ]);
// // //         setQuotations(quotationsResponse.data.data || []);
// // //         setCustomers(customersResponse.data.data || []);
// // //         setInventory(inventoryResponse.data.data || []);
// // //         setError(null);
// // //       } catch (error: any) {
// // //         console.error('Error fetching data:', error);
// // //         setError(error.response?.data?.message || 'Failed to load data');
// // //       } finally {
// // //         setIsLoading(false);
// // //       }
// // //     };
// // //     fetchData();
// // //   }, [token]);

// // //   // Set form data when editing
// // //   useEffect(() => {
// // //     if (editingQuotation) {
// // //       setFormData({
// // //         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
// // //         leadId: editingQuotation.leadId,
// // //         quotationNumber: editingQuotation.quotationNumber,
// // //         items: editingQuotation.items.map(item => ({
// // //           ...item,
// // //           inventoryId: item.inventoryId || undefined,
// // //         })),
// // //         totalAmount: editingQuotation.totalAmount,
// // //         gstApplied: editingQuotation.gstApplied,
// // //         status: editingQuotation.status,
// // //       });
// // //       setShowForm(true);
// // //     } else {
// // //       setFormData({
// // //         customerId: '',
// // //         leadId: undefined,
// // //         quotationNumber: '',
// // //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // //         totalAmount: 0,
// // //         gstApplied: false,
// // //         status: 'draft',
// // //       });
// // //     }
// // //   }, [editingQuotation]);

// // //   const handleAddItem = () => {
// // //     setFormData({
// // //       ...formData,
// // //       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// // //     });
// // //   };

// // //   const handleItemChange = (index: number, field: string, value: any) => {
// // //     const newItems = [...formData.items];
// // //     newItems[index] = { ...newItems[index], [field]: value };

// // //     if (field === 'inventoryId') {
// // //       if (value === 'manual') {
// // //         newItems[index].inventoryId = undefined;
// // //         newItems[index].description = '';
// // //         newItems[index].unitPrice = 0;
// // //         newItems[index].total = 0;
// // //       } else {
// // //         const selectedInventory = inventory.find((inv) => inv._id === value);
// // //         if (selectedInventory) {
// // //           newItems[index].inventoryId = value;
// // //           newItems[index].description = selectedInventory.fixedFields.productName;
// // //           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
// // //           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
// // //           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // //             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // //             return;
// // //           }
// // //         }
// // //       }
// // //     } else if (field === 'quantity' || field === 'unitPrice') {
// // //       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// // //       if (newItems[index].inventoryId) {
// // //         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
// // //         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// // //           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// // //           return;
// // //         }
// // //       }
// // //     }

// // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // //     setFormData({ ...formData, items: newItems, totalAmount });
// // //     setFormError(null);
// // //   };

// // //   const handleRemoveItem = (index: number) => {
// // //     const newItems = formData.items.filter((_, i) => i !== index);
// // //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// // //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// // //     setFormData({ ...formData, items: newItems, totalAmount });
// // //     setFormError(null);
// // //   };

// // //   const handleGstToggle = (checked: boolean) => {
// // //     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
// // //     const totalAmount = checked ? subtotal * 1.18 : subtotal;
// // //     setFormData({ ...formData, gstApplied: checked, totalAmount });
// // //   };

// // //   const handleCreateSalesOrder = async (quotation: Quotation) => {
// // //     try {
// // //       const salesOrderData = {
// // //         customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
// // //         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// // //         quotationId: quotation._id,
// // //         items: quotation.items.map((item) => ({
// // //           partName: item.description,
// // //           description: item.description,
// // //           quantity: item.quantity,
// // //           rate: item.unitPrice,
// // //           warranty: '1 Year',
// // //           gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
// // //           total: item.total,
// // //         })),
// // //         totalAmount: quotation.totalAmount,
// // //         status: 'pending',
// // //       };

// // //       // Update inventory
// // //       for (const item of quotation.items) {
// // //         if (item.inventoryId) {
// // //           const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
// // //           if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
// // //             await axios.put(
// // //               `${INVENTORY_API_URL}/${inventoryItem._id}`,
// // //               {
// // //                 fixedFields: {
// // //                   ...inventoryItem.fixedFields,
// // //                   quantity: inventoryItem.fixedFields.quantity - item.quantity,
// // //                 },
// // //                 customFields: inventoryItem.customFields,
// // //               },
// // //               { headers: { Authorization: `Bearer ${token}` } }
// // //             );
// // //           } else {
// // //             throw new Error(`Insufficient inventory for ${item.description}`);
// // //           }
// // //         }
// // //       }

// // //       // Create sales order
// // //       await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
// // //         headers: { Authorization: `Bearer ${token}` },
// // //       });

// // //       // Update quotation status to accepted
// // //       await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
// // //         headers: { Authorization: `Bearer ${token}` },
// // //       });

// // //       // Refresh quotations
// // //       const response = await axiosInstance.get('/');
// // //       setQuotations(response.data.data || []);

// // //       navigate('/sales');
// // //     } catch (error: any) {
// // //       console.error('Error creating sales order:', error);
// // //       setFormError(error.message || 'Failed to create sales order.');
// // //     }
// // //   };

// // //   const handleSubmit = async (e: React.FormEvent) => {
// // //     e.preventDefault();
// // //     setFormError(null);
// // //     setIsSubmitting(true);

// // //     try {
// // //       // Omit leadId if undefined to avoid sending it as an empty string
// // //       const payload = {
// // //         ...formData,
// // //         leadId: formData.leadId || undefined,
// // //       };
// // //       quotationSchema.parse(payload);
// // //       if (editingQuotation) {
// // //         await axiosInstance.put(`/${editingQuotation._id}`, payload);
// // //         if (formData.status === 'accepted') {
// // //           await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
// // //         }
// // //       } else {
// // //         await axiosInstance.post('/', payload);
// // //       }
// // //       const response = await axiosInstance.get('/');
// // //       setQuotations(response.data.data || []);
// // //       setShowForm(false);
// // //       setEditingQuotation(null);
// // //     } catch (error: any) {
// // //       console.error('Error saving quotation:', error);
// // //       setFormError(error.response?.data?.message || 'Failed to save quotation.');
// // //     } finally {
// // //       setIsSubmitting(false);
// // //     }
// // //   };

// // //   const columns: ColumnDef<Quotation>[] = [
// // //     {
// // //       accessorKey: 'quotationNumber',
// // //       header: 'Quotation Number',
// // //     },
// // //     {
// // //       accessorKey: 'customerId',
// // //       header: 'Customer',
// // //       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
// // //     },
// // //     {
// // //       accessorKey: 'totalAmount',
// // //       header: 'Total Amount',
// // //       cell: ({ row }) => row.original.totalAmount.toFixed(2),
// // //     },
// // //     {
// // //       accessorKey: 'gstApplied',
// // //       header: 'GST Applied',
// // //       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
// // //     },
// // //     {
// // //       accessorKey: 'status',
// // //       header: 'Status',
// // //     },
// // //     {
// // //       id: 'actions',
// // //       header: 'Actions',
// // //       cell: ({ row }) => (
// // //         <div className="flex gap-2">
// // //           <Button
// // //             variant="ghost"
// // //             size="sm"
// // //             onClick={() => setEditingQuotation(row.original)}
// // //             title="Edit Quotation"
// // //           >
// // //             <FilePenLine className="h-4 w-4" />
// // //           </Button>
// // //           {row.original.status === 'sent' && (
// // //             <Button
// // //               variant="outline"
// // //               size="sm"
// // //               onClick={() => handleCreateSalesOrder(row.original)}
// // //               title="Create Sales Order"
// // //             >
// // //               Create Sales Order
// // //             </Button>
// // //           )}
// // //         </div>
// // //       ),
// // //     },
// // //   ];

// // //   const table = useReactTable({
// // //     data: quotations,
// // //     columns,
// // //     getCoreRowModel: getCoreRowModel(),
// // //   });

// // //   const inputStyle = 'border rounded-md p-2';
// // //   const labelStyle = 'text-sm font-medium';

// // //   return (
// // //     <ErrorBoundary>
// // //       <div className="p-4">
// // //         <div className="flex justify-between items-center mb-4">
// // //           <h1 className="text-2xl font-bold">Quotations</h1>
// // //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// // //             <Plus className="h-4 w-4" /> Add Quotation
// // //           </Button>
// // //         </div>

// // //         {isLoading ? (
// // //           <div className="flex justify-center">
// // //             <Loader2 className="h-8 w-8 animate-spin" />
// // //           </div>
// // //         ) : (
// // //           <Table>
// // //             <TableHeader>
// // //               {table.getHeaderGroups().map((headerGroup) => (
// // //                 <TableRow key={headerGroup.id}>
// // //                   {headerGroup.headers.map((header) => (
// // //                     <TableHead key={header.id}>
// // //                       {flexRender(header.column.columnDef.header, header.getContext())}
// // //                     </TableHead>
// // //                   ))}
// // //                 </TableRow>
// // //               ))}
// // //             </TableHeader>
// // //             <TableBody>
// // //               {table.getRowModel().rows.map((row) => (
// // //                 <TableRow key={row.id}>
// // //                   {row.getVisibleCells().map((cell) => (
// // //                     <TableCell key={cell.id}>
// // //                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // //                     </TableCell>
// // //                   ))}
// // //                 </TableRow>
// // //               ))}
// // //             </TableBody>
// // //           </Table>
// // //         )}

// // //         <Dialog open={showForm} onOpenChange={setShowForm}>
// // //           <DialogContent className="max-w-4xl">
// // //             <DialogHeader>
// // //               <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
// // //             </DialogHeader>
// // //             <form onSubmit={handleSubmit} className="space-y-4">
// // //               {formError && <div className="text-red-500">{formError}</div>}
// // //               <div>
// // //                 <label className={labelStyle}>Customer</label>
// // //                 <Select
// // //                   value={formData.customerId}
// // //                   onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// // //                 >
// // //                   <SelectTrigger className={inputStyle}>
// // //                     <SelectValue placeholder="Select customer" />
// // //                   </SelectTrigger>
// // //                   <SelectContent>
// // //                     {customers.map((customer) => (
// // //                       <SelectItem key={customer._id} value={customer._id}>
// // //                         {customer.fixedFields.name}
// // //                       </SelectItem>
// // //                     ))}
// // //                   </SelectContent>
// // //                 </Select>
// // //               </div>
// // //               <div>
// // //                 <label className={labelStyle}>Quotation Number</label>
// // //                 <Input
// // //                   value={formData.quotationNumber}
// // //                   onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// // //                   className={inputStyle}
// // //                   required
// // //                 />
// // //               </div>
// // //               <div>
// // //                 <label className={labelStyle}>Apply GST (18%)</label>
// // //                 <Checkbox
// // //                   checked={formData.gstApplied}
// // //                   onCheckedChange={handleGstToggle}
// // //                   className="ml-2"
// // //                 />
// // //               </div>
// // //               <div>
// // //                 <label className={labelStyle}>Items</label>
// // //                 {formData.items.map((item, index) => (
// // //                   <div key={index} className="flex gap-2 mb-2">
// // //                     <Select
// // //                       value={item.inventoryId || 'manual'}
// // //                       onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
// // //                     >
// // //                       <SelectTrigger className={inputStyle}>
// // //                         <SelectValue placeholder="Select inventory item" />
// // //                       </SelectTrigger>
// // //                       <SelectContent>
// // //                         <SelectItem value="manual">Manual Entry</SelectItem>
// // //                         {inventory.map((inv) => (
// // //                           <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
// // //                             {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
// // //                           </SelectItem>
// // //                         ))}
// // //                       </SelectContent>
// // //                     </Select>
// // //                     <Input
// // //                       placeholder="Description"
// // //                       value={item.description}
// // //                       onChange={(e) => handleItemChange(index, 'description', e.target.value)}
// // //                       className={inputStyle}
// // //                       required
// // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // //                     />
// // //                     <Input
// // //                       type="number"
// // //                       placeholder="Quantity"
// // //                       value={item.quantity}
// // //                       onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
// // //                       className={inputStyle}
// // //                       required
// // //                       min={1}
// // //                     />
// // //                     <Input
// // //                       type="number"
// // //                       placeholder="Unit Price"
// // //                       value={item.unitPrice}
// // //                       onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
// // //                       className={inputStyle}
// // //                       required
// // //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// // //                       min={0}
// // //                     />
// // //                     <Button
// // //                       variant="outline"
// // //                       size="sm"
// // //                       onClick={() => handleRemoveItem(index)}
// // //                     >
// // //                       <Trash2 className="h-4 w-4" />
// // //                     </Button>
// // //                   </div>
// // //                 ))}
// // //                 <Button variant="outline" onClick={handleAddItem}>
// // //                   Add Item
// // //                 </Button>
// // //               </div>
// // //               <div>
// // //                 <label className={labelStyle}>Total Amount</label>
// // //                 <Input
// // //                   type="number"
// // //                   value={formData.totalAmount.toFixed(2)}
// // //                   readOnly
// // //                   className={inputStyle}
// // //                 />
// // //               </div>
// // //               <div>
// // //                 <label className={labelStyle}>Status</label>
// // //                 <Select
// // //                   value={formData.status}
// // //                   onValueChange={(value) => setFormData({ ...formData, status: value as any })}
// // //                 >
// // //                   <SelectTrigger className={inputStyle}>
// // //                     <SelectValue placeholder="Select status" />
// // //                   </SelectTrigger>
// // //                   <SelectContent>
// // //                     <SelectItem value="draft">Draft</SelectItem>
// // //                     <SelectItem value="sent">Sent</SelectItem>
// // //                     <SelectItem value="accepted">Accepted</SelectItem>
// // //                     <SelectItem value="rejected">Rejected</SelectItem>
// // //                   </SelectContent>
// // //                 </Select>
// // //               </div>
// // //               <DialogFooter>
// // //                 <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
// // //                   Cancel
// // //                 </Button>
// // //                 <Button type="submit" disabled={isSubmitting}>
// // //                   {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
// // //                   Save
// // //                 </Button>
// // //               </DialogFooter>
// // //             </form>
// // //           </DialogContent>
// // //         </Dialog>
// // //       </div>
// // //     </ErrorBoundary>
// // //   );
// // // }

// // import React, { useEffect, useState, useContext } from 'react';
// // import { useLocation, useNavigate } from 'react-router-dom';
// // import { AuthContext } from '../contexts/AuthContext';
// // import {
// //   Table,
// //   TableBody,
// //   TableCell,
// //   TableHead,
// //   TableHeader,
// //   TableRow,
// // } from '@/components/ui/table';
// // import {
// //   flexRender,
// //   getCoreRowModel,
// //   useReactTable,
// // } from '@tanstack/react-table';
// // import type { ColumnDef } from '@tanstack/react-table';
// // import { Button } from '@/components/ui/button';
// // import { Input } from '@/components/ui/input';
// // import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // import { Checkbox } from '@/components/ui/checkbox';
// // import { FilePenLine, Plus, Loader2, Trash2 } from 'lucide-react';
// // import axios from 'axios';
// // import { z } from 'zod';

// // // Error Boundary Component
// // interface ErrorBoundaryProps {
// //   children: React.ReactNode;
// // }

// // interface ErrorBoundaryState {
// //   hasError: boolean;
// // }

// // class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
// //   state: ErrorBoundaryState = { hasError: false };

// //   static getDerivedStateFromError(error: any): ErrorBoundaryState {
// //     console.error('ErrorBoundary caught:', error);
// //     return { hasError: true };
// //   }

// //   render() {
// //     if (this.state.hasError) {
// //       return <h1>Something went wrong. Please try again later.</h1>;
// //     }
// //     return this.props.children;
// //   }
// // }

// // interface Customer {
// //   _id: string;
// //   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
// //   customFields?: Record<string, any>;
// // }

// // interface Inventory {
// //   _id: string;
// //   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
// //   customFields: Record<string, any>;
// // }

// // interface Quotation {
// //   _id: string;
// //   tenantId: string;
// //   customerId: string | { _id: string; fixedFields: { name: string } };
// //   leadId?: string;
// //   quotationNumber: string;
// //   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
// //   totalAmount: number;
// //   gstApplied: boolean;
// //   status: 'draft' | 'sent' | 'accepted' | 'rejected';
// //   createdAt: string;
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
// //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // });

// // const API_BASE_URL = 'http://localhost:5000/api/quotations';
// // const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// // const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
// // const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// // export default function QuotationsPage() {
// //   const { token } = useContext(AuthContext);
// //   const navigate = useNavigate();
// //   const location = useLocation();
// //   const [quotations, setQuotations] = useState<Quotation[]>([]);
// //   const [customers, setCustomers] = useState<Customer[]>([]);
// //   const [inventory, setInventory] = useState<Inventory[]>([]);
// //   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
// //   const [showForm, setShowForm] = useState(false);
// //   const [isLoading, setIsLoading] = useState(false);
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const [error, setError] = useState<string | null>(null);
// //   const [formError, setFormError] = useState<string | null>(null);

// //   // Form state
// //   const [formData, setFormData] = useState({
// //     customerId: '',
// //     leadId: undefined as string | undefined,
// //     quotationNumber: '',
// //     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //     totalAmount: 0,
// //     gstApplied: false,
// //     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
// //   });

// //   const axiosInstance = axios.create({
// //     baseURL: API_BASE_URL,
// //     headers: { Authorization: `Bearer ${token}` },
// //   });

// //   // Pre-fill form from lead
// //   useEffect(() => {
// //     if (location.state?.lead && location.state?.customerId) {
// //       const { lead, customerId } = location.state;
// //       setFormData({
// //         customerId,
// //         leadId: lead._id,
// //         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //         totalAmount: 0,
// //         gstApplied: false,
// //         status: 'draft',
// //       });
// //       setShowForm(true);
// //     }
// //   }, [location.state]);

// //   // Fetch data
// //   useEffect(() => {
// //     const fetchData = async () => {
// //       if (!token) {
// //         setError('No authentication token available');
// //         return;
// //       }
// //       setIsLoading(true);
// //       try {
// //         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
// //           axiosInstance.get('/'),
// //           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// //           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// //         ]);
// //         setQuotations(quotationsResponse.data.data || []);
// //         setCustomers(customersResponse.data.data || []);
// //         setInventory(inventoryResponse.data.data || []);
// //         setError(null);
// //       } catch (error: any) {
// //         console.error('Error fetching data:', error);
// //         setError(error.response?.data?.message || 'Failed to load data');
// //       } finally {
// //         setIsLoading(false);
// //       }
// //     };
// //     fetchData();
// //   }, [token]);

// //   // Set form data when editing
// //   useEffect(() => {
// //     if (editingQuotation) {
// //       setFormData({
// //         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
// //         leadId: editingQuotation.leadId,
// //         quotationNumber: editingQuotation.quotationNumber,
// //         items: editingQuotation.items.map(item => ({
// //           ...item,
// //           inventoryId: item.inventoryId || undefined,
// //         })),
// //         totalAmount: editingQuotation.totalAmount,
// //         gstApplied: editingQuotation.gstApplied,
// //         status: editingQuotation.status,
// //       });
// //       setShowForm(true);
// //     } else {
// //       setFormData({
// //         customerId: '',
// //         leadId: undefined,
// //         quotationNumber: '',
// //         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //         totalAmount: 0,
// //         gstApplied: false,
// //         status: 'draft',
// //       });
// //     }
// //   }, [editingQuotation]);

// //   const handleAddItem = () => {
// //     setFormData({
// //       ...formData,
// //       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
// //     });
// //   };

// //   const handleItemChange = (index: number, field: string, value: any) => {
// //     const newItems = [...formData.items];
// //     newItems[index] = { ...newItems[index], [field]: value };

// //     if (field === 'inventoryId') {
// //       if (value === 'manual') {
// //         newItems[index].inventoryId = undefined;
// //         newItems[index].description = '';
// //         newItems[index].unitPrice = 0;
// //         newItems[index].total = 0;
// //       } else {
// //         const selectedInventory = inventory.find((inv) => inv._id === value);
// //         if (selectedInventory) {
// //           newItems[index].inventoryId = value;
// //           newItems[index].description = selectedInventory.fixedFields.productName;
// //           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
// //           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
// //           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// //             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// //             return;
// //           }
// //         }
// //       }
// //     } else if (field === 'quantity' || field === 'unitPrice') {
// //       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
// //       if (newItems[index].inventoryId) {
// //         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
// //         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
// //           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
// //           return;
// //         }
// //       }
// //     }

// //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// //     setFormData({ ...formData, items: newItems, totalAmount });
// //     setFormError(null);
// //   };

// //   const handleRemoveItem = (index: number) => {
// //     const newItems = formData.items.filter((_, i) => i !== index);
// //     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
// //     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
// //     setFormData({ ...formData, items: newItems, totalAmount });
// //     setFormError(null);
// //   };

// //   const handleGstToggle = (checked: boolean) => {
// //     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
// //     const totalAmount = checked ? subtotal * 1.18 : subtotal;
// //     setFormData({ ...formData, gstApplied: checked, totalAmount });
// //   };

// //   const handleCreateSalesOrder = async (quotation: Quotation) => {
// //     try {
// //       const salesOrderData = {
// //         customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
// //         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// //         quotationId: quotation._id,
// //         items: quotation.items.map((item) => ({
// //           partName: item.description,
// //           description: item.description,
// //           quantity: item.quantity,
// //           rate: item.unitPrice,
// //           warranty: '1 Year',
// //           gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
// //           total: item.total,
// //         })),
// //         totalAmount: quotation.totalAmount,
// //         status: 'pending',
// //       };

// //       // Update inventory
// //       for (const item of quotation.items) {
// //         if (item.inventoryId) {
// //           const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
// //           if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
// //             await axios.put(
// //               `${INVENTORY_API_URL}/${inventoryItem._id}`,
// //               {
// //                 fixedFields: {
// //                   ...inventoryItem.fixedFields,
// //                   quantity: inventoryItem.fixedFields.quantity - item.quantity,
// //                 },
// //                 customFields: inventoryItem.customFields,
// //               },
// //               { headers: { Authorization: `Bearer ${token}` } }
// //             );
// //           } else {
// //             throw new Error(`Insufficient inventory for ${item.description}`);
// //           }
// //         }
// //       }

// //       // Create sales order
// //       await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       // Update quotation status to accepted
// //       await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       // Refresh quotations
// //       const response = await axiosInstance.get('/');
// //       setQuotations(response.data.data || []);

// //       navigate('/sales');
// //     } catch (error: any) {
// //       console.error('Error creating sales order:', error);
// //       setFormError(error.message || 'Failed to create sales order.');
// //     }
// //   };

// //   const handleSubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     setFormError(null);
// //     setIsSubmitting(true);

// //     try {
// //       // Omit leadId if undefined to avoid sending it as an empty string
// //       const payload = {
// //         ...formData,
// //         leadId: formData.leadId || undefined,
// //       };
// //       quotationSchema.parse(payload);
// //       if (editingQuotation) {
// //         await axiosInstance.put(`/${editingQuotation._id}`, payload);
// //         if (formData.status === 'accepted') {
// //           await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
// //         }
// //       } else {
// //         await axiosInstance.post('/', payload);
// //       }
// //       const response = await axiosInstance.get('/');
// //       setQuotations(response.data.data || []);
// //       setShowForm(false);
// //       setEditingQuotation(null);
// //     } catch (error: any) {
// //       console.error('Error saving quotation:', error);
// //       setFormError(error.response?.data?.message || 'Failed to save quotation.');
// //     } finally {
// //       setIsSubmitting(false);
// //     }
// //   };

// //   const columns: ColumnDef<Quotation>[] = [
// //     {
// //       accessorKey: 'quotationNumber',
// //       header: 'Quotation Number',
// //     },
// //     {
// //       accessorKey: 'customerId',
// //       header: 'Customer',
// //       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
// //     },
// //     {
// //       accessorKey: 'totalAmount',
// //       header: 'Total Amount',
// //       cell: ({ row }) => row.original.totalAmount.toFixed(2),
// //     },
// //     {
// //       accessorKey: 'gstApplied',
// //       header: 'GST Applied',
// //       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
// //     },
// //     {
// //       accessorKey: 'status',
// //       header: 'Status',
// //     },
// //     {
// //       id: 'actions',
// //       header: 'Actions',
// //       cell: ({ row }) => (
// //         <div className="flex gap-2">
// //           <Button
// //             variant="ghost"
// //             size="sm"
// //             onClick={() => setEditingQuotation(row.original)}
// //             title="Edit Quotation"
// //           >
// //             <FilePenLine className="h-4 w-4" />
// //           </Button>
// //           {row.original.status === 'sent' && (
// //             <Button
// //               variant="outline"
// //               size="sm"
// //               onClick={() => handleCreateSalesOrder(row.original)}
// //               title="Create Sales Order"
// //             >
// //               Create Sales Order
// //             </Button>
// //           )}
// //         </div>
// //       ),
// //     },
// //   ];

// //   const table = useReactTable({
// //     data: quotations,
// //     columns,
// //     getCoreRowModel: getCoreRowModel(),
// //   });

// //   const inputStyle = 'border rounded-md p-2';
// //   const labelStyle = 'text-sm font-medium';

// //   return (
// //     <ErrorBoundary>
// //       <div className="p-4">
// //         <div className="flex justify-between items-center mb-4">
// //           <h1 className="text-2xl font-bold">Quotations</h1>
// //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// //             <Plus className="h-4 w-4" /> Add Quotation
// //           </Button>
// //         </div>

// //         {isLoading ? (
// //           <div className="flex justify-center">
// //             <Loader2 className="h-8 w-8 animate-spin" />
// //           </div>
// //         ) : (
// //           <Table>
// //             <TableHeader>
// //               {table.getHeaderGroups().map((headerGroup) => (
// //                 <TableRow key={headerGroup.id}>
// //                   {headerGroup.headers.map((header) => (
// //                     <TableHead key={header.id}>
// //                       {flexRender(header.column.columnDef.header, header.getContext())}
// //                     </TableHead>
// //                   ))}
// //                 </TableRow>
// //               ))}
// //             </TableHeader>
// //             <TableBody>
// //               {table.getRowModel().rows.map((row) => (
// //                 <TableRow key={row.id}>
// //                   {row.getVisibleCells().map((cell) => (
// //                     <TableCell key={cell.id}>
// //                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
// //                     </TableCell>
// //                   ))}
// //                 </TableRow>
// //               ))}
// //             </TableBody>
// //           </Table>
// //         )}

// //         <Dialog open={showForm} onOpenChange={setShowForm}>
// //           <DialogContent className="max-w-4xl">
// //             <DialogHeader>
// //               <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
// //             </DialogHeader>
// //             <form onSubmit={handleSubmit} className="space-y-4">
// //               {formError && <div className="text-red-500">{formError}</div>}
// //               <div>
// //                 <label className={labelStyle}>Customer</label>
// //                 <Select
// //                   value={formData.customerId}
// //                   onValueChange={(value) => setFormData({ ...formData, customerId: value })}
// //                 >
// //                   <SelectTrigger className={inputStyle}>
// //                     <SelectValue placeholder="Select customer" />
// //                   </SelectTrigger>
// //                   <SelectContent>
// //                     {customers.map((customer) => (
// //                       <SelectItem key={customer._id} value={customer._id}>
// //                         {customer.fixedFields.name}
// //                       </SelectItem>
// //                     ))}
// //                   </SelectContent>
// //                 </Select>
// //               </div>
// //               <div>
// //                 <label className={labelStyle}>Quotation Number</label>
// //                 <Input
// //                   value={formData.quotationNumber}
// //                   onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
// //                   className={inputStyle}
// //                   required
// //                 />
// //               </div>
// //               <div>
// //                 <label className={labelStyle}>Apply GST (18%)</label>
// //                 <Checkbox
// //                   checked={formData.gstApplied}
// //                   onCheckedChange={handleGstToggle}
// //                   className="ml-2"
// //                 />
// //               </div>
// //               <div>
// //                 <label className={labelStyle}>Items</label>
// //                 {formData.items.map((item, index) => (
// //                   <div key={index} className="flex gap-2 mb-2">
// //                     <Select
// //                       value={item.inventoryId || 'manual'}
// //                       onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
// //                     >
// //                       <SelectTrigger className={inputStyle}>
// //                         <SelectValue placeholder="Select inventory item" />
// //                       </SelectTrigger>
// //                       <SelectContent>
// //                         <SelectItem value="manual">Manual Entry</SelectItem>
// //                         {inventory.map((inv) => (
// //                           <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
// //                             {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
// //                           </SelectItem>
// //                         ))}
// //                       </SelectContent>
// //                     </Select>
// //                     <Input
// //                       placeholder="Description"
// //                       value={item.description}
// //                       onChange={(e) => handleItemChange(index, 'description', e.target.value)}
// //                       className={inputStyle}
// //                       required
// //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// //                     />
// //                     <Input
// //                       type="number"
// //                       placeholder="Quantity"
// //                       value={item.quantity}
// //                       onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
// //                       className={inputStyle}
// //                       required
// //                       min={1}
// //                     />
// //                     <Input
// //                       type="number"
// //                       placeholder="Unit Price"
// //                       value={item.unitPrice}
// //                       onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
// //                       className={inputStyle}
// //                       required
// //                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
// //                       min={0}
// //                     />
// //                     <Button
// //                       variant="outline"
// //                       size="sm"
// //                       onClick={() => handleRemoveItem(index)}
// //                     >
// //                       <Trash2 className="h-4 w-4" />
// //                     </Button>
// //                   </div>
// //                 ))}
// //                 <Button variant="outline" onClick={handleAddItem}>
// //                   Add Item
// //                 </Button>
// //               </div>
// //               <div>
// //                 <label className={labelStyle}>Total Amount</label>
// //                 <Input
// //                   type="number"
// //                   value={formData.totalAmount.toFixed(2)}
// //                   readOnly
// //                   className={inputStyle}
// //                 />
// //               </div>
// //               <div>
// //                 <label className={labelStyle}>Status</label>
// //                 <Select
// //                   value={formData.status}
// //                   onValueChange={(value) => setFormData({ ...formData, status: value as any })}
// //                 >
// //                   <SelectTrigger className={inputStyle}>
// //                     <SelectValue placeholder="Select status" />
// //                   </SelectTrigger>
// //                   <SelectContent>
// //                     <SelectItem value="draft">Draft</SelectItem>
// //                     <SelectItem value="sent">Sent</SelectItem>
// //                     <SelectItem value="accepted">Accepted</SelectItem>
// //                     <SelectItem value="rejected">Rejected</SelectItem>
// //                   </SelectContent>
// //                 </Select>
// //               </div>
// //               <DialogFooter>
// //                 <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
// //                   Cancel
// //                 </Button>
// //                 <Button type="submit" disabled={isSubmitting}>
// //                   {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
// //                   Save
// //                 </Button>
// //               </DialogFooter>
// //             </form>
// //           </DialogContent>
// //         </Dialog>
// //       </div>
// //     </ErrorBoundary>
// //   );
// // }


// import React, { useEffect, useState, useContext } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { AuthContext } from '../contexts/AuthContext';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import {
//   flexRender,
//   getCoreRowModel,
//   useReactTable,
// } from '@tanstack/react-table';
// import type { ColumnDef } from '@tanstack/react-table';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { Checkbox } from '@/components/ui/checkbox';
// import { FilePenLine, Plus, Loader2, Trash2, Send, Check, X } from 'lucide-react';
// import axios from 'axios';
// import { z } from 'zod';

// // Error Boundary Component
// interface ErrorBoundaryProps {
//   children: React.ReactNode;
// }

// interface ErrorBoundaryState {
//   hasError: boolean;
// }

// class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: any): ErrorBoundaryState {
//     console.error('ErrorBoundary caught:', error);
//     return { hasError: true };
//   }

//   render() {
//     if (this.state.hasError) {
//       return <h1>Something went wrong. Please try again later.</h1>;
//     }
//     return this.props.children;
//   }
// }

// interface Customer {
//   _id: string;
//   fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
//   customFields?: Record<string, any>;
// }

// interface Inventory {
//   _id: string;
//   fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
//   customFields: Record<string, any>;
// }

// interface Quotation {
//   _id: string;
//   tenantId: string;
//   customerId: string | { _id: string; fixedFields: { name: string } };
//   leadId?: string;
//   quotationNumber: string;
//   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
//   totalAmount: number;
//   gstApplied: boolean;
//   status: 'draft' | 'sent' | 'accepted' | 'rejected';
//   createdAt: string;
//   uniqueId?: string; // Added for client URL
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
//   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// });

// const API_BASE_URL = 'http://localhost:5000/api/quotations';
// const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
// const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
// const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

// export default function QuotationsPage() {
//   const { token } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [quotations, setQuotations] = useState<Quotation[]>([]);
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [inventory, setInventory] = useState<Inventory[]>([]);
//   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
//   const [showForm, setShowForm] = useState(false);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [formError, setFormError] = useState<string | null>(null);

//   // Form state
//   const [formData, setFormData] = useState({
//     customerId: '',
//     leadId: undefined as string | undefined,
//     quotationNumber: '',
//     items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
//     totalAmount: 0,
//     gstApplied: false,
//     status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
//   });

//   const axiosInstance = axios.create({
//     baseURL: API_BASE_URL,
//     headers: { Authorization: `Bearer ${token}` },
//   });

//   // Pre-fill form from lead
//   useEffect(() => {
//     if (location.state?.lead && location.state?.customerId) {
//       const { lead, customerId } = location.state;
//       setFormData({
//         customerId,
//         leadId: lead._id,
//         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
//         totalAmount: 0,
//         gstApplied: false,
//         status: 'draft',
//       });
//       setShowForm(true);
//     }
//   }, [location.state]);

//   // Fetch data
//   useEffect(() => {
//     const fetchData = async () => {
//       if (!token) {
//         setError('No authentication token available');
//         return;
//       }
//       setIsLoading(true);
//       try {
//         const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
//           axiosInstance.get('/'),
//           axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
//         ]);
//         setQuotations(quotationsResponse.data.data || []);
//         setCustomers(customersResponse.data.data || []);
//         setInventory(inventoryResponse.data.data || []);
//         setError(null);
//       } catch (error: any) {
//         console.error('Error fetching data:', error);
//         setError(error.response?.data?.message || 'Failed to load data');
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     fetchData();
//   }, [token]);

//   // Set form data when editing
//   useEffect(() => {
//     if (editingQuotation) {
//       setFormData({
//         customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
//         leadId: editingQuotation.leadId,
//         quotationNumber: editingQuotation.quotationNumber,
//         items: editingQuotation.items.map(item => ({
//           ...item,
//           inventoryId: item.inventoryId || undefined,
//         })),
//         totalAmount: editingQuotation.totalAmount,
//         gstApplied: editingQuotation.gstApplied,
//         status: editingQuotation.status,
//       });
//       setShowForm(true);
//     } else if (showForm) {
//       setFormData({
//         customerId: '',
//         leadId: undefined,
//         quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
//         totalAmount: 0,
//         gstApplied: false,
//         status: 'draft',
//       });
//     }
//   }, [editingQuotation, showForm]);

//   const handleAddItem = () => {
//     setFormData({
//       ...formData,
//       items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
//     });
//   };

//   const handleItemChange = (index: number, field: string, value: any) => {
//     const newItems = [...formData.items];
//     newItems[index] = { ...newItems[index], [field]: value };

//     if (field === 'inventoryId') {
//       if (value === 'manual') {
//         newItems[index].inventoryId = undefined;
//         newItems[index].description = '';
//         newItems[index].unitPrice = 0;
//         newItems[index].total = 0;
//       } else {
//         const selectedInventory = inventory.find((inv) => inv._id === value);
//         if (selectedInventory) {
//           newItems[index].inventoryId = value;
//           newItems[index].description = selectedInventory.fixedFields.productName;
//           newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
//           newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
//           if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
//             setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
//             return;
//           }
//         }
//       }
//     } else if (field === 'quantity' || field === 'unitPrice') {
//       newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
//       if (newItems[index].inventoryId) {
//         const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
//         if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
//           setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
//           return;
//         }
//       }
//     }

//     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
//     setFormData({ ...formData, items: newItems, totalAmount });
//     setFormError(null);
//   };

//   const handleRemoveItem = (index: number) => {
//     const newItems = formData.items.filter((_, i) => i !== index);
//     const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
//     setFormData({ ...formData, items: newItems, totalAmount });
//     setFormError(null);
//   };

//   const handleGstToggle = (checked: boolean) => {
//     const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = checked ? subtotal * 1.18 : subtotal;
//     setFormData({ ...formData, gstApplied: checked, totalAmount });
//   };

//   const handleCreateSalesOrder = async (quotation: Quotation) => {
//     try {
//       const salesOrderData = {
//         customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
//         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         quotationId: quotation._id,
//         items: quotation.items.map((item) => ({
//           partName: item.description,
//           description: item.description,
//           quantity: item.quantity,
//           rate: item.unitPrice,
//           warranty: '1 Year',
//           gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
//           total: item.total,
//         })),
//         totalAmount: quotation.totalAmount,
//         status: 'pending',
//       };

//       for (const item of quotation.items) {
//         if (item.inventoryId) {
//           const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
//           if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
//             await axios.put(
//               `${INVENTORY_API_URL}/${inventoryItem._id}`,
//               {
//                 fixedFields: {
//                   ...inventoryItem.fixedFields,
//                   quantity: inventoryItem.fixedFields.quantity - item.quantity,
//                 },
//                 customFields: inventoryItem.customFields,
//               },
//               { headers: { Authorization: `Bearer ${token}` } }
//             );
//           } else {
//             throw new Error(`Insufficient inventory for ${item.description}`);
//           }
//         }
//       }

//       await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       const response = await axiosInstance.get('/');
//       setQuotations(response.data.data || []);

//       navigate('/sales');
//     } catch (error: any) {
//       console.error('Error creating sales order:', error);
//       setFormError(error.message || 'Failed to create sales order.');
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setFormError(null);
//     setIsSubmitting(true);

//     try {
//       const payload = {
//         ...formData,
//         leadId: formData.leadId || undefined,
//       };
//       quotationSchema.parse(payload);
//       if (editingQuotation) {
//         await axiosInstance.put(`/${editingQuotation._id}`, payload);
//         if (formData.status === 'accepted') {
//           await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
//         }
//       } else {
//         const response = await axiosInstance.post('/', payload);
//         const newQuotation = response.data.data;
//         setPreviewQuotation(newQuotation);
//         setShowPreview(true);
//       }
//       const response = await axiosInstance.get('/');
//       setQuotations(response.data.data || []);
//       setShowForm(false);
//       setEditingQuotation(null);
//     } catch (error: any) {
//       console.error('Error saving quotation:', error);
//       setFormError(error.response?.data?.message || 'Failed to save quotation.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const sendQuotation = async (quotation: Quotation) => {
//     try {
//       const uniqueId = quotation._id; // Using _id as unique identifier
//       const url = `${window.location.origin}/quotation/${uniqueId}`; // Simulated URL
//       await axios.put(`${API_BASE_URL}/${quotation._id}`, {
//         ...quotation,
//         status: 'sent',
//         uniqueId,
//       }, { headers: { Authorization: `Bearer ${token}` } });
//       const response = await axiosInstance.get('/');
//       setQuotations(response.data.data || []);
//       setPreviewQuotation({ ...quotation, status: 'sent', uniqueId });
//       alert(`Quotation sent! Share this URL with the client: ${url}`);
//     } catch (error: any) {
//       console.error('Error sending quotation:', error);
//       setFormError(error.response?.data?.message || 'Failed to send quotation.');
//     }
//   };

//   const handleClientAction = async (quotation: Quotation, action: 'accept' | 'reject', notes: string) => {
//     try {
//       await axios.put(`${API_BASE_URL}/${quotation._id}`, {
//         ...quotation,
//         status: action,
//         notes,
//       }, { headers: { Authorization: `Bearer ${token}` } });
//       const response = await axiosInstance.get('/');
//       setQuotations(response.data.data || []);
//       setPreviewQuotation(null);
//       setShowPreview(false);
//       if (action === 'accepted') {
//         await handleCreateSalesOrder(quotation);
//       }
//     } catch (error: any) {
//       console.error('Error processing client action:', error);
//       setFormError(error.response?.data?.message || 'Failed to process action.');
//     }
//   };

//   const columns: ColumnDef<Quotation>[] = [
//     {
//       accessorKey: '_id',
//       header: 'Unique ID',
//     },
//     {
//       accessorKey: 'quotationNumber',
//       header: 'Quotation Number',
//     },
//     {
//       accessorKey: 'customerId',
//       header: 'Customer',
//       cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
//     },
//     {
//       accessorKey: 'totalAmount',
//       header: 'Total Amount',
//       cell: ({ row }) => row.original.totalAmount.toFixed(2),
//     },
//     {
//       accessorKey: 'gstApplied',
//       header: 'GST Applied',
//       cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
//     },
//     {
//       accessorKey: 'status',
//       header: 'Status',
//     },
//     {
//       id: 'actions',
//       header: 'Actions',
//       cell: ({ row }) => (
//         <div className="flex gap-2">
//           <Button
//             variant="ghost"
//             size="sm"
//             onClick={() => setEditingQuotation(row.original)}
//             title="Edit Quotation"
//           >
//             <FilePenLine className="h-4 w-4" />
//           </Button>
//           {row.original.status === 'sent' && (
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => handleCreateSalesOrder(row.original)}
//               title="Create Sales Order"
//             >
//               Create Sales Order
//             </Button>
//           )}
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: quotations,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   const inputStyle = 'border rounded-md p-2';
//   const labelStyle = 'text-sm font-medium';

//   return (
//     <ErrorBoundary>
//       <div className="p-4">
//         <div className="flex justify-between items-center mb-4">
//           <h1 className="text-2xl font-bold">Quotations</h1>
//           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
//             <Plus className="h-4 w-4" /> Add Quotation
//           </Button>
//         </div>

//         {isLoading ? (
//           <div className="flex justify-center">
//             <Loader2 className="h-8 w-8 animate-spin" />
//           </div>
//         ) : (
//           <Table>
//             <TableHeader>
//               {table.getHeaderGroups().map((headerGroup) => (
//                 <TableRow key={headerGroup.id}>
//                   {headerGroup.headers.map((header) => (
//                     <TableHead key={header.id}>
//                       {flexRender(header.column.columnDef.header, header.getContext())}
//                     </TableHead>
//                   ))}
//                 </TableRow>
//               ))}
//             </TableHeader>
//             <TableBody>
//               {table.getRowModel().rows.map((row) => (
//                 <TableRow key={row.id}>
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))}
//             </TableBody>
//           </Table>
//         )}

//         <Dialog open={showForm} onOpenChange={setShowForm}>
//           <DialogContent className="max-w-4xl">
//             <DialogHeader>
//               <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
//             </DialogHeader>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               {formError && <div className="text-red-500">{formError}</div>}
//               <div>
//                 <label className={labelStyle}>Customer</label>
//                 <Select
//                   value={formData.customerId}
//                   onValueChange={(value) => setFormData({ ...formData, customerId: value })}
//                 >
//                   <SelectTrigger className={inputStyle}>
//                     <SelectValue placeholder="Select customer" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {customers.map((customer) => (
//                       <SelectItem key={customer._id} value={customer._id}>
//                         {customer.fixedFields.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//               <div>
//                 <label className={labelStyle}>Quotation Number</label>
//                 <Input
//                   value={formData.quotationNumber}
//                   onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
//                   className={inputStyle}
//                   required
//                 />
//               </div>
//               <div>
//                 <label className={labelStyle}>Apply GST (18%)</label>
//                 <Checkbox
//                   checked={formData.gstApplied}
//                   onCheckedChange={handleGstToggle}
//                   className="ml-2"
//                 />
//               </div>
//               <div>
//                 <label className={labelStyle}>Items</label>
//                 {formData.items.map((item, index) => (
//                   <div key={index} className="flex gap-2 mb-2">
//                     <Select
//                       value={item.inventoryId || 'manual'}
//                       onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
//                     >
//                       <SelectTrigger className={inputStyle}>
//                         <SelectValue placeholder="Select inventory item" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         <SelectItem value="manual">Manual Entry</SelectItem>
//                         {inventory.map((inv) => (
//                           <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
//                             {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                     <Input
//                       placeholder="Description"
//                       value={item.description}
//                       onChange={(e) => handleItemChange(index, 'description', e.target.value)}
//                       className={inputStyle}
//                       required
//                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
//                     />
//                     <Input
//                       type="number"
//                       placeholder="Quantity"
//                       value={item.quantity}
//                       onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
//                       className={inputStyle}
//                       required
//                       min={1}
//                     />
//                     <Input
//                       type="number"
//                       placeholder="Unit Price"
//                       value={item.unitPrice}
//                       onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
//                       className={inputStyle}
//                       required
//                       disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
//                       min={0}
//                     />
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={() => handleRemoveItem(index)}
//                     >
//                       <Trash2 className="h-4 w-4" />
//                     </Button>
//                   </div>
//                 ))}
//                 <Button variant="outline" onClick={handleAddItem}>
//                   Add Item
//                 </Button>
//               </div>
//               <div>
//                 <label className={labelStyle}>Total Amount</label>
//                 <Input
//                   type="number"
//                   value={formData.totalAmount.toFixed(2)}
//                   readOnly
//                   className={inputStyle}
//                 />
//               </div>
//               <div>
//                 <label className={labelStyle}>Status</label>
//                 <Select
//                   value={formData.status}
//                   onValueChange={(value) => setFormData({ ...formData, status: value as any })}
//                 >
//                   <SelectTrigger className={inputStyle}>
//                     <SelectValue placeholder="Select status" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="draft">Draft</SelectItem>
//                     <SelectItem value="sent">Sent</SelectItem>
//                     <SelectItem value="accepted">Accepted</SelectItem>
//                     <SelectItem value="rejected">Rejected</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <DialogFooter>
//                 <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
//                   Cancel
//                 </Button>
//                 <Button type="submit" disabled={isSubmitting}>
//                   {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
//                   Save
//                 </Button>
//               </DialogFooter>
//             </form>
//           </DialogContent>
//         </Dialog>

//         <Dialog open={showPreview} onOpenChange={setShowPreview}>
//           <DialogContent className="max-w-4xl">
//             <DialogHeader>
//               <DialogTitle>Quotation Preview</DialogTitle>
//             </DialogHeader>
//             {previewQuotation && (
//               <div className="space-y-4">
//                 <div>
//                   <label className={labelStyle}>Unique ID:</label>
//                   <Input value={previewQuotation._id} readOnly className={inputStyle} />
//                 </div>
//                 <div>
//                   <label className={labelStyle}>Quotation Number:</label>
//                   <Input value={previewQuotation.quotationNumber} readOnly className={inputStyle} />
//                 </div>
//                 <div>
//                   <label className={labelStyle}>Customer:</label>
//                   <Input
//                     value={typeof previewQuotation.customerId === 'string' ? previewQuotation.customerId : previewQuotation.customerId.fixedFields.name}
//                     readOnly
//                     className={inputStyle}
//                   />
//                 </div>
//                 <div>
//                   <label className={labelStyle}>Items:</label>
//                   <Table>
//                     <TableHeader>
//                       <TableRow>
//                         <TableHead>Description</TableHead>
//                         <TableHead>Quantity</TableHead>
//                         <TableHead>Unit Price (₹)</TableHead>
//                         <TableHead>Total (₹)</TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                       {previewQuotation.items.map((item, index) => (
//                         <TableRow key={index}>
//                           <TableCell>{item.description}</TableCell>
//                           <TableCell>{item.quantity}</TableCell>
//                           <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
//                           <TableCell>{item.total.toFixed(2)}</TableCell>
//                         </TableRow>
//                       ))}
//                     </TableBody>
//                   </Table>
//                 </div>
//                 <div>
//                   <label className={labelStyle}>Total Amount:</label>
//                   <Input value={previewQuotation.totalAmount.toFixed(2)} readOnly className={inputStyle} />
//                 </div>
//                 <div>
//                   <label className={labelStyle}>GST Applied:</label>
//                   <Input value={previewQuotation.gstApplied ? 'Yes' : 'No'} readOnly className={inputStyle} />
//                 </div>
//                 <div>
//                   <label className={labelStyle}>Status:</label>
//                   <Input value={previewQuotation.status} readOnly className={inputStyle} />
//                 </div>
//                 {previewQuotation.status === 'draft' && (
//                   <Button
//                     variant="default"
//                     onClick={() => sendQuotation(previewQuotation)}
//                     className="flex items-center gap-2"
//                   >
//                     <Send className="h-4 w-4" /> Send Quotation
//                   </Button>
//                 )}
//                 {previewQuotation.status === 'sent' && (
//                   <div className="space-y-2">
//                     <Button
//                       variant="default"
//                       onClick={() => handleClientAction(previewQuotation, 'accept', '')}
//                       className="flex items-center gap-2"
//                     >
//                       <Check className="h-4 w-4" /> Accept
//                     </Button>
//                     <div className="flex items-center gap-2">
//                       <Button
//                         variant="destructive"
//                         onClick={() => handleClientAction(previewQuotation, 'reject', '')}
//                         className="flex items-center gap-2"
//                       >
//                         <X className="h-4 w-4" /> Reject
//                       </Button>
//                       <Input
//                         placeholder="Add notes (optional)"
//                         className={inputStyle}
//                         onChange={(e) => setPreviewQuotation({ ...previewQuotation, notes: e.target.value })}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//             <DialogFooter>
//               <Button type="button" variant="outline" onClick={() => setShowPreview(false)}>
//                 Close
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>
//       </div>
//     </ErrorBoundary>
//   );
// }


import React, { useEffect, useState, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { FilePenLine, Plus, Loader2, Trash2, Send, Check, X } from 'lucide-react';
import axios from 'axios';
import { z } from 'zod';

// Error Boundary Component
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    console.error('ErrorBoundary caught:', error);
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong. Please try again later.</h1>;
    }
    return this.props.children;
  }
}

interface Customer {
  _id: string;
  fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
  customFields?: Record<string, any>;
}

interface Inventory {
  _id: string;
  fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
  customFields: Record<string, any>;
}

interface Quotation {
  _id: string;
  tenantId: string;
  customerId: string | { _id: string; fixedFields: { name: string } };
  leadId?: string;
  quotationNumber: string;
  items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
  totalAmount: number;
  gstApplied: boolean;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  uniqueId?: string; // Added for client URL
  notes?: string;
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
  status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
});

const API_BASE_URL = 'http://localhost:5000/api/quotations';
const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';
const SALES_ORDERS_API_URL = 'http://localhost:5000/api/sales-orders';
const INVENTORY_API_URL = 'http://localhost:5000/api/inventory';

export default function QuotationsPage() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    customerId: '',
    leadId: undefined as string | undefined,
    quotationNumber: '',
    items: [{ inventoryId: undefined as string | undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
    totalAmount: 0,
    gstApplied: false,
    status: 'draft' as 'draft' | 'sent' | 'accepted' | 'rejected',
  });

  const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });

  // Pre-fill form from lead
  useEffect(() => {
    if (location.state?.lead && location.state?.customerId) {
      const { lead, customerId } = location.state;
      setFormData({
        customerId,
        leadId: lead._id,
        quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
        totalAmount: 0,
        gstApplied: false,
        status: 'draft',
      });
      setShowForm(true);
    }
  }, [location.state]);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError('No authentication token available');
        return;
      }
      setIsLoading(true);
      try {
        const [quotationsResponse, customersResponse, inventoryResponse] = await Promise.all([
          axiosInstance.get('/'),
          axios.get(CUSTOMERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(INVENTORY_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setQuotations(quotationsResponse.data.data || []);
        setCustomers(customersResponse.data.data || []);
        setInventory(inventoryResponse.data.data || []);
        setError(null);
      } catch (error: any) {
        console.error('Error fetching data:', error);
        setError(error.response?.data?.message || 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [token]);

  // Set form data when editing
  useEffect(() => {
    if (editingQuotation) {
      setFormData({
        customerId: typeof editingQuotation.customerId === 'string' ? editingQuotation.customerId : editingQuotation.customerId._id,
        leadId: editingQuotation.leadId,
        quotationNumber: editingQuotation.quotationNumber,
        items: editingQuotation.items.map(item => ({
          ...item,
          inventoryId: item.inventoryId || undefined,
        })),
        totalAmount: editingQuotation.totalAmount,
        gstApplied: editingQuotation.gstApplied,
        status: editingQuotation.status,
      });
      setShowForm(true);
    } else if (showForm) {
      setFormData({
        customerId: '',
        leadId: undefined,
        quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        items: [{ inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
        totalAmount: 0,
        gstApplied: false,
        status: 'draft',
      });
    }
  }, [editingQuotation, showForm]);

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { inventoryId: undefined, description: '', quantity: 1, unitPrice: 0, total: 0 }],
    });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };

    if (field === 'inventoryId') {
      if (value === 'manual') {
        newItems[index].inventoryId = undefined;
        newItems[index].description = '';
        newItems[index].unitPrice = 0;
        newItems[index].total = 0;
      } else {
        const selectedInventory = inventory.find((inv) => inv._id === value);
        if (selectedInventory) {
          newItems[index].inventoryId = value;
          newItems[index].description = selectedInventory.fixedFields.productName;
          newItems[index].unitPrice = selectedInventory.fixedFields.unitPrice;
          newItems[index].total = newItems[index].quantity * selectedInventory.fixedFields.unitPrice;
          if (selectedInventory.fixedFields.quantity < newItems[index].quantity) {
            setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
            return;
          }
        }
      }
    } else if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
      if (newItems[index].inventoryId) {
        const selectedInventory = inventory.find((inv) => inv._id === newItems[index].inventoryId);
        if (selectedInventory && selectedInventory.fixedFields.quantity < newItems[index].quantity) {
          setFormError(`Insufficient stock for ${selectedInventory.fixedFields.productName} (Available: ${selectedInventory.fixedFields.quantity})`);
          return;
        }
      }
    }

    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
    setFormData({ ...formData, items: newItems, totalAmount });
    setFormError(null);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = formData.gstApplied ? subtotal * 1.18 : subtotal;
    setFormData({ ...formData, items: newItems, totalAmount });
    setFormError(null);
  };

  const handleGstToggle = (checked: boolean) => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = checked ? subtotal * 1.18 : subtotal;
    setFormData({ ...formData, gstApplied: checked, totalAmount });
  };

  const handleCreateSalesOrder = async (quotation: Quotation) => {
    try {
      const salesOrderData = {
        customerId: typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId._id,
        orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        quotationId: quotation._id,
        items: quotation.items.map((item) => ({
          partName: item.description,
          description: item.description,
          quantity: item.quantity,
          rate: item.unitPrice,
          warranty: '1 Year',
          gstAmount: quotation.gstApplied ? item.total * 0.18 : 0,
          total: item.total,
        })),
        totalAmount: quotation.totalAmount,
        status: 'pending',
      };

      // Update inventory
      for (const item of quotation.items) {
        if (item.inventoryId) {
          const inventoryItem = inventory.find((inv) => inv._id === item.inventoryId);
          if (inventoryItem && inventoryItem.fixedFields.quantity >= item.quantity) {
            await axios.put(
              `${INVENTORY_API_URL}/${inventoryItem._id}`,
              {
                fixedFields: {
                  ...inventoryItem.fixedFields,
                  quantity: inventoryItem.fixedFields.quantity - item.quantity,
                },
                customFields: inventoryItem.customFields,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );
          } else {
            throw new Error(`Insufficient inventory for ${item.description}`);
          }
        }
      }

      // Create sales order
      await axios.post(SALES_ORDERS_API_URL, salesOrderData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Update quotation status to accepted
      await axios.put(`${API_BASE_URL}/${quotation._id}/status`, { status: 'accepted' }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Refresh quotations
      const response = await axiosInstance.get('/');
      setQuotations(response.data.data || []);

      navigate('/sales');
    } catch (error: any) {
      console.error('Error creating sales order:', error);
      setFormError(error.message || 'Failed to create sales order.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        leadId: formData.leadId || undefined,
      };
      quotationSchema.parse(payload);
      if (editingQuotation) {
        await axiosInstance.put(`/${editingQuotation._id}`, payload);
        if (formData.status === 'accepted') {
          await handleCreateSalesOrder({ ...editingQuotation, ...payload, customerId: payload.customerId });
        }
      } else {
        const response = await axiosInstance.post('/', payload);
        const newQuotation = response.data.data;
        setPreviewQuotation(newQuotation);
        setShowPreview(true);
      }
      const response = await axiosInstance.get('/');
      setQuotations(response.data.data || []);
      setShowForm(false);
      setEditingQuotation(null);
    } catch (error: any) {
      console.error('Error saving quotation:', error);
      setFormError(error.response?.data?.message || 'Failed to save quotation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendQuotation = async (quotation: Quotation) => {
    try {
      const uniqueId = quotation._id; // Using _id as unique identifier
      const url = `${window.location.origin}/quotation/${uniqueId}`; // Simulated URL
      await axios.put(`${API_BASE_URL}/${quotation._id}`, {
        ...quotation,
        status: 'sent',
        uniqueId,
      }, { headers: { Authorization: `Bearer ${token}` } });
      const response = await axiosInstance.get('/');
      setQuotations(response.data.data || []);
      setPreviewQuotation({ ...quotation, status: 'sent', uniqueId });
      alert(`Quotation sent! Share this URL with the client: ${url}`);
    } catch (error: any) {
      console.error('Error sending quotation:', error);
      setFormError(error.response?.data?.message || 'Failed to send quotation.');
    }
  };

  const handleClientAction = async (quotation: Quotation, action: 'accept' | 'reject', notes: string) => {
    try {
      await axios.put(`${API_BASE_URL}/${quotation._id}`, {
        ...quotation,
        status: action,
        notes,
      }, { headers: { Authorization: `Bearer ${token}` } });
      const response = await axiosInstance.get('/');
      setQuotations(response.data.data || []);
      setPreviewQuotation(null);
      setShowPreview(false);
      if (action === 'accept') {
        await handleCreateSalesOrder(quotation);
      }
    } catch (error: any) {
      console.error('Error processing client action:', error);
      setFormError(error.response?.data?.message || 'Failed to process action.');
    }
  };

  const columns: ColumnDef<Quotation>[] = [
    {
      accessorKey: '_id',
      header: 'Unique ID',
    },
    {
      accessorKey: 'quotationNumber',
      header: 'Quotation Number',
    },
    {
      accessorKey: 'customerId',
      header: 'Customer',
      cell: ({ row }) => typeof row.original.customerId === 'string' ? row.original.customerId : row.original.customerId.fixedFields.name,
    },
    {
      accessorKey: 'totalAmount',
      header: 'Total Amount',
      cell: ({ row }) => row.original.totalAmount.toFixed(2),
    },
    {
      accessorKey: 'gstApplied',
      header: 'GST Applied',
      cell: ({ row }) => (row.original.gstApplied ? 'Yes' : 'No'),
    },
    {
      accessorKey: 'status',
      header: 'Status',
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditingQuotation(row.original)}
            title="Edit Quotation"
          >
            <FilePenLine className="h-4 w-4" />
          </Button>
          {row.original.status === 'sent' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCreateSalesOrder(row.original)}
              title="Create Sales Order"
            >
              Create Sales Order
            </Button>
          )}
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: quotations,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const inputStyle = 'border rounded-md p-2';
  const labelStyle = 'text-sm font-medium';

  return (
    <ErrorBoundary>
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Quotations</h1>
          <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Quotation
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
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
        )}

        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Add Quotation'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && <div className="text-red-500">{formError}</div>}
              <div>
                <label className={labelStyle}>Customer</label>
                <Select
                  value={formData.customerId}
                  onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                >
                  <SelectTrigger className={inputStyle}>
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
              </div>
              <div>
                <label className={labelStyle}>Quotation Number</label>
                <Input
                  value={formData.quotationNumber}
                  onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
                  className={inputStyle}
                  required
                />
              </div>
              <div>
                <label className={labelStyle}>Apply GST (18%)</label>
                <Checkbox
                  checked={formData.gstApplied}
                  onCheckedChange={handleGstToggle}
                  className="ml-2"
                />
              </div>
              <div>
                <label className={labelStyle}>Items</label>
                {formData.items.map((item, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Select
                      value={item.inventoryId || 'manual'}
                      onValueChange={(value) => handleItemChange(index, 'inventoryId', value)}
                    >
                      <SelectTrigger className={inputStyle}>
                        <SelectValue placeholder="Select inventory item" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Entry</SelectItem>
                        {inventory.map((inv) => (
                          <SelectItem key={inv._id} value={inv._id} disabled={inv.fixedFields.quantity === 0}>
                            {inv.fixedFields.productName} (Stock: {inv.fixedFields.quantity}, Price: ₹{inv.fixedFields.unitPrice})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                      className={inputStyle}
                      required
                      disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
                    />
                    <Input
                      type="number"
                      placeholder="Quantity"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                      className={inputStyle}
                      required
                      min={1}
                    />
                    <Input
                      type="number"
                      placeholder="Unit Price"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
                      className={inputStyle}
                      required
                      disabled={item.inventoryId !== undefined && item.inventoryId !== 'manual'}
                      min={0}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" onClick={handleAddItem}>
                  Add Item
                </Button>
              </div>
              <div>
                <label className={labelStyle}>Total Amount</label>
                <Input
                  type="number"
                  value={formData.totalAmount.toFixed(2)}
                  readOnly
                  className={inputStyle}
                />
              </div>
              <div>
                <label className={labelStyle}>Status</label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                >
                  <SelectTrigger className={inputStyle}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Quotation Preview</DialogTitle>
            </DialogHeader>
            {previewQuotation && (
              <div className="space-y-4">
                <div>
                  <label className={labelStyle}>Unique ID:</label>
                  <Input value={previewQuotation._id} readOnly className={inputStyle} />
                </div>
                <div>
                  <label className={labelStyle}>Quotation Number:</label>
                  <Input value={previewQuotation.quotationNumber} readOnly className={inputStyle} />
                </div>
                <div>
                  <label className={labelStyle}>Customer:</label>
                  <Input
                    value={typeof previewQuotation.customerId === 'string' ? previewQuotation.customerId : previewQuotation.customerId.fixedFields.name}
                    readOnly
                    className={inputStyle}
                  />
                </div>
                <div>
                  <label className={labelStyle}>Items:</label>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Unit Price (₹)</TableHead>
                        <TableHead>Total (₹)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewQuotation.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.description}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
                          <TableCell>{item.total.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div>
                  <label className={labelStyle}>Total Amount:</label>
                  <Input value={previewQuotation.totalAmount.toFixed(2)} readOnly className={inputStyle} />
                </div>
                <div>
                  <label className={labelStyle}>GST Applied:</label>
                  <Input value={previewQuotation.gstApplied ? 'Yes' : 'No'} readOnly className={inputStyle} />
                </div>
                <div>
                  <label className={labelStyle}>Status:</label>
                  <Input value={previewQuotation.status} readOnly className={inputStyle} />
                </div>
                {previewQuotation.status === 'draft' && (
                  <Button
                    variant="default"
                    onClick={() => sendQuotation(previewQuotation)}
                    className="flex items-center gap-2"
                  >
                    <Send className="h-4 w-4" /> Send Quotation
                  </Button>
                )}
                {previewQuotation.status === 'sent' && (
                  <div className="space-y-2">
                    <Button
                      variant="default"
                      onClick={() => handleClientAction(previewQuotation, 'accept', notes)}
                      className="flex items-center gap-2"
                    >
                      <Check className="h-4 w-4" /> Accept
                    </Button>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="destructive"
                        onClick={() => handleClientAction(previewQuotation, 'reject', notes)}
                        className="flex items-center gap-2"
                      >
                        <X className="h-4 w-4" /> Reject
                      </Button>
                      <Input
                        placeholder="Add notes (optional)"
                        className={inputStyle}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowPreview(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  );
}