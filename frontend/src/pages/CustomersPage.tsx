// // import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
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
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from '@/components/ui/select';
// // import {
// //   Dialog,
// //   DialogContent,
// //   DialogHeader,
// //   DialogTitle,
// //   DialogDescription,
// //   DialogFooter,
// // } from '@/components/ui/dialog';
// // import { Trash2, UserRoundPen, Plus } from 'lucide-react';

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

// // // Define interfaces
// // interface CustomField {
// //   _id: string;
// //   name: string;
// //   label: string;
// //   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean';
// //   required: boolean;
// //   options?: string[];
// // }

// // interface Customer {
// //   _id: string;
// //   fixedFields: {
// //     name: string;
// //     email?: string;
// //     phone?: string;
// //     address?: string;
// //     company?: string;
// //   };
// //   customFields: Record<string, string | number | boolean | string[]>;
// //   createdAt: string;
// //   updatedAt: string;
// // }

// // interface TempCustomField {
// //   id: string;
// //   name: string;
// //   label: string;
// //   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean';
// //   required: boolean;
// //   options?: string[];
// // }

// // const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/customers`;
// // const CUSTOM_FIELDS_URL = `${import.meta.env.VITE_API_URL}/api/custom-fields?module=customers`;

// // export default function CustomersPage() {
// //   const { token } = useContext(AuthContext);
// //   const [customers, setCustomers] = useState<Customer[]>([]);
// //   const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
// //   const [showForm, setShowForm] = useState<boolean>(false);
// //   const [customFields, setCustomFields] = useState<CustomField[]>([]);
// //   const [tempCustomFields, setTempCustomFields] = useState<TempCustomField[]>([]);
// //   const [error, setError] = useState<string | null>(null);
// //   const [page, setPage] = useState(1);
// //   const [searchTerm, setSearchTerm] = useState<string>('');
// //   const pageSize = 15;

// //   // Form States
// //   const [fixedFields, setFixedFields] = useState({
// //     name: '',
// //     email: '',
// //     phone: '',
// //     address: '',
// //     company: '',
// //   });
// //   const [customFieldsState, setCustomFieldsState] = useState<Record<string, string | number | boolean | string[]>>({});

// //   useEffect(() => {
// //     const fetchData = async () => {
// //       if (!token) {
// //         setError('No authentication token available');
// //         setCustomers([]);
// //         return;
// //       }
// //       try {
// //         const [customersResponse, customFieldsResponse] = await Promise.all([
// //           fetch(API_BASE_URL, {
// //             headers: { Authorization: `Bearer ${token}` },
// //           }),
// //           fetch(CUSTOM_FIELDS_URL, {
// //             headers: { Authorization: `Bearer ${token}` },
// //           }),
// //         ]);

// //         if (!customersResponse.ok) {
// //           const errorData = await customersResponse.json();
// //           throw new Error(errorData.message || 'Failed to fetch customers');
// //         }
// //         const customersData = await customersResponse.json();
// //         setCustomers(customersData.customers?.filter((c: Customer) => c && c._id && c.fixedFields?.name) || []);

// //         if (customFieldsResponse.ok) {
// //           const customFieldsData = await customFieldsResponse.json();
// //           setCustomFields(customFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
// //         } else {
// //           console.error('Failed to fetch custom fields:', await customFieldsResponse.text());
// //           setCustomFields([]);
// //         }

// //         setError(null);
// //       } catch (error: any) {
// //         console.error('Error fetching data:', error);
// //         setError(error.message || 'Failed to load data');
// //         setCustomers([]);
// //       }
// //     };
// //     fetchData();
// //   }, [token]);

// //   useEffect(() => {
// //     if (editingCustomer) {
// //       setFixedFields({
// //         name: editingCustomer.fixedFields.name || '',
// //         email: editingCustomer.fixedFields.email || '',
// //         phone: editingCustomer.fixedFields.phone || '',
// //         address: editingCustomer.fixedFields.address || '',
// //         company: editingCustomer.fixedFields.company || '',
// //       });
// //       setCustomFieldsState(editingCustomer.customFields || {});
// //       setShowForm(true);
// //     } else {
// //       setFixedFields({
// //         name: '',
// //         email: '',
// //         phone: '',
// //         address: '',
// //         company: '',
// //       });
// //       setCustomFieldsState({});
// //       setTempCustomFields([]);
// //     }
// //   }, [editingCustomer]);

// //   const handleCloseForm = () => {
// //     setEditingCustomer(null);
// //     setShowForm(false);
// //   };

// //   const handleSubmitCustomer = useCallback(
// //     async (e: React.FormEvent) => {
// //       e.preventDefault();
// //       if (!fixedFields.name.trim()) {
// //         alert('Customer Name is required.');
// //         return;
// //       }

// //       const requiredFields = customFields.filter((field) => field.required);
// //       for (const field of requiredFields) {
// //         if (!customFieldsState[field.name]) {
// //           alert(`${field.label} is required.`);
// //           return;
// //         }
// //       }

// //       const customerData = {
// //         fixedFields: {
// //           ...fixedFields,
// //           email: fixedFields.email || undefined,
// //           phone: fixedFields.phone || undefined,
// //           address: fixedFields.address || undefined,
// //           company: fixedFields.company || undefined,
// //         },
// //         customFields: customFieldsState,
// //       };

// //       try {
// //         if (tempCustomFields.length > 0) {
// //           const customFieldsResponse = await fetch(CUSTOM_FIELDS_URL.split('?')[0], {
// //             method: 'POST',
// //             headers: {
// //               'Content-Type': 'application/json',
// //               Authorization: `Bearer ${token}`,
// //             },
// //             body: JSON.stringify({
// //               module: 'customers',
// //               fields: tempCustomFields.map(f => ({ ...f, label: f.label || f.name })),
// //             }),
// //           });
// //           if (!customFieldsResponse.ok) throw new Error('Failed to update custom fields');
// //           const newFields = await customFieldsResponse.json();
// //           setCustomFields((prev) => [...prev, ...newFields.data]);
// //           setTempCustomFields([]);
// //         }

