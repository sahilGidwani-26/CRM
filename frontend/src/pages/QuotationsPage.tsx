// import { useEffect, useState, useContext } from 'react';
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
// import { FilePenLine, Plus, Trash2, Send, Copy } from 'lucide-react';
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
//         setError('Failed to load data. Please check the server connection.');
//       }
//     };
//     fetchData();
//   }, [token]);

//   // Open preview and fetch PDF
//   // const openPreview = async (quotation: Quotation) => {
//   //   setPreviewQuotation(quotation);
//   //   setShowPreview(true);
//   //   setLoadingPdf(true);
//   //   setError(null);
//   //   try {
//   //     const response = await axios.post(
//   //       `${API_BASE_URL}/${quotation._id}/generate-pdf`,
//   //       {},
//   //       { headers: { Authorization: `Bearer ${token}` } }
//   //     );
//   //     console.log('Generate PDF response:', response.data);
//   //     const pdfUrl = response.data.data.pdfUrl;
//   //     if (!pdfUrl) {
//   //       throw new Error('PDF URL not found in response');
//   //     }
//   //     // Test PDF accessibility
//   //     try {
//   //       await axios.get(pdfUrl, { responseType: 'blob' });
//   //       console.log('PDF URL accessible:', pdfUrl);
//   //     } catch (fetchError) {
//   //       console.error('PDF fetch error:', fetchError);
//   //       throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError}`);
//   //     }
//   //     setPdfUrl(pdfUrl);
//   //   } catch (err: any) {
//   //     console.error('Generate PDF error:', err);
//   //     setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}. Check server logs for details.`);
//   //   } finally {
//   //     setLoadingPdf(false);
//   //   }
//   // };

//   // Send quotation
//   // const sendQuotation = async (quotation: Quotation) => {
//   //   try {
//   //     const response = await axios.post(
//   //       `${API_BASE_URL}/${quotation._id}/send`,
//   //       {},
//   //       { headers: { Authorization: `Bearer ${token}` } }
//   //     );
//   //     console.log('Send quotation response:', response.data);
//   //     // const pdfUrl = response.data.pdfUrl;
//   //     const pdfUrl = response.data.data?.pdfUrl || response.data.pdfUrl; // Handle both response structures
//   //     console.log("___________________________________******************", pdfUrl)
//   //     if (!pdfUrl) {
//   //       throw new Error('PDF URL not found in send response');
//   //     }
//   //     alert('Quotation sent successfully! PDF URL copied.');
//   //     navigator.clipboard.writeText(pdfUrl);
//   //     setShowPreview(false);
//   //     setQuotations((prev) =>
//   //       prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
//   //     );
//   //   } catch (err: any) {
//   //     console.error('Send quotation error:', err);
//   //     setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
//   //   }
//   // };


//   // Inside QuotationsPage.tsx
//   // const sendQuotation = async (quotation: Quotation) => {
//   //   try {
//   //     const response = await axios.post(
//   //       `${API_BASE_URL}/${quotation._id}/send`,
//   //       {},
//   //       { headers: { Authorization: `Bearer ${token}` } }
//   //     );
//   //     console.log('Send quotation response:', response.data);
//   //     const pdfUrl = response.data.data?.pdfUrl || response.data.pdfUrl; // Handle both response structures
//   //     if (!pdfUrl) {
//   //       throw new Error('PDF URL not found in send response');
//   //     }
//   //     alert('Quotation sent successfully! PDF URL copied.');
//   //     navigator.clipboard.writeText(pdfUrl);
//   //     setShowPreview(false);
//   //     setQuotations((prev) =>
//   //       prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
//   //     );
//   //   } catch (err: any) {
//   //     console.error('Send quotation error:', err);
//   //     setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
//   //   }
//   // };