// //         const url = editingCustomer ? `${API_BASE_URL}/${editingCustomer._id}` : API_BASE_URL;
// //         const method = editingCustomer ? 'PUT' : 'POST';
// //         const response = await fetch(url, {
// //           method,
// //           headers: {
// //             'Content-Type': 'application/json',
// //             Authorization: `Bearer ${token}`,
// //           },
// //           body: JSON.stringify(customerData),
// //         });

// //         if (!response.ok) {
// //           const errorData = await response.json();
// //           throw new Error(errorData.message || 'Failed to save customer');
// //         }
// //         const savedCustomerResponse = await response.json();
// //         const savedCustomer: Customer = savedCustomerResponse.data;

// //         if (editingCustomer) {
// //           setCustomers((prev) => prev.map((c) => (c._id === savedCustomer._id ? savedCustomer : c)));
// //         } else {
// //           setCustomers((prev) => [savedCustomer, ...prev]);
// //         }
// //         handleCloseForm();
// //       } catch (error: any) {
// //         console.error('Error saving customer:', error);
// //         alert(error.message || 'Failed to save customer.');
// //       }
// //     },
// //     [editingCustomer, fixedFields, customFieldsState, token, customFields, tempCustomFields]
// //   );

// //   const handleDeleteCustomer = useCallback(
// //     async (id: string) => {
// //       if (window.confirm('Are you sure you want to delete this customer?')) {
// //         try {
// //           const response = await fetch(`${API_BASE_URL}/${id}`, {
// //             method: 'DELETE',
// //             headers: {
// //               Authorization: `Bearer ${token}`,
// //             },
// //           });
// //           if (!response.ok) throw new Error('Failed to delete');
// //           setCustomers((prev) => prev.filter((c) => c._id !== id));
// //           if (editingCustomer?._id === id) {
// //             handleCloseForm();
// //           }
// //         } catch (error) {
// //           console.error('Error deleting customer:', error);
// //           alert('Failed to delete customer.');
// //         }
// //       }
// //     },
// //     [editingCustomer, token]
// //   );

// //   const handleCustomFieldChange = (fieldName: string, value: string | number | boolean | string[]) => {
// //     setCustomFieldsState((prev) => ({
// //       ...prev,
// //       [fieldName]: value,
// //     }));
// //   };

// //   const handleAddCustomField = () => {
// //     const newField: TempCustomField = {
// //       id: crypto.randomUUID(),
// //       name: '',
// //       label: '',
// //       type: 'string',
// //       required: false,
// //     };
// //     setTempCustomFields((prev) => [...prev, newField]);
// //   };

// //   const handleTempFieldChange = (id: string, field: keyof TempCustomField, value: string | boolean | string[]) => {
// //     setTempCustomFields((prev) =>
// //       prev.map((f) =>
// //         f.id === id
// //           ? {
// //             ...f,
// //             [field]: field === 'required' ? value === 'true' : field === 'options' ? (value as string[]).filter(Boolean) : value,
// //           }
// //           : f
// //       )
// //     );
// //   };

// //   const handleRemoveCustomField = (id: string) => {
// //     setTempCustomFields((prev) => prev.filter((f) => f.id !== id));
// //   };

// //   const filteredAndSearchedCustomers = useMemo(() => {
// //     let result = customers || [];
// //     const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
// //     if (lowerCaseSearchTerm) {
// //       result = result.filter((customer) => {
// //         const name = customer.fixedFields.name || '';
// //         const email = customer.fixedFields.email || '';
// //         const company = customer.fixedFields.company || '';
// //         const customFieldValues = Object.values(customer.customFields || {}).join(' ').toLowerCase();
// //         return (
// //           name.toLowerCase().includes(lowerCaseSearchTerm) ||
// //           email.toLowerCase().includes(lowerCaseSearchTerm) ||
// //           company.toLowerCase().includes(lowerCaseSearchTerm) ||
// //           customFieldValues.includes(lowerCaseSearchTerm)
// //         );
// //       });
// //     }
// //     return result.sort(
// //       (a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
// //     );
// //   }, [customers, searchTerm]);

// //   const paginatedCustomers = useMemo(() => {
// //     const startIndex = (page - 1) * pageSize;
// //     return filteredAndSearchedCustomers.slice(startIndex, startIndex + pageSize);
// //   }, [filteredAndSearchedCustomers, page, pageSize]);

// //   const totalPages = useMemo(() => Math.ceil(filteredAndSearchedCustomers.length / pageSize), [filteredAndSearchedCustomers, pageSize]);

// //   const columns: ColumnDef<Customer>[] = useMemo(
// //     () => [
// //       {
// //         accessorKey: 'fixedFields.name',
// //         header: 'Name',
// //         cell: ({ row }) => row.original.fixedFields.name || 'N/A',
// //       },
// //       {
// //         accessorKey: 'fixedFields.email',
// //         header: 'Email',
// //         cell: ({ row }) => row.original.fixedFields.email || 'N/A',
// //       },
// //       {
// //         accessorKey: 'fixedFields.phone',
// //         header: 'Phone',
// //         cell: ({ row }) => row.original.fixedFields.phone || 'N/A',
// //       },
// //       {
// //         accessorKey: 'fixedFields.address',
// //         header: 'Address',
// //         cell: ({ row }) => row.original.fixedFields.address || 'N/A',
// //       },
// //       {
// //         accessorKey: 'fixedFields.company',
// //         header: 'Company',
// //         cell: ({ row }) => row.original.fixedFields.company || 'N/A',
// //       },
// //       {
// //         accessorKey: 'createdAt',
// //         header: 'Created At',
// //         cell: ({ row }) => (row.original.createdAt ? new Date(row.original.createdAt).toLocaleDateString() : 'N/A'),
// //       },
// //       {
// //         id: 'actions',
// //         header: 'Actions',
// //         cell: ({ row }) => (
// //           <div className="flex gap-2">
// //             <Button variant="outline" size="sm" onClick={() => setEditingCustomer(row.original)}>
// //               <UserRoundPen className="h-4 w-4" />
// //             </Button>
// //             <Button variant="destructive" size="sm" onClick={() => handleDeleteCustomer(row.original._id)}>
// //               <Trash2 className="h-4 w-4" />
// //             </Button>
// //           </div>
// //         ),
// //       },
// //     ],
// //     [handleDeleteCustomer]
// //   );