//   // const openPreview = async (quotation: Quotation) => {
//   //   setPreviewQuotation(quotation);
//   //   setShowPreview(true);
//   //   setLoadingPdf(true);
//   //   setError(null);
//   //   try {
//   //     const response = await axios.post(
//   //       `${API_BASE_URL}/${quotation._id}/generate-pdf`,
//   //       {},
//   //       { headers: { Authorization: `Bearer ${token}` } }
//   //     );
//   //     console.log('Generate PDF response:', JSON.stringify(response.data, null, 2));
//   //     const pdfUrl = response.data.data.pdfUrl;
//   //     if (!pdfUrl) {
//   //       throw new Error('PDF URL not found in response');
//   //     }
//   //     if (!pdfUrl.startsWith('http')) {
//   //       throw new Error(`Invalid PDF URL: ${pdfUrl}`);
//   //     }
//   //     try {
//   //       await axios.get(pdfUrl, { responseType: 'blob' });
//   //       console.log('PDF URL accessible:', pdfUrl);
//   //     } catch (fetchError: any) {
//   //       console.error('PDF fetch error:', fetchError);
//   //       throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError.message}`);
//   //     }
//   //     setPdfUrl(pdfUrl);
//   //   } catch (err: any) {
//   //     console.error('Generate PDF error:', err);
//   //     setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}. Check server logs.`);
//   //   } finally {
//   //     setLoadingPdf(false);
//   //   }
//   // };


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
//       console.log('Generate PDF response:', JSON.stringify(response.data, null, 2));
//       const pdfUrl = response.data.data.pdfUrl;
//       if (!pdfUrl) {
//         throw new Error('PDF URL not found in response');
//       }
//       if (!pdfUrl.startsWith('http')) {
//         throw new Error(`Invalid PDF URL: ${pdfUrl}`);
//       }
//       try {
//         await axios.get(pdfUrl, { responseType: 'blob' });
//         console.log('PDF URL accessible:', pdfUrl);
//       } catch (fetchError: any) {
//         console.error('PDF fetch error:', fetchError);
//         throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError.message}`);
//       }
//       setPdfUrl(pdfUrl);
//     } catch (err: any) {
//       console.error('Generate PDF error:', err);
//       setError(`Failed to load PDF preview: ${err.message || 'Unknown error'}. Check server logs.`);
//     } finally {
//       setLoadingPdf(false);
//     }
//   };

//   const sendQuotation = async (quotation: Quotation) => {
//     try {
//       const response = await axios.post(
//         `${API_BASE_URL}/${quotation._id}/send`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       console.log('Send quotation response:', JSON.stringify(response.data, null, 2));
//       const pdfUrl = response.data.data?.pdfUrl || response.data.pdfUrl;
//       if (!pdfUrl) {
//         throw new Error('PDF URL not found in send response');
//       }
//       if (!pdfUrl.startsWith('http')) {
//         throw new Error(`Invalid PDF URL: ${pdfUrl}`);
//       }
//       alert('Quotation sent successfully! PDF URL copied.');
//       navigator.clipboard.writeText(pdfUrl);
//       setShowPreview(false);
//       setQuotations((prev) =>
//         prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
//       );
//     } catch (err: any) {
//       console.error('Send quotation error:', err);
//       setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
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
//       setError('Failed to create quotation. Check server logs.');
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
//             <p>Failed to load PDF. Please check server logs.</p>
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


import { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { FilePenLine, Plus, Trash2, Send, Copy } from 'lucide-react';
import axios from 'axios';
import { z } from 'zod';
import { toast } from 'react-toastify';

interface Customer {
  _id: string;
  fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string };
  customFields?: Record<string, any>;
}

interface Lead {
  _id: string;
  fixedFields: { name: string; email?: string; phone?: string; status: string };
  customFields?: Record<string, any>;
}

interface Inventory {
  _id: string;
  fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
  customFields?: Record<string, any>;
}

// interface Quotation {
//   _id: string;
//   tenantId: string;
//   customerId: string | { _id: string; fixedFields: { name: string; email?: string } };
//   leadId?: string | { _id: string; fixedFields: { name: string; email?: string } };
//   quotationNumber: string;
//   items: { inventoryId?: string; description: string; quantity: number; unitPrice: number; total: number }[];
//   totalAmount: number;
//   gstApplied: boolean;
//   category: 'jobs' | 'leads';
//   status: 'draft' | 'sent' | 'accepted' | 'rejected';
//   createdAt: string;
//   notes?: string;
//   pdfUrl?: string;
// }