// //   const table = useReactTable({
// //     data: paginatedCustomers,
// //     columns,
// //     getCoreRowModel: getCoreRowModel(),
// //   });

// //   const inputStyle = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
// //   const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

// //   return (
// //     <ErrorBoundary>
// //       <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
// //         <header className="flex justify-between items-center mb-8 pb-4 border-b">
// //           <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
// //         </header>
// //         <div className="max-w-full mx-auto">
// //           {error && <div className="text-red-500 mb-4">{error}</div>}
// //           <div className="mb-8 flex flex-wrap gap-4 items-end">
// //             <div className="flex-1 min-w-[200px]">
// //               <label htmlFor="search" className={labelStyle}>
// //                 Search Customers
// //               </label>
// //               <Input
// //                 id="search"
// //                 value={searchTerm}
// //                 onChange={(e) => setSearchTerm(e.target.value)}
// //                 placeholder="Search by name, email, company, or custom fields..."
// //                 className={inputStyle}
// //               />
// //             </div>

// //             <div className="flex gap-2">
// //               <Button
// //                 variant="outline"
// //                 onClick={() => {
// //                   setSearchTerm('');
// //                 }}
// //               >
// //                 Clear Filters
// //               </Button>
// //               <Button
// //                 onClick={() => {
// //                   setEditingCustomer(null);
// //                   setShowForm(true);
// //                 }}
// //               >
// //                 Add New Customer
// //               </Button>
// //             </div>
// //           </div>
// //           <div className="rounded-md border overflow-x-auto">
// //             {
// //               paginatedCustomers.length === 0 ?
// //                 (<div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
// //                   <p className="text-xl font-semibold mb-2">No Leads records found!</p>
// //                   <p>Adjust your filters or add a new Leads.</p>
// //                 </div>
// //                 ) : (
// //                   <>
// //                     <Table>
// //                       <TableHeader>
// //                         {table.getHeaderGroups().map((headerGroup) => (
// //                           <TableRow key={headerGroup.id}>
// //                             {headerGroup.headers.map((header) => (
// //                               <TableHead key={header.id}>
// //                                 {header.isPlaceholder
// //                                   ? null
// //                                   : flexRender(header.column.columnDef.header, header.getContext())}
// //                               </TableHead>
// //                             ))}
// //                           </TableRow>
// //                         ))}
// //                       </TableHeader>
// //                       <TableBody>
// //                         {table.getRowModel().rows.length ? (
// //                           table.getRowModel().rows.map((row) => (
// //                             <TableRow key={row.id}>
// //                               {row.getVisibleCells().map((cell) => (
// //                                 <TableCell key={cell.id}>
// //                                   {flexRender(cell.column.columnDef.cell, cell.getContext())}
// //                                 </TableCell>
// //                               ))}
// //                             </TableRow>
// //                           ))
// //                         ) : (
// //                           <TableRow>
// //                             <TableCell colSpan={columns.length} className="h-24 text-center">
// //                               {error || 'No customers found!'}
// //                             </TableCell>
// //                           </TableRow>
// //                         )}
// //                       </TableBody>
// //                     </Table>
// //                     {totalPages > 1 && (
// //                       <div className="flex justify-between items-center mt-4">
// //                         <Button
// //                           variant="outline"
// //                           onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
// //                           disabled={page === 1}
// //                         >
// //                           Previous
// //                         </Button>
// //                         <div className="flex gap-2">
// //                           {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
// //                             <Button
// //                               key={pageNum}
// //                               variant={page === pageNum ? 'default' : 'outline'}
// //                               onClick={() => setPage(pageNum)}
// //                             >
// //                               {pageNum}
// //                             </Button>
// //                           ))}
// //                         </div>
// //                         <Button
// //                           variant="outline"
// //                           onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
// //                           disabled={page === totalPages}
// //                         >
// //                           Next
// //                         </Button>
// //                       </div>
// //                     )}
// //                   </>
// //                 )}
// //           </div>

// //           <Dialog open={showForm} onOpenChange={setShowForm}>
// //             <DialogContent className="max-w-6xl">
// //               <DialogHeader>
// //                 <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
// //                 <DialogDescription>
// //                   Please fill in the customer details below.
// //                 </DialogDescription>
// //               </DialogHeader>
// //               <div className="overflow-y-auto max-h-[70vh] pr-2">
// //                 <form onSubmit={handleSubmitCustomer} className="space-y-6">
// //                   <div className="grid gap-6 mb-4 md:grid-cols-3">
// //                     <div className="md:col-span-2">
// //                       <label htmlFor="name" className={labelStyle}>
// //                         Full Name <span className="text-red-500">*</span>
// //                       </label>
// //                       <Input
// //                         id="name"
// //                         value={fixedFields.name}
// //                         onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
// //                         placeholder="e.g., John Doe"
// //                         className={inputStyle}
// //                         required
// //                       />
// //                     </div>
// //                     <div>
// //                       <label htmlFor="email" className={labelStyle}>
// //                         Email
// //                       </label>
// //                       <Input
// //                         id="email"
// //                         type="email"
// //                         value={fixedFields.email}
// //                         onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
// //                         placeholder="e.g., john.doe@example.com"
// //                         className={inputStyle}
// //                       />
// //                     </div>
// //                     <div>
// //                       <label htmlFor="phone" className={labelStyle}>
// //                         Phone
// //                       </label>
// //                       <Input
// //                         id="phone"
// //                         type="tel"
// //                         value={fixedFields.phone}
// //                         onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
// //                         placeholder="e.g., +1234567890"
// //                         className={inputStyle}
// //                       />
// //                     </div>
// //                     <div>
// //                       <label htmlFor="company" className={labelStyle}>
// //                         Company
// //                       </label>
// //                       <Input
// //                         id="company"
// //                         value={fixedFields.company}
// //                         onChange={(e) => setFixedFields({ ...fixedFields, company: e.target.value })}
// //                         placeholder="e.g., Acme Corp"
// //                         className={inputStyle}
// //                       />
// //                     </div>
// //                     <div className="md:col-span-2">
// //                       <label htmlFor="address" className={labelStyle}>
// //                         Address
// //                       </label>
// //                       <Input
// //                         id="address"
// //                         value={fixedFields.address}
// //                         onChange={(e) => setFixedFields({ ...fixedFields, address: e.target.value })}
// //                         placeholder="e.g., 123 Main St"
// //                         className={inputStyle}
// //                       />
// //                     </div>
// //                     {customFields.map((field) => (
// //                       <div key={field._id} className="flex flex-col gap-2">
// //                         <label htmlFor={`custom-${field.name}`} className={labelStyle}>
// //                           {field.label} {field.required && <span className="text-red-500">*</span>}
// //                         </label>
// //                         {field.type === 'string' && (
// //                           <Input
// //                             type="text"
// //                             id={`custom-${field.name}`}
// //                             value={customFieldsState[field.name] as string || ''}
// //                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
// //                             placeholder={`Enter ${field.label}`}
// //                             className={inputStyle}
// //                             required={field.required}
// //                           />
// //                         )}
// //                         {field.type === 'number' && (
// //                           <Input
// //                             type="number"
// //                             id={`custom-${field.name}`}
// //                             value={customFieldsState[field.name] as number || ''}
// //                             onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
// //                             placeholder={`Enter ${field.label}`}
// //                             className={inputStyle}
// //                             required={field.required}
// //                           />
// //                         )}
// //                         {field.type === 'date' && (
// //                           <Input
// //                             type="date"
// //                             id={`custom-${field.name}`}
// //                             value={customFieldsState[field.name] ? new Date(customFieldsState[field.name] as string).toISOString().split('T')[0] : ''}
// //                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
// //                             className={inputStyle}
// //                             required={field.required}
// //                           />
// //                         )}
// //                         {field.type === 'dropdown' && field.options && (
// //                           <Select
// //                             value={customFieldsState[field.name] as string || ''}
// //                             onValueChange={(value) => handleCustomFieldChange(field.name, value)}
// //                             required={field.required}
// //                           >
// //                             <SelectTrigger className={inputStyle}>
// //                               <SelectValue placeholder={`Select ${field.label}`} />
// //                             </SelectTrigger>
// //                             <SelectContent>
// //                               {field.options.map((opt) => (
// //                                 <SelectItem key={opt} value={opt}>
// //                                   {opt}
// //                                 </SelectItem>
// //                               ))}
// //                             </SelectContent>
// //                           </Select>
// //                         )}
// //                         {field.type === 'boolean' && (
// //                           <Select
// //                             value={customFieldsState[field.name]?.toString() || 'false'}
// //                             onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
// //                             required={field.required}
// //                           >
// //                             <SelectTrigger className={inputStyle}>
// //                               <SelectValue />
// //                             </SelectTrigger>
// //                             <SelectContent>
// //                               <SelectItem value="true">Yes</SelectItem>
// //                               <SelectItem value="false">No</SelectItem>
// //                             </SelectContent>
// //                           </Select>
// //                         )}
// //                       </div>
// //                     ))}
// //                     {tempCustomFields.map((field) => (
// //                       <div key={field.id} className="md:col-span-3 flex items-center gap-2">
// //                         <Input
// //                           type="text"
// //                           value={field.name}
// //                           onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value)}
// //                           placeholder="Field Name"
// //                           className={inputStyle}
// //                         />
// //                         <Input
// //                           type="text"
// //                           value={field.label}
// //                           onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value)}
// //                           placeholder="Field Label"
// //                           className={inputStyle}
// //                         />
// //                         <Select
// //                           value={field.type}
// //                           onValueChange={(value) => handleTempFieldChange(field.id, 'type', value as any)}
// //                         >
// //                           <SelectTrigger className={inputStyle}>
// //                             <SelectValue />
// //                           </SelectTrigger>
// //                           <SelectContent>
// //                             <SelectItem value="string">String</SelectItem>
// //                             <SelectItem value="number">Number</SelectItem>
// //                             <SelectItem value="date">Date</SelectItem>
// //                             <SelectItem value="dropdown">Dropdown</SelectItem>
// //                             <SelectItem value="boolean">Boolean</SelectItem>
// //                           </SelectContent>
// //                         </Select>
// //                         {field.type === 'dropdown' && (
// //                           <Input
// //                             type="text"
// //                             value={field.options?.join(',') || ''}
// //                             onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','))}
// //                             placeholder="e.g., Option1,Option2"
// //                             className={inputStyle}
// //                           />
// //                         )}
// //                         <Select
// //                           value={field.required.toString()}
// //                           onValueChange={(value) => handleTempFieldChange(field.id, 'required', value)}
// //                         >
// //                           <SelectTrigger className={inputStyle}>
// //                             <SelectValue />
// //                           </SelectTrigger>
// //                           <SelectContent>
// //                             <SelectItem value="false">Optional</SelectItem>
// //                             <SelectItem value="true">Required</SelectItem>
// //                           </SelectContent>
// //                         </Select>
// //                         <Button
// //                           variant="outline"
// //                           size="sm"
// //                           onClick={() => handleRemoveCustomField(field.id)}
// //                         >
// //                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
// //                           </svg>
// //                         </Button>
// //                       </div>
// //                     ))}
// //                     <div className="md:col-span-3 flex justify-end">
// //                       <Button
// //                         variant="outline"
// //                         size="sm"
// //                         onClick={handleAddCustomField}
// //                         className="flex items-center gap-2"
// //                       >
// //                         <Plus className="h-4 w-4" /> Add Custom Field
// //                       </Button>
// //                     </div>
// //                   </div>
// //                   <DialogFooter>
// //                     <Button type="button" variant="outline" onClick={handleCloseForm}>
// //                       Cancel
// //                     </Button>
// //                     <Button type="submit">{editingCustomer ? 'Update Customer' : 'Add Customer'}</Button>
// //                   </DialogFooter>
// //                 </form>
// //               </div>
// //             </DialogContent>
// //           </Dialog>
// //         </div>
// //       </div>
// //     </ErrorBoundary>
// //   );
// // }