// const quotationSchema = z.object({
//   customerId: z.string().optional(),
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
//   category: z.enum(['jobs', 'leads']).optional(),
// });


interface Quotation {
  _id: string;
  tenantId: string;

  customerId: string | { _id: string; fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string } };
  leadId: string | { _id: string; fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string } };

  quotationNumber: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  totalAmount: number;
  gstApplied: boolean;
  category: 'jobs' | 'leads';
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  notes?: string;
  pdfUrl?: string;
}

const quotationSchema = z
  .object({
    customerId: z.string().optional(),
    leadId: z.string().optional(),
    quotationNumber: z.string().min(1, 'Quotation number is required').optional(),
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
    category: z.enum(['jobs', 'leads']),
  })
  .refine(
    (data) => (data.category === 'jobs' ? !!data.customerId : !!data.leadId),
    {
      message: 'Customer is required for jobs, Lead is required for leads',
      path: ['customerId'],
    }
  )
  .refine(
    (data) => !(data.customerId && data.leadId),
    {
      message: 'Only one of customerId or leadId can be provided',
      path: ['customerId'],
    }
  );

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;
const LEADS_API_URL = `${import.meta.env.VITE_API_URL}/api/leads`;

export default function QuotationsPage() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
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
    category: 'leads' as 'leads' | 'jobs' | 'leads',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quotationsRes, customersRes, leadsRes, inventoryRes] = await Promise.all([
          axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${import.meta.env.VITE_API_URL}/api/customers`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(LEADS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${import.meta.env.VITE_API_URL}/api/inventory`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setQuotations(quotationsRes.data.data);
        setCustomers(customersRes.data.customers);
        setLeads(leadsRes.data.leads.filter((lead: Lead) => lead.fixedFields.status === 'qualified'));
        setInventory(inventoryRes.data.inventory);
      } catch (err: any) {
        toast.error(err.message || "Failed to load data.");
        console.error('Fetch data error:', err);
        setError('Failed to load data. Please check the server connection.');
      }
    };
    fetchData();
  }, [token]);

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
        toast.error('PDF URL not found in response');
        throw new Error('PDF URL not found in response');
      }
      if (!pdfUrl.startsWith('http')) {
        toast.error(`Invalid PDF URL: ${pdfUrl}`);
        throw new Error(`Invalid PDF URL: ${pdfUrl}`);
      }
      try {
        await axios.get(pdfUrl, { responseType: 'blob' });
        console.log('PDF URL accessible:', pdfUrl);
        toast.success('PDF generated successfully!');
      } catch (fetchError: any) {
        toast.error(`Failed to access PDF at ${pdfUrl}: ${fetchError.message}`);
        console.error('PDF fetch error:', fetchError);
        throw new Error(`Failed to access PDF at ${pdfUrl}: ${fetchError.message}`);
      }
      
    
      setPdfUrl(pdfUrl);
    } catch (err: any) {
      console.error('Generate PDF error:', err);
      toast.error(err.message || 'Failed to load PDF preview. Check server logs.');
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
        toast.error('PDF URL not found in send response');
        throw new Error('PDF URL not found in send response');
      }
      if (!pdfUrl.startsWith('http')) {
        toast.error(`Invalid PDF URL: ${pdfUrl}`);
        throw new Error(`Invalid PDF URL: ${pdfUrl}`);
      }
      toast.success('Quotation sent successfully! PDF URL copied.');
      navigator.clipboard.writeText(pdfUrl);
      setShowPreview(false);
      setQuotations((prev) =>
        prev.map((q) => (q._id === quotation._id ? { ...q, status: 'sent', pdfUrl } : q))
      );
    } catch (err: any) {
      console.error('Send quotation error:', err);
      toast.error(err.message || 'Failed to send quotation. Check server logs.');
      setError(`Failed to send quotation: ${err.message || 'Unknown error'}. Check server logs.`);
    }
  };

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

      const payload = {
        ...formData,
        customerId: formData.category === 'jobs' ? formData.customerId : undefined,
        leadId: formData.category === 'leads' ? formData.leadId : undefined,
        poReceived: false
      };

      const response = await axios.post(API_BASE_URL, payload, {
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
        category: 'leads',
      });
      toast.success(response.data.message || 'Quotation created successfully!');
      setFormErrors({});
    } catch (err: any) {
      console.error('Create quotation error:', err);
      toast.error(err.message || 'Failed to create quotation. Check server logs.');
      setError('Failed to create quotation. Check server logs.');
    }
  };

  const columns: ColumnDef<Quotation>[] = [
    {
      accessorKey: 'quotationNumber',
      header: 'Quotation Number',
      cell: ({ row }) => (
        <div>
          <Link to={`quotationsdetails/${row.original._id}`}>
            {row.original.quotationNumber}
          </Link>
        </div>
      )
    },
    // {
    //   header: 'Customer/Lead',
    //   cell: ({ row }) => {
    //     const quotation = row.original;
    //     if (quotation.category === 'jobs') {
    //       if (typeof quotation.customerId === 'object' && quotation.customerId) {
    //         return quotation.customerId.fixedFields.name || 'Unknown Customer';
    //       }
    //       return customers.find((c) => c._id === quotation.customerId)?.fixedFields.name || 'Unknown Customer';
    //     } else {
    //       if (typeof quotation.leadId === 'object' && quotation.leadId) {
    //         return quotation.leadId.fixedFields.name || 'Unknown Lead';
    //       }
    //       return leads.find((l) => l._id === quotation.leadId)?.fixedFields.name || 'Unknown Lead';
    //     }
    //   },
    // },
    {
      header: 'Customer/Lead',
      cell: ({ row }) => {
        const quotation = row.original;
        if (quotation.category === 'jobs') {
          return typeof quotation.customerId === 'object' && quotation.customerId
            ? quotation.customerId.fixedFields.name
            : customers.find((c) => c._id === quotation.customerId)?.fixedFields.name || 'Unknown Customer';
        } else {
          return typeof quotation.leadId === 'object' && quotation.leadId
            ? quotation.leadId.fixedFields.name
            : 'Unknown Lead'; // Add leads data fetch if needed
        }
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => row.original.category,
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
              <label className="text-sm font-medium">Category</label>
              <Select
                value={formData.category}
                onValueChange={(value) => {
                  setFormData({
                    ...formData,
                    category: value as 'jobs' | 'leads',
                    customerId: '',
                    leadId: '',
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="jobs">Jobs</SelectItem>
                  <SelectItem value="leads">Leads</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Customer/Lead</label>
              <Select
                value={formData.category === 'jobs' ? formData.customerId : formData.leadId}
                onValueChange={(value) => {
                  setFormData({
                    ...formData,

                    customerId: formData.category === 'jobs' ? value : '',
                    leadId: formData.category === 'leads' ? value : '',

                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={`Select ${formData.category === 'jobs' ? 'customer' : 'qualified lead'}`} />
                </SelectTrigger>
                <SelectContent>
                  {formData.category === 'jobs'
                    ? customers.map((customer) => (
                      <SelectItem key={customer._id} value={customer._id}>
                        {customer.fixedFields.name} (Customer)
                      </SelectItem>
                    ))
                    : leads.map((lead) => (
                      <SelectItem key={lead._id} value={lead._id}>
                        {lead.fixedFields.name} (Lead - {lead.fixedFields.email || 'No email'})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {(formErrors.customerId || formErrors.leadId) && (
                <p className="text-red-500 text-sm">{formErrors.customerId || formErrors.leadId}</p>
              )}
            </div>

            {/* <div>
              <label className="text-sm font-medium">Quotation Number</label>
              <Link
                to={`/quotationdetails/${formData.customerId}`}
                className="text-blue-600 underline block mt-1"

              // value={formData.quotationNumber}
              // onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
              >

              </Link>
              {formErrors.quotationNumber && (
                <p className="text-red-500 text-sm">{formErrors.quotationNumber}</p>
              )}
            </div> */}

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