// import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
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
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from '@/components/ui/dialog';
// import { Trash2, UserRoundPen, Plus } from 'lucide-react';
// import { Checkbox } from '@/components/ui/checkbox';
// import axios from 'axios';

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

// // Define interfaces
// interface CustomField {
//   _id: string;
//   name: string;
//   label: string;
//   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean';
//   required: boolean;
//   options?: string[];
// }

// interface Customer {
//   _id: string;
//   fixedFields: {
//     name: string;
//     email?: string;
//     phone?: string;
//     address?: string;
//     company?: string;
//   };
//   customFields: Record<string, string | number | boolean | string[]>;
//   createdAt: string;
//   updatedAt: string;
// }

// interface TempCustomField {
//   id: string;
//   name: string;
//   label: string;
//   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean';
//   required: boolean;
//   options?: string[];
// }

// const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/customers`;
// const CUSTOM_FIELDS_URL = `${import.meta.env.VITE_API_URL}/api/custom-fields?module=customers`;

// export default function CustomersPage() {
//   const { token } = useContext(AuthContext);
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
//   const [showForm, setShowForm] = useState(false);
//   const [fixedFields, setFixedFields] = useState({
//     name: '',
//     email: '',
//     phone: '',
//     address: '',
//     company: '',
//   });
//   const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});
//   const [customFields, setCustomFields] = useState<CustomField[]>([]);
//   const [tempCustomFields, setTempCustomFields] = useState<TempCustomField[]>([]);
//   const [formError, setFormError] = useState<string | null>(null);
//   const [globalError, setGlobalError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState('');

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [customersRes, fieldsRes] = await Promise.all([
//           axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
//         ]);
//         setCustomers(customersRes.data.customers);
//         setCustomFields(fieldsRes.data.customFields);
//       } catch (err: any) {
//         setGlobalError(err.response?.data?.message || 'Failed to load data');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, [token]);

//   const handleSubmit = useCallback(async (e: React.FormEvent) => {
//     e.preventDefault();
//     setFormError(null);

//     // Validate fixed fields
//     if (!fixedFields.name.trim()) {
//       setFormError('Name is required.');
//       return;
//     }

//     // Validate custom fields
//     const requiredFields = customFields.filter((field) => field.required);
//     for (const field of requiredFields) {
//       if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
//         setFormError(`${field.label} is required.`);
//         return;
//       }
//     }

//     const payload = {
//       fixedFields,
//       customFields: customFieldsState,
//     };

//     try {
//       if (editingCustomer) {
//         const response = await axios.put(`${API_BASE_URL}/${editingCustomer._id}`, payload, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setCustomers((prev) => prev.map((c) => (c._id === editingCustomer._id ? response.data.customer : c)));
//       } else {
//         const response = await axios.post(API_BASE_URL, payload, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setCustomers((prev) => [...prev, response.data.customer]);
//       }
//       handleCloseForm();
//     } catch (err: any) {
//       setFormError(err.response?.data?.message || 'Failed to save customer');
//     }
//   }, [editingCustomer, fixedFields, customFieldsState, customFields, token]);

//   const handleDelete = async (customerId: string) => {
//     if (window.confirm('Are you sure you want to delete this customer?')) {
//       try {
//         await axios.delete(`${API_BASE_URL}/${customerId}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setCustomers((prev) => prev.filter((c) => c._id !== customerId));
//       } catch (err: any) {
//         setGlobalError(err.response?.data?.message || 'Failed to delete customer');
//       }
//     }
//   };


//   const handleEdit = (customer: Customer) => {
//     setEditingCustomer(customer);
//     setFixedFields(customer.fixedFields);
//     setCustomFieldsState(customer.customFields);
//     setShowForm(true);
//   };

//   const handleCloseForm = () => {
//     setEditingCustomer(null);
//     setShowForm(false);
//     setFixedFields({ name: '', email: '', phone: '', address: '', company: '' });
//     setCustomFieldsState({});
//     setTempCustomFields([]);
//     setFormError(null);
//   };

//   const handleAddCustomField = () => {
//     const newField: TempCustomField = {
//       id: Date.now().toString(),
//       name: '',
//       label: '',
//       type: 'string',
//       required: false,
//     };
//     setTempCustomFields((prev) => [...prev, newField]);
//   };

//   const handleTempFieldChange = (id: string, key: keyof TempCustomField, value: any) => {
//     setTempCustomFields((prev) => prev.map((f) => (f.id === id ? { ...f, [key]: value } : f)));
//   };

//   const handleRemoveCustomField = (id: string) => {
//     setTempCustomFields((prev) => prev.filter((f) => f.id !== id));
//   };

//   const filteredCustomers = useMemo(() => {
//     return customers.filter((customer) => customer.fixedFields.name.toLowerCase().includes(search.toLowerCase()));
//   }, [customers, search]);

//   const columns: ColumnDef<Customer>[] = useMemo(() => {
//     const fixedColumns: ColumnDef<Customer>[] = [
//       {
//         accessorKey: 'fixedFields.name',
//         header: 'Name',
//         cell: ({ row }) => row.original.fixedFields?.name || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.email',
//         header: 'Email',
//         cell: ({ row }) => row.original.fixedFields?.email || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.phone',
//         header: 'Phone',
//         cell: ({ row }) => row.original.fixedFields?.phone || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.address',
//         header: 'Address',
//         cell: ({ row }) => row.original.fixedFields?.address || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.company',
//         header: 'Company',
//         cell: ({ row }) => row.original.fixedFields?.company || 'N/A',
//       },
//       {
//         id: 'actions',
//         cell: ({ row }) => (
//           <div className="flex gap-2">
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => handleEdit(row.original)}
//             >
//               <UserRoundPen className="h-4 w-4" />
//             </Button>
//             <Button
//               variant="destructive"
//               size="sm"
//               onClick={() => handleDelete(row.original._id)}
//             >
//               <Trash2 className="h-4 w-4" />
//             </Button>
//           </div>
//         ),
//       },
//     ];

//     const customColumns: ColumnDef<Customer>[] = customFields.map((field) => ({
//       accessorKey: `customFields.${field.name}`,
//       header: field.label,
//       cell: ({ row }) => {
//         const value = row.original.customFields[field.name];
//         if (value === undefined) return 'N/A';
//         if (Array.isArray(value)) return value.join(', ');
//         return value.toString();
//       },
//     }));

//     return [...fixedColumns, ...customColumns];
//   }, [customFields]);

//   const table = useReactTable({
//     data: filteredCustomers,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   if (loading) return <div>Loading...</div>;
//   if (globalError) return <div className="text-red-500">{globalError}</div>;

//   return (
//     <ErrorBoundary>
//       <div className="p-4">
//         <div className="flex justify-between mb-4">
//           <Button onClick={() => setShowForm(true)}>
//             <Plus className="h-4 w-4 mr-2" /> Add Customer
//           </Button>
//           <Input
//             placeholder="Search by name..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="w-64"
//           />
//         </div>
//         <Table>
//           <TableHeader>
//             {table.getHeaderGroups().map((headerGroup) => (
//               <TableRow key={headerGroup.id}>
//                 {headerGroup.headers.map((header) => (
//                   <TableHead key={header.id}>
//                     {flexRender(header.column.columnDef.header, header.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {table.getRowModel().rows.map((row) => (
//               <TableRow key={row.id}>
//                 {row.getVisibleCells().map((cell) => (
//                   <TableCell key={cell.id}>
//                     {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                   </TableCell>
//                 ))}
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>

//         <Dialog open={showForm} onOpenChange={setShowForm}>
//           <DialogContent>
//             <DialogHeader>
//               <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
//               <DialogDescription>Fill in the customer details.</DialogDescription>
//             </DialogHeader>
//             <div className="overflow-y-auto max-h-[70vh]">
//               <form onSubmit={handleSubmit} className="space-y-4">
//                 {formError && <p className="text-red-500">{formError}</p>}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="text-sm font-medium">Name</label>
//                     <Input
//                       value={fixedFields.name}
//                       onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
//                       className="border rounded-md p-2 mt-1"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium">Email</label>
//                     <Input
//                       value={fixedFields.email}
//                       onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
//                       className="border rounded-md p-2 mt-1"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium">Phone</label>
//                     <Input
//                       value={fixedFields.phone}
//                       onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
//                       className="border rounded-md p-2 mt-1"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium">Address</label>
//                     <Input
//                       value={fixedFields.address}
//                       onChange={(e) => setFixedFields({ ...fixedFields, address: e.target.value })}
//                       className="border rounded-md p-2 mt-1"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium">Company</label>
//                     <Input
//                       value={fixedFields.company}
//                       onChange={(e) => setFixedFields({ ...fixedFields, company: e.target.value })}
//                       className="border rounded-md p-2 mt-1"
//                     />
//                   </div>
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   {customFields.map((field) => (
//                     <div key={field._id}>
//                       <label className="text-sm font-medium">{field.label}</label>
//                       {field.type === 'dropdown' ? (
//                         <Select
//                           value={customFieldsState[field.name] || ''}
//                           onValueChange={(value) => setCustomFieldsState({ ...customFieldsState, [field.name]: value })}
//                         >
//                           <SelectTrigger className="border rounded-md p-2 mt-1">
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             {field.options?.map((option) => (
//                               <SelectItem key={option} value={option}>
//                                 {option}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       ) : field.type === 'boolean' ? (
//                         <Checkbox
//                           checked={customFieldsState[field.name] || false}
//                           onCheckedChange={(checked) => setCustomFieldsState({ ...customFieldsState, [field.name]: checked })}
//                         />
//                       ) : (
//                         <Input
//                           type={field.type === 'number' ? 'number' : 'text'}
//                           value={customFieldsState[field.name] || ''}
//                           onChange={(e) => setCustomFieldsState({ ...customFieldsState, [field.name]: e.target.value })}
//                           className="border rounded-md p-2 mt-1"
//                         />
//                       )}
//                     </div>
//                   ))}

//                   {tempCustomFields.map((field) => (
//                     <div key={field.id} className="col-span-3 flex gap-2">
//                       <Input
//                         placeholder="Field Name"
//                         value={field.name}
//                         onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value)}
//                         className="border rounded-md p-2 mt-1"
//                       />
//                       <Input
//                         placeholder="Label"
//                         value={field.label}
//                         onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value)}
//                         className="border rounded-md p-2 mt-1"
//                       />
//                       <Select
//                         value={field.type}
//                         onValueChange={(value) => handleTempFieldChange(field.id, 'type', value)}
//                       >
//                         <SelectTrigger className="border rounded-md p-2 mt-1">
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="string">String</SelectItem>
//                           <SelectItem value="number">Number</SelectItem>
//                           <SelectItem value="date">Date</SelectItem>
//                           <SelectItem value="dropdown">Dropdown</SelectItem>
//                           <SelectItem value="boolean">Boolean</SelectItem>
//                         </SelectContent>
//                       </Select>
//                       {field.type === 'dropdown' && (
//                         <Input
//                           type="text"
//                           value={field.options?.join(',') || ''}
//                           onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','))}
//                           placeholder="e.g., Option1,Option2"
//                           className="border rounded-md p-2 mt-1"
//                         />
//                       )}
//                       <Select
//                         value={field.required.toString()}
//                         onValueChange={(value) => handleTempFieldChange(field.id, 'required', value === 'true')}
//                       >
//                         <SelectTrigger className="border rounded-md p-2 mt-1">
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="false">Optional</SelectItem>
//                           <SelectItem value="true">Required</SelectItem>
//                         </SelectContent>
//                       </Select>
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => handleRemoveCustomField(field.id)}
//                       >
//                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                         </svg>
//                       </Button>
//                     </div>
//                   ))}
//                   <div className="md:col-span-3 flex justify-end">
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={handleAddCustomField}
//                       className="flex items-center gap-2"
//                     >
//                       <Plus className="h-4 w-4" /> Add Custom Field
//                     </Button>
//                   </div>
//                 </div>
//                 <DialogFooter>
//                   <Button type="button" variant="outline" onClick={handleCloseForm}>
//                     Cancel
//                   </Button>
//                   <Button type="submit">{editingCustomer ? 'Update Customer' : 'Add Customer'}</Button>
//                 </DialogFooter>
//               </form>
//             </div>
//           </DialogContent>
//         </Dialog>
//       </div>
//     {/* </div> */}
//   </ErrorBoundary>
// )};

import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Trash2, UserRoundPen, Plus } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import axios from 'axios';
import { toast } from 'react-toastify';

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

// Define interfaces
interface CustomField {
  _id: string;
  name: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean';
  required: boolean;
  options?: string[];
}

interface Customer {
  _id: string;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    company?: string;
  };
  customFields: Record<string, string | number | boolean | string[]>;
  createdAt: string;
  updatedAt: string;
}

interface TempCustomField {
  id: string;
  name: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean';
  required: boolean;
  options?: string[];
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/customers`;
const CUSTOM_FIELDS_URL = `${import.meta.env.VITE_API_URL}/api/custom-fields?module=customers`;

export default function CustomersPage() {
  const { token } = useContext(AuthContext);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [fixedFields, setFixedFields] = useState<{
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    company?: string;
  }>({
    name: '',
    email: '',
    phone: '',
    address: '',
    company: '',
  });
  const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [tempCustomFields, setTempCustomFields] = useState<TempCustomField[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [customersRes, fieldsRes] = await Promise.all([
          axios.get(API_BASE_URL, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setCustomers(customersRes.data.customers);
        setCustomFields(fieldsRes.data.fields || []); // Use 'fields' from response and default to empty array
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to load data');
        setGlobalError(err.response?.data?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validate fixed fields
    if (!fixedFields.name.trim()) {
      toast.warn('Name is required.');
      setFormError('Name is required.');
      return;
    }

    // Validate custom fields
    const requiredFields = customFields.filter((field) => field.required);
    for (const field of requiredFields) {
      if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
        setFormError(`${field.label} is required.`);
        return;
      }
    }

    const payload = {
      fixedFields,
      customFields: customFieldsState,
    };

    try {
      if (editingCustomer) {
        const response = await axios.put(`${API_BASE_URL}/${editingCustomer._id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCustomers((prev) => prev.map((c) => (c._id === editingCustomer._id ? response.data.customer : c)));
      } else {
        const response = await axios.post(API_BASE_URL, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCustomers((prev) => [...prev, response.data.customer]);
      }
      toast.success(`Customer ${editingCustomer ? 'updated' : 'added'} successfully`);
      handleCloseForm();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save customer');
      setFormError(err.response?.data?.message || 'Failed to save customer');
    }
  }, [editingCustomer, fixedFields, customFieldsState, customFields, token]);

  const handleDelete = async (customerId: string) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/${customerId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success(response.data.message || 'Customer deleted successfully');
        setCustomers((prev) => prev.filter((c) => c._id !== customerId));
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to delete customer');
        setGlobalError(err.response?.data?.message || 'Failed to delete customer');
      }
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFixedFields({
      name: customer.fixedFields.name,
      email: customer.fixedFields.email ?? '',
      phone: customer.fixedFields.phone ?? '',
      address: customer.fixedFields.address ?? '',
      company: customer.fixedFields.company ?? '',
    });
    setCustomFieldsState(customer.customFields);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setEditingCustomer(null);
    setShowForm(false);
    setFixedFields({ name: '', email: '', phone: '', address: '', company: '' });
    setCustomFieldsState({});
    setTempCustomFields([]);
    setFormError(null);
  };

  const handleAddCustomField = () => {
    const newField: TempCustomField = {
      id: Date.now().toString(),
      name: '',
      label: '',
      type: 'string',
      required: false,
    };
    setTempCustomFields((prev) => [...prev, newField]);
  };

  const handleTempFieldChange = (id: string, key: keyof TempCustomField, value: any) => {
    setTempCustomFields((prev) => prev.map((f) => (f.id === id ? { ...f, [key]: value } : f)));
  };

  const handleRemoveCustomField = (id: string) => {
    setTempCustomFields((prev) => prev.filter((f) => f.id !== id));
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => customer.fixedFields.name.toLowerCase().includes(search.toLowerCase()));
  }, [customers, search]);

  const columns: ColumnDef<Customer>[] = useMemo(() => {
    const fixedColumns: ColumnDef<Customer>[] = [
      {
        accessorKey: 'fixedFields.name',
        header: 'Name',
        cell: ({ row }) => row.original.fixedFields.name || 'N/A',
      },
      {
        accessorKey: 'fixedFields.email',
        header: 'Email',
        cell: ({ row }) => row.original.fixedFields.email || 'N/A',
      },
      {
        accessorKey: 'fixedFields.phone',
        header: 'Phone',
        cell: ({ row }) => row.original.fixedFields.phone || 'N/A',
      },
      {
        accessorKey: 'fixedFields.address',
        header: 'Address',
        cell: ({ row }) => row.original.fixedFields.address || 'N/A',
      },
      {
        accessorKey: 'fixedFields.company',
        header: 'Company',
        cell: ({ row }) => row.original.fixedFields.company || 'N/A',
      },
      {
        id: 'actions',
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEdit(row.original)}
            >
              <UserRoundPen className="h-4 w-4" />
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDelete(row.original._id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ];

    const customColumns: ColumnDef<Customer>[] = (customFields || []).map((field) => ({
      accessorKey: `customFields.${field.name}`,
      header: field.label,
      cell: ({ row }) => {
        const value = row.original.customFields[field.name];
        if (value === undefined) return 'N/A';
        if (Array.isArray(value)) return value.join(', ');
        return value.toString();
      },
    }));

    return [...fixedColumns, ...customColumns];
  }, [customFields]);

  const table = useReactTable({
    data: filteredCustomers,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) return <div>Loading...</div>;
  if (globalError) return <div className="text-red-500">{globalError}</div>;

  return (
    <ErrorBoundary>
      <div className="p-4">
        <div className="flex justify-between mb-4">
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Customer
          </Button>
          <Input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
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

        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
              <DialogDescription>Fill in the customer details.</DialogDescription>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[70vh]">
              <form onSubmit={handleSubmit} className="space-y-4">
                {formError && <p className="text-red-500">{formError}</p>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Name</label>
                    <Input
                      value={fixedFields.name}
                      onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
                      className="border rounded-md p-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      value={fixedFields.email || ''}
                      onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
                      className="border rounded-md p-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <Input
                      value={fixedFields.phone || ''}
                      onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
                      className="border rounded-md p-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Address</label>
                    <Input
                      value={fixedFields.address || ''}
                      onChange={(e) => setFixedFields({ ...fixedFields, address: e.target.value })}
                      className="border rounded-md p-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Company</label>
                    <Input
                      value={fixedFields.company || ''}
                      onChange={(e) => setFixedFields({ ...fixedFields, company: e.target.value })}
                      className="border rounded-md p-2 mt-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* {customFields.map((field) => (
                    <div key={field._id}>
                      <label className="text-sm font-medium">{field.label}</label>
                      {field.type === 'dropdown' ? (
                        <Select
                          value={customFieldsState[field.name] || ''}
                          onValueChange={(value) => setCustomFieldsState({ ...customFieldsState, [field.name]: value })}
                        >
                          <SelectTrigger className="border rounded-md p-2 mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {field.options?.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : field.type === 'boolean' ? (
                        <Checkbox
                          checked={customFieldsState[field.name] || false}
                          onCheckedChange={(checked) => setCustomFieldsState({ ...customFieldsState, [field.name]: checked })}
                        />
                      ) : (
                        <Input
                          type={field.type === 'number' ? 'number' : 'text'}
                          value={customFieldsState[field.name] || ''}
                          onChange={(e) => setCustomFieldsState({ ...customFieldsState, [field.name]: e.target.value })}
                          className="border rounded-md p-2 mt-1"
                        />
                      ) : (
                        <Input 
                          type={field.type === 'date'? 'date' : 'text'}
                          value={customFieldsState[field.name] || ''}
                          onChange={(e) => setCustomFieldsState({...customFieldsState, [field.name]: e.target.value })}
                          className="border rounded-md p-2 mt-1"
                        />     
                      )
                      }
                    </div>
                  ))} */}

                  {customFields.map((field) => (
                    <div key={field._id}>
                      <label className="text-sm font-medium">{field.label}</label>
                      {field.type === 'dropdown' ? (
                        <Select
                          value={customFieldsState[field.name] || ''}
                          onValueChange={(value) =>
                            setCustomFieldsState({ ...customFieldsState, [field.name]: value })
                          }
                        >
                          <SelectTrigger className="border rounded-md p-2 mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {field.options?.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : field.type === 'boolean' ? (
                        <Checkbox
                          checked={customFieldsState[field.name] || false}
                          onCheckedChange={(checked) =>
                            setCustomFieldsState({ ...customFieldsState, [field.name]: checked })
                          }
                        />
                      ) : field.type === 'date' ? (
                        <Input
                          type="date"
                          value={customFieldsState[field.name] || ''}
                          onChange={(e) =>
                            setCustomFieldsState({ ...customFieldsState, [field.name]: e.target.value })
                          }
                          className="border rounded-md p-2 mt-1"
                        />
                      ) : (
                        <Input
                          type={field.type === 'number' ? 'number' : 'text'}
                          value={customFieldsState[field.name] || ''}
                          onChange={(e) =>
                            setCustomFieldsState({ ...customFieldsState, [field.name]: e.target.value })
                          }
                          className="border rounded-md p-2 mt-1"
                        />
                      )}

                    </div>
                  ))}

                  {tempCustomFields.map((field) => (
                    <div key={field.id} className="col-span-3 flex gap-2">
                      <Input
                        placeholder="Field Name"
                        value={field.name}
                        onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value)}
                        className="border rounded-md p-2 mt-1"
                      />
                      <Input
                        placeholder="Label"
                        value={field.label}
                        onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value)}
                        className="border rounded-md p-2 mt-1"
                      />
                      <Select
                        value={field.type}
                        onValueChange={(value) => handleTempFieldChange(field.id, 'type', value)}
                      >
                        <SelectTrigger className="border rounded-md p-2 mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="string">String</SelectItem>
                          <SelectItem value="number">Number</SelectItem>
                          <SelectItem value="date">Date</SelectItem>
                          <SelectItem value="dropdown">Dropdown</SelectItem>
                          <SelectItem value="boolean">Boolean</SelectItem>
                        </SelectContent>
                      </Select>
                      {field.type === 'dropdown' && (
                        <Input
                          type="text"
                          value={field.options?.join(',') || ''}
                          onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','))}
                          placeholder="e.g., Option1,Option2"
                          className="border rounded-md p-2 mt-1"
                        />
                      )}
                      <Select
                        value={field.required.toString()}
                        onValueChange={(value) => handleTempFieldChange(field.id, 'required', value === 'true')}
                      >
                        <SelectTrigger className="border rounded-md p-2 mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="false">Optional</SelectItem>
                          <SelectItem value="true">Required</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveCustomField(field.id)}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </Button>
                    </div>
                  ))}
                  <div className="md:col-span-3 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAddCustomField}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" /> Add Custom Field
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCloseForm}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingCustomer ? 'Update Customer' : 'Add Customer'}</Button>
                </DialogFooter>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {/* </div> */}
    </ErrorBoundary>
  );
}