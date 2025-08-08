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
// import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
// import { Calendar } from '@/components/ui/calendar';
// import { FilePenLine, Trash2 } from 'lucide-react';
// import { format } from 'date-fns';
// import { useGetLeadsQuery, useCreateLeadMutation, useUpdateLeadMutation, useDeleteLeadMutation } from '@/services/lead.api';
// import type { Lead } from '@/types/lead'; // ✅ Only works if paths alias "@" is configured in tsconfig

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
//   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean' | 'file';
//   required: boolean;
//   options?: string[];
// }

// interface ApiResponse<T> {
//   success: boolean;
//   message: string;
//   data: T | null;
//   error: string | null;
// }

// const API_BASE_URL = 'http://localhost:5000/api/leads';
// const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=leads';

// export default function Leads() {
//   const { token, subdomain } = useContext(AuthContext);
//   const [customFields, setCustomFields] = useState<CustomField[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [formError, setFormError] = useState<string | null>(null);
//   const [searchTerm, setSearchTerm] = useState<string>('');
//   const [page, setPage] = useState(1);
//   const pageSize = 15;
//   const [editingLead, setEditingLead] = useState<Lead | null>(null);
//   const [showForm, setShowForm] = useState<boolean>(false);

//   // Form States
//   const [fixedFields, setFixedFields] = useState({
//     name: '',
//     email: '',
//     phone: '',
//     status: 'new',
//     source: '',
//     followUpDate: null as Date | null,
//     leadType: '',
//     leadName: '',
//     leadSource: '',
//     referredBy: '',
//     mobile: '',
//     contactPerson: '',
//     nextFollowUp: null as Date | null,
//     assignee: '',
//   });
//   const [customFieldsState, setCustomFieldsState] = useState<Record<string, string | number | boolean | string[]>>({});

//   // RTK Query hooks
//   const { data: leadsData, isLoading, error: fetchError } = useGetLeadsQuery();
//   // const { data, isLoading } = useGetLeadsQuery();
//   const [createLead, { isLoading: isCreating }] = useCreateLeadMutation();
//   const [updateLead, { isLoading: isUpdating }] = useUpdateLeadMutation();
//   const [deleteLead, { isLoading: isDeleting }] = useDeleteLeadMutation();

//   // Fetch custom fields
//   useEffect(() => {
//     const fetchCustomFields = async () => {
//       if (!token) {
//         setError('No authentication token available');
//         return;
//       }
//       try {
//         const response = await fetch(CUSTOM_FIELDS_URL, {
//           headers: { Authorization: `Bearer ${token}`, 'x-tenant-subdomain': subdomain },
//         });
//         if (!response.ok) {
//           const errorData: ApiResponse<never> = await response.json();
//           throw new Error(errorData.message || 'Failed to fetch custom fields');
//         }
//         const customFieldsData: ApiResponse<CustomField[]> = await response.json();
//         setCustomFields(
//           customFieldsData.data?.filter((f) => f && f._id && f.name && f.label) || []
//         );
//         setError(null);
//       } catch (error: any) {
//         console.error('Error fetching custom fields:', error);
//         setError(error.message || 'Failed to load custom fields');
//       }
//     };
//     fetchCustomFields();
//   }, [token, subdomain]);

//   // Set form fields when editing
//   useEffect(() => {
//     if (editingLead) {
//       setFixedFields({
//         name: editingLead.fixedFields.name || '',
//         email: editingLead.fixedFields.email || '',
//         phone: editingLead.fixedFields.phone || '',
//         status: editingLead.fixedFields.status || 'new',
//         source: editingLead.fixedFields.source || '',
//         followUpDate: editingLead.fixedFields.followUpDate
//           ? new Date(editingLead.fixedFields.followUpDate)
//           : null,
//         leadType: editingLead.fixedFields.leadType || '',
//         leadName: editingLead.fixedFields.leadName || '',
//         leadSource: editingLead.fixedFields.leadSource || '',
//         referredBy: editingLead.fixedFields.referredBy || '',
//         mobile: editingLead.fixedFields.mobile || '',
//         contactPerson: editingLead.fixedFields.contactPerson || '',
//         nextFollowUp: editingLead.fixedFields.nextFollowUp
//           ? new Date(editingLead.fixedFields.nextFollowUp)
//           : null,
//         assignee: editingLead.fixedFields.assignee || '',
//       });
//       setCustomFieldsState(editingLead.customFields || {});
//       setShowForm(true);
//     } else {
//       setFixedFields({
//         name: '',
//         email: '',
//         phone: '',
//         status: 'new',
//         source: '',
//         followUpDate: null,
//         leadType: '',
//         leadName: '',
//         leadSource: '',
//         referredBy: '',
//         mobile: '',
//         contactPerson: '',
//         nextFollowUp: null,
//         assignee: '',
//       });
//       setCustomFieldsState({});
//     }
//     setFormError(null);
//   }, [editingLead]);

//   const handleCloseForm = () => {
//     setEditingLead(null);
//     setShowForm(false);
//     setFormError(null);
//   };

//   const handleSubmit = useCallback(
//     async (e: React.FormEvent) => {
//       e.preventDefault();
//       setFormError(null);

//       // Validate required fields
//       if (!fixedFields.name.trim()) {
//         setFormError('Name is required.');
//         return;
//       }
//       if (fixedFields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fixedFields.email)) {
//         setFormError('Invalid email format.');
//         return;
//       }
//       if (fixedFields.mobile && !/^\d{10}$/.test(fixedFields.mobile)) {
//         setFormError('Mobile number must be 10 digits.');
//         return;
//       }
//       if (fixedFields.phone && !/^\d{10}$/.test(fixedFields.phone)) {
//         setFormError('Phone number must be 10 digits.');
//         return;
//       }

//       // Validate custom fields
//       const requiredFields = customFields.filter((field) => field.required);
//       for (const field of requiredFields) {
//         if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
//           setFormError(`${field.label} is required.`);
//           return;
//         }
//       }

//       const payload = {
//         fixedFields: {
//           ...fixedFields,
//           followUpDate: fixedFields.followUpDate ? fixedFields.followUpDate.toISOString() : undefined,
//           nextFollowUp: fixedFields.nextFollowUp ? fixedFields.nextFollowUp.toISOString() : undefined,
//         },
//         customFields: customFieldsState,
//       };

//       try {
//         if (editingLead) {
//           await updateLead({ id: editingLead._id, data: payload }).unwrap();
//           handleCloseForm();
//         } else {
//           await createLead({ data: payload, token, subdomain }).unwrap();
//           handleCloseForm();
//         }
//       } catch (error: any) {
//         console.error('Error saving lead:', error);
//         setFormError(error.data?.message || 'Failed to save lead.');
//       }
//     },
//     [editingLead, fixedFields, customFieldsState, createLead, updateLead, token, subdomain, customFields]
//   );

//   const handleDelete = useCallback(
//     async (id: string) => {
//       if (!window.confirm('Are you sure you want to delete this lead?')) return;
//       try {
//         await deleteLead(id);
//       } catch (error: any) {
//         console.error('Error deleting lead:', error);
//         setError(error.data?.message || 'Failed to delete lead.');
//       }
//     },
//     [deleteLead, token, subdomain]
//   );

//   const handleCustomFieldChange = (
//     fieldName: string,
//     value: string | number | boolean | string[] | Date | null
//   ) => {
//     setCustomFieldsState((prev: any) => ({
//       ...prev,
//       [fieldName]: value instanceof Date ? value.toISOString() : value,
//     }));
//   };

// // const leads: Lead[] = data?.data ?? [];
// // const leads: Lead[] = data?.data ?? [];
// const leads: Lead[] = leadsData?.data ?? [];


// const filteredLeads = useMemo(() => {
//   let result = leads;
//   const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

//   if (lowerCaseSearchTerm) {
//     result = result.filter((lead) => {
//       const name = lead.fixedFields.name?.toLowerCase() || '';
//       const email = lead.fixedFields.email?.toLowerCase() || '';
//       const phone = lead.fixedFields.phone?.toLowerCase() || '';
//       const leadSource = lead.fixedFields.leadSource?.toLowerCase() || '';
//       const mobile = lead.fixedFields.mobile?.toLowerCase() || '';
//       const contactPerson = lead.fixedFields.contactPerson?.toLowerCase() || '';
//       const assignee = lead.fixedFields.assignee?.toLowerCase() || '';
//       const customFieldValues = Object.values(lead.customFields || {})
//         .join(' ')
//         .toLowerCase();

//       return (
//         name.includes(lowerCaseSearchTerm) ||
//         email.includes(lowerCaseSearchTerm) ||
//         phone.includes(lowerCaseSearchTerm) ||
//         leadSource.includes(lowerCaseSearchTerm) ||
//         mobile.includes(lowerCaseSearchTerm) ||
//         contactPerson.includes(lowerCaseSearchTerm) ||
//         assignee.includes(lowerCaseSearchTerm) ||
//         customFieldValues.includes(lowerCaseSearchTerm)
//       );
//     });
//   }

//   result.sort(
//     (a: Lead, b: Lead) =>
//       new Date(b.createdAt ?? '').getTime() - new Date(a.createdAt ?? '').getTime()
//   );

//   return result;
// }, [leads, searchTerm]);


//   const paginatedLeads = useMemo(() => {
//     const startIndex = (page - 1) * pageSize;
//     return filteredLeads.slice(startIndex, startIndex + pageSize);
//   }, [filteredLeads, page, pageSize]);

//   const totalPages = useMemo(() => Math.ceil(filteredLeads.length / pageSize), [filteredLeads, pageSize]);

//   const columns: ColumnDef<Lead>[] = useMemo(
//     () => [
//       {
//         accessorKey: 'fixedFields.name',
//         header: 'Name',
//         cell: ({ row }) => row.original.fixedFields.name || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.email',
//         header: 'Email',
//         cell: ({ row }) => row.original.fixedFields.email || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.mobile',
//         header: 'Mobile',
//         cell: ({ row }) => row.original.fixedFields.mobile || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.status',
//         header: 'Status',
//         cell: ({ row }) => row.original.fixedFields.status || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.leadSource',
//         header: 'Lead Source',
//         cell: ({ row }) => row.original.fixedFields.leadSource || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.nextFollowUp',
//         header: 'Next Follow-Up',
//         cell: ({ row }) =>
//           row.original.fixedFields.nextFollowUp
//             ? format(new Date(row.original.fixedFields.nextFollowUp), 'MMM d, yyyy')
//             : 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.assignee',
//         header: 'Assignee',
//         cell: ({ row }) => row.original.fixedFields.assignee || 'N/A',
//       },
//       {
//         id: 'actions',
//         header: 'Actions',
//         cell: ({ row }) => (
//           <div className="flex gap-2">
//             <Button variant="outline" size="sm" onClick={() => setEditingLead(row.original)}>
//               <FilePenLine className="h-4 w-4" />
//             </Button>
//             <Button variant="outline" size="sm" onClick={() => handleDelete(row.original._id)}>
//               <Trash2 className="h-4 w-4" />
//             </Button>
//           </div>
//         ),
//       },
//     ],
//     [handleDelete]
//   );

//   const table = useReactTable({
//     data: paginatedLeads,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   const inputStyle =
//     'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
//   const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

//   return (
//     <ErrorBoundary>
//       <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
//         <header className="flex justify-between items-center mb-8 pb-4 border-b">
//           <h1 className="text-2xl font-bold text-gray-800">Leads Management</h1>
//         </header>
//         <div className="max-w-full mx-auto">
//           {error && <div className="text-red-500 mb-4">{error}</div>}
//           {fetchError && <div className="text-red-500 mb-4">{(fetchError as any).data?.message || 'Failed to fetch leads'}</div>}
//           {isLoading && <div className="text-gray-500 mb-4">Loading...</div>}
//           {!isLoading && (
//             <>
//               <div className="mb-8 flex flex-wrap gap-4 items-end">
//                 <div className="flex-1 min-w-[200px]">
//                   <label htmlFor="search" className={labelStyle}>
//                     Search Leads
//                   </label>
//                   <Input
//                     id="search"
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     placeholder="Search by name, email, mobile, source, etc..."
//                     className={inputStyle}
//                   />
//                 </div>
//                 <div className="flex gap-2">
//                   <Button variant="outline" onClick={() => setSearchTerm('')}>
//                     Clear Search
//                   </Button>
//                   <Button
//                     onClick={() => {
//                       setEditingLead(null);
//                       setShowForm(true);
//                     }}
//                   >
//                     Add New Lead
//                   </Button>
//                 </div>
//               </div>

//               <div className="rounded-md border overflow-x-auto">
//                 <Table>
//                   <TableHeader>
//                     {table.getHeaderGroups().map((headerGroup) => (
//                       <TableRow key={headerGroup.id}>
//                         {headerGroup.headers.map((header) => (
//                           <TableHead key={header.id}>
//                             {header.isPlaceholder
//                               ? null
//                               : flexRender(header.column.columnDef.header, header.getContext())}
//                           </TableHead>
//                         ))}
//                       </TableRow>
//                     ))}
//                   </TableHeader>
//                   <TableBody>
//                     {table.getRowModel().rows.length ? (
//                       table.getRowModel().rows.map((row) => (
//                         <TableRow key={row.id}>
//                           {row.getVisibleCells().map((cell) => (
//                             <TableCell key={cell.id}>
//                               {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                             </TableCell>
//                           ))}
//                         </TableRow>
//                       ))
//                     ) : (
//                       <TableCell colSpan={columns.length} className="h-24 text-center">
//                         {typeof error === 'string'
//                           ? error
//                           : typeof fetchError === 'string'
//                             ? fetchError
//                             : 'No leads found!'}
//                       </TableCell>

//                     )}
//                   </TableBody>
//                 </Table>
//               </div>
//               {totalPages > 1 && (
//                 <div className="flex justify-between items-center mt-4">
//                   <Button
//                     variant="outline"
//                     onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
//                     disabled={page === 1}
//                   >
//                     Previous
//                   </Button>
//                   <div className="flex gap-2">
//                     {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
//                       <Button
//                         key={pageNum}
//                         variant={page === pageNum ? 'default' : 'outline'}
//                         onClick={() => setPage(pageNum)}
//                       >
//                         {pageNum}
//                       </Button>
//                     ))}
//                   </div>
//                   <Button
//                     variant="outline"
//                     onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
//                     disabled={page === totalPages}
//                   >
//                     Next
//                   </Button>
//                 </div>
//               )}
//             </>
//           )}

//           {/* Lead Form Dialog */}
//           <Dialog open={showForm} onOpenChange={setShowForm}>
//             <DialogContent className="sm:max-w-[800px]">
//               <DialogHeader>
//                 <DialogTitle>{editingLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle>
//                 <DialogDescription>
//                   {editingLead
//                     ? 'Update the lead details below.'
//                     : 'Fill in the details to add a new lead.'}
//                 </DialogDescription>
//               </DialogHeader>
//               <div className="overflow-y-auto max-h-[70vh] pr-2">
//                 {formError && <div className="text-red-500 mb-4">{formError}</div>}
//                 <form onSubmit={handleSubmit} className="space-y-6">
//                   <div className="grid gap-6 mb-4 sm:grid-cols-2 md:grid-cols-3">
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="name" className={labelStyle}>
//                         Name <span className="text-red-500">*</span>
//                       </label>
//                       <Input
//                         id="name"
//                         value={fixedFields.name}
//                         onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
//                         placeholder="e.g., John Smith"
//                         className={inputStyle}
//                         required
//                       />
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="email" className={labelStyle}>
//                         Email
//                       </label>
//                       <Input
//                         id="email"
//                         type="email"
//                         value={fixedFields.email}
//                         onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
//                         placeholder="e.g., example@example.com"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="mobile" className={labelStyle}>
//                         Mobile Number
//                       </label>
//                       <div className="flex">
//                         <Button
//                           type="button"
//                           className="rounded-r-none bg-gray-200 text-black border border-r-0"
//                         >
//                           +91
//                         </Button>
//                         <Input
//                           id="mobile"
//                           type="text"
//                           className="rounded-l-none"
//                           value={fixedFields.mobile}
//                           onChange={(e) => setFixedFields({ ...fixedFields, mobile: e.target.value })}
//                           placeholder="e.g., 99xxxxxxxx"
//                         />
//                       </div>
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="phone" className={labelStyle}>
//                         Phone Number
//                       </label>
//                       <Input
//                         id="phone"
//                         type="text"
//                         value={fixedFields.phone}
//                         onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
//                         placeholder="e.g., 99xxxxxxxx"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="status" className={labelStyle}>
//                         Status
//                       </label>
//                       <Select
//                         value={fixedFields.status}
//                         onValueChange={(val: any) => setFixedFields({ ...fixedFields, status: val })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue placeholder="Select status" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="new">New</SelectItem>
//                           <SelectItem value="contacted">Contacted</SelectItem>
//                           <SelectItem value="qualified">Qualified</SelectItem>
//                           <SelectItem value="lost">Lost</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="leadSource" className={labelStyle}>
//                         Lead Source
//                       </label>
//                       <Select
//                         value={fixedFields.leadSource}
//                         onValueChange={(val: any) => setFixedFields({ ...fixedFields, leadSource: val })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue placeholder="Select lead source" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="personal">Personal Meeting</SelectItem>
//                           <SelectItem value="adwords">Adwords</SelectItem>
//                           <SelectItem value="google">Google</SelectItem>
//                           <SelectItem value="website">Website</SelectItem>
//                           <SelectItem value="referral">Referral</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="leadType" className={labelStyle}>
//                         Lead Type
//                       </label>
//                       <Select
//                         value={fixedFields.leadType}
//                         onValueChange={(val: any) => setFixedFields({ ...fixedFields, leadType: val })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue placeholder="Select lead type" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="dealer">Dealer</SelectItem>
//                           <SelectItem value="end-user">End User</SelectItem>
//                           <SelectItem value="corporate">Corporate User</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="leadName" className={labelStyle}>
//                         Lead Name
//                       </label>
//                       <Input
//                         id="leadName"
//                         value={fixedFields.leadName}
//                         onChange={(e) => setFixedFields({ ...fixedFields, leadName: e.target.value })}
//                         placeholder="e.g., John Smith"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="referredBy" className={labelStyle}>
//                         Referred By
//                       </label>
//                       <Input
//                         id="referredBy"
//                         value={fixedFields.referredBy}
//                         onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
//                         placeholder="e.g., Customer Name"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="contactPerson" className={labelStyle}>
//                         Contact Person
//                       </label>
//                       <Input
//                         id="contactPerson"
//                         value={fixedFields.contactPerson}
//                         onChange={(e) => setFixedFields({ ...fixedFields, contactPerson: e.target.value })}
//                         placeholder="e.g., Jane Doe"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="nextFollowUp" className={labelStyle}>
//                         Next Follow-Up
//                       </label>
//                       <Popover>
//                         <PopoverTrigger asChild>
//                           <Button
//                             variant="outline"
//                             className={`${inputStyle} justify-start text-left font-normal`}
//                           >
//                             {fixedFields.nextFollowUp
//                               ? format(fixedFields.nextFollowUp, 'MMM d, yyyy')
//                               : 'Select date'}
//                           </Button>
//                         </PopoverTrigger>
//                         <PopoverContent className="w-auto p-0" align="start">
//                           <Calendar
//                             mode="single"
//                             selected={fixedFields.nextFollowUp || undefined}
//                             onSelect={(date) => setFixedFields({ ...fixedFields, nextFollowUp: date || null })}
//                           />
//                         </PopoverContent>
//                       </Popover>
//                     </div>
//                     <div className="flex flex-col space-y-1">
//                       <label htmlFor="assignee" className={labelStyle}>
//                         Assignee
//                       </label>
//                       <Select
//                         value={fixedFields.assignee}
//                         onValueChange={(val: any) => setFixedFields({ ...fixedFields, assignee: val })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue placeholder="Select assignee" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="admin">Admin</SelectItem>
//                           <SelectItem value="manager">Manager</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     {customFields.map((field) => (
//                       <div key={field._id} className="flex flex-col space-y-1">
//                         <label htmlFor={`custom-${field.name}`} className={labelStyle}>
//                           {field.label} {field.required && <span className="text-red-500">*</span>}
//                         </label>
//                         {field.type === 'string' && (
//                           <Input
//                             type="text"
//                             id={`custom-${field.name}`}
//                             value={customFieldsState[field.name] as string | undefined || ''}
//                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                             placeholder={`Enter ${field.label}`}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'number' && (
//                           <Input
//                             type="number"
//                             id={`custom-${field.name}`}
//                             value={customFieldsState[field.name] as number | undefined || ''}
//                             onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
//                             placeholder={`Enter ${field.label}`}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'date' && (
//                           <Popover>
//                             <PopoverTrigger asChild>
//                               <Button
//                                 variant="outline"
//                                 className={`${inputStyle} justify-start text-left font-normal`}
//                               >
//                                 {customFieldsState[field.name]
//                                   ? format(new Date(customFieldsState[field.name] as string), 'MMM d, yyyy')
//                                   : `Select ${field.label}`}
//                               </Button>
//                             </PopoverTrigger>
//                             <PopoverContent className="w-auto p-0" align="start">
//                               <Calendar
//                                 mode="single"
//                                 selected={
//                                   customFieldsState[field.name]
//                                     ? new Date(customFieldsState[field.name] as string)
//                                     : undefined
//                                 }
//                                 onSelect={(date) => handleCustomFieldChange(field.name, date || null)}
//                               />
//                             </PopoverContent>
//                           </Popover>
//                         )}
//                         {field.type === 'dropdown' && field.options && (
//                           <Select
//                             value={customFieldsState[field.name] as string | undefined || ''}
//                             onValueChange={(value: any) => handleCustomFieldChange(field.name, value)}
//                             required={field.required}
//                           >
//                             <SelectTrigger className={inputStyle}>
//                               <SelectValue placeholder={`Select ${field.label}`} />
//                             </SelectTrigger>
//                             <SelectContent>
//                               {field.options.map((opt) => (
//                                 <SelectItem key={opt} value={opt}>
//                                   {opt}
//                                 </SelectItem>
//                               ))}
//                             </SelectContent>
//                           </Select>
//                         )}
//                         {field.type === 'boolean' && (
//                           <Select
//                             value={customFieldsState[field.name]?.toString() || 'false'}
//                             onValueChange={(value: any) => handleCustomFieldChange(field.name, value === 'true')}
//                             required={field.required}
//                           >
//                             <SelectTrigger className={inputStyle}>
//                               <SelectValue />
//                             </SelectTrigger>
//                             <SelectContent>
//                               <SelectItem value="true">Yes</SelectItem>
//                               <SelectItem value="false">No</SelectItem>
//                             </SelectContent>
//                           </Select>
//                         )}
//                         {field.type === 'file' && (
//                           <Input
//                             type="text"
//                             id={`custom-${field.name}`}
//                             value={customFieldsState[field.name] as string | undefined || ''}
//                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                             placeholder={`Enter file path for ${field.label}`}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                   <DialogFooter>
//                     <Button type="button" variant="outline" onClick={handleCloseForm}>
//                       Cancel
//                     </Button>
//                     <Button type="submit" disabled={isCreating || isUpdating}>
//                       {isCreating || isUpdating ? 'Submitting...' : editingLead ? 'Update Lead' : 'Add Lead'}
//                     </Button>
//                   </DialogFooter>
//                 </form>
//               </div>
//             </DialogContent>
//           </Dialog>
//         </div>
//       </div>
//     </ErrorBoundary>
//   );
// }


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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { FilePenLine, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useGetLeadsQuery, useCreateLeadMutation, useUpdateLeadMutation, useDeleteLeadMutation } from '@/services/lead.api';
import type { Lead } from '@/types/lead';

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
  type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean' | 'file';
  required: boolean;
  options?: string[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error: string | null;
}

const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=leads';

export default function LeadsPage() {
  const { token, subdomain } = useContext(AuthContext);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [leadSourceFilter, setLeadSourceFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Form States
  const [fixedFields, setFixedFields] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'new' as 'new' | 'contacted' | 'qualified' | 'lost',
    source: '',
    followUpDate: null as Date | null,
    leadType: '',
    leadName: '',
    leadSource: '',
    referredBy: '',
    mobile: '',
    contactPerson: '',
    nextFollowUp: null as Date | null,
    assignee: '',
  });
  const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});

  // Dynamic options (fetched or hardcoded based on backend response)
  const [leadTypes] = useState<string[]>(['dealer', 'end-user', 'corporate', 'individual']);
  const [leadSources] = useState<string[]>(['personal', 'adwords', 'google', 'website', 'referral', 'web']);
  const [assignees] = useState<string[]>(['admin', 'manager', 'salesperson1', '687e2536111d7b2f36881d71']);

  // RTK Query hooks
  const { data: leadsData, isLoading, error: fetchError } = useGetLeadsQuery({ token, subdomain });
  const [createLead, { isLoading: isCreating }] = useCreateLeadMutation();
  const [updateLead, { isLoading: isUpdating }] = useUpdateLeadMutation();
  const [deleteLead, { isLoading: isDeleting }] = useDeleteLeadMutation();

  // Fetch custom fields
  useEffect(() => {
    const fetchCustomFields = async () => {
      if (!token || !subdomain) {
        setError('Authentication token or subdomain missing');
        return;
      }
      try {
        const response = await fetch(CUSTOM_FIELDS_URL, {
          headers: { Authorization: `Bearer ${token}`, 'x-tenant-subdomain': subdomain },
        });
        if (!response.ok) {
          const errorData: ApiResponse<never> = await response.json();
          throw new Error(errorData.message || 'Failed to fetch custom fields');
        }
        const customFieldsData: ApiResponse<CustomField[]> = await response.json();
        setCustomFields(
          customFieldsData.data?.filter((f) => f && f._id && f.name && f.label) || []
        );
        setError(null);
      } catch (error: any) {
        console.error('Error fetching custom fields:', error);
        setError(error.message || 'Failed to load custom fields');
      }
    };
    fetchCustomFields();
  }, [token, subdomain]);

  // Set form fields when editing
  useEffect(() => {
    if (editingLead) {
      setFixedFields({
        name: editingLead.fixedFields.name || '',
        email: editingLead.fixedFields.email || '',
        phone: editingLead.fixedFields.phone || '',
        status: editingLead.fixedFields.status || 'new',
        source: editingLead.fixedFields.source || '',
        followUpDate: editingLead.fixedFields.followUpDate
          ? new Date(editingLead.fixedFields.followUpDate)
          : null,
        leadType: editingLead.fixedFields.leadType || '',
        leadName: editingLead.fixedFields.leadName || '',
        leadSource: editingLead.fixedFields.leadSource || '',
        referredBy: editingLead.fixedFields.referredBy || '',
        mobile: editingLead.fixedFields.mobile || '',
        contactPerson: editingLead.fixedFields.contactPerson || '',
        nextFollowUp: editingLead.fixedFields.nextFollowUp
          ? new Date(editingLead.fixedFields.nextFollowUp)
          : null,
        assignee: editingLead.fixedFields.assignee || '',
      });
      setCustomFieldsState(editingLead.customFields || {});
      setShowForm(true);
    } else {
      setFixedFields({
        name: '',
        email: '',
        phone: '',
        status: 'new',
        source: '',
        followUpDate: null,
        leadType: '',
        leadName: '',
        leadSource: '',
        referredBy: '',
        mobile: '',
        contactPerson: '',
        nextFollowUp: null,
        assignee: '',
      });
      setCustomFieldsState({});
    }
    setFormError(null);
  }, [editingLead]);

  const handleCloseForm = () => {
    setEditingLead(null);
    setShowForm(false);
    setFormError(null);
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);

      // Validate required fields
      if (!fixedFields.name.trim()) {
        setFormError('Name is required.');
        return;
      }
      if (fixedFields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fixedFields.email)) {
        setFormError('Invalid email format.');
        return;
      }
      if (fixedFields.mobile && !/^\d{10}$/.test(fixedFields.mobile)) {
        setFormError('Mobile number must be 10 digits.');
        return;
      }
      if (fixedFields.phone && !/^\d{10}$/.test(fixedFields.phone)) {
        setFormError('Phone number must be 10 digits.');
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
        fixedFields: {
          ...fixedFields,
          followUpDate: fixedFields.followUpDate ? fixedFields.followUpDate.toISOString() : undefined,
          nextFollowUp: fixedFields.nextFollowUp ? fixedFields.nextFollowUp.toISOString() : undefined,
        },
        customFields: customFieldsState,
      };

      try {
        if (editingLead) {
          await updateLead({ id: editingLead._id, data: payload, token, subdomain }).unwrap();
        } else {
          await createLead({ data: payload, token, subdomain }).unwrap();
        }
        handleCloseForm();
      } catch (error: any) {
        console.error('Error saving lead:', error);
        setFormError(error.data?.message || 'Failed to save lead.');
      }
    },
    [editingLead, fixedFields, customFieldsState, createLead, updateLead, token, subdomain, customFields]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!window.confirm('Are you sure you want to delete this lead?')) return;
      try {
        await deleteLead({ id, token, subdomain }).unwrap();
      } catch (error: any) {
        console.error('Error deleting lead:', error);
        setError(error.data?.message || 'Failed to delete lead.');
      }
    },
    [deleteLead, token, subdomain]
  );

  const handleCustomFieldChange = (
    fieldName: string,
    value: string | number | boolean | string[] | Date | null
  ) => {
    setCustomFieldsState((prev) => ({
      ...prev,
      [fieldName]: value instanceof Date ? value.toISOString() : value,
    }));
  };

  const leads = leadsData?.data || [];

  const filteredLeads = useMemo(() => {
    let result = leads;
    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

    if (lowerCaseSearchTerm) {
      result = result.filter((lead) => {
        const name = lead.fixedFields.name?.toLowerCase() || '';
        const email = lead.fixedFields.email?.toLowerCase() || '';
        const phone = lead.fixedFields.phone?.toLowerCase() || '';
        const leadSource = lead.fixedFields.leadSource?.toLowerCase() || '';
        const mobile = lead.fixedFields.mobile?.toLowerCase() || '';
        const contactPerson = lead.fixedFields.contactPerson?.toLowerCase() || '';
        const assignee = lead.fixedFields.assignee?.toLowerCase() || '';
        const customFieldValues = Object.values(lead.customFields || {})
          .join(' ')
          .toLowerCase();
        return (
          name.includes(lowerCaseSearchTerm) ||
          email.includes(lowerCaseSearchTerm) ||
          phone.includes(lowerCaseSearchTerm) ||
          leadSource.includes(lowerCaseSearchTerm) ||
          mobile.includes(lowerCaseSearchTerm) ||
          contactPerson.includes(lowerCaseSearchTerm) ||
          assignee.includes(lowerCaseSearchTerm) ||
          customFieldValues.includes(lowerCaseSearchTerm)
        );
      });
    }

    if (statusFilter !== 'all') {
      result = result.filter((lead) => lead.fixedFields.status === statusFilter);
    }
    if (leadSourceFilter !== 'all') {
      result = result.filter((lead) => lead.fixedFields.leadSource === leadSourceFilter);
    }
    if (assigneeFilter !== 'all') {
      result = result.filter((lead) => lead.fixedFields.assignee === assigneeFilter);
    }

    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [leads, searchTerm, statusFilter, leadSourceFilter, assigneeFilter]);

  const paginatedLeads = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredLeads.slice(startIndex, startIndex + pageSize);
  }, [filteredLeads, page, pageSize]);

  const totalPages = useMemo(() => Math.ceil(filteredLeads.length / pageSize), [filteredLeads, pageSize]);

  const columns: ColumnDef<Lead>[] = useMemo(
    () => [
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
        accessorKey: 'fixedFields.mobile',
        header: 'Mobile',
        cell: ({ row }) => row.original.fixedFields.mobile || 'N/A',
      },
      {
        accessorKey: 'fixedFields.status',
        header: 'Status',
        cell: ({ row }) => row.original.fixedFields.status || 'N/A',
      },
      {
        accessorKey: 'fixedFields.leadSource',
        header: 'Lead Source',
        cell: ({ row }) => row.original.fixedFields.leadSource || 'N/A',
      },
      {
        accessorKey: 'fixedFields.nextFollowUp',
        header: 'Next Follow-Up',
        cell: ({ row }) =>
          row.original.fixedFields.nextFollowUp
            ? format(new Date(row.original.fixedFields.nextFollowUp), 'MMM d, yyyy')
            : 'N/A',
      },
      {
        accessorKey: 'fixedFields.assignee',
        header: 'Assignee',
        cell: ({ row }) => row.original.fixedFields.assignee || 'N/A',
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditingLead(row.original)}>
              <FilePenLine className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(row.original._id)}
              disabled={isDeleting}
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            </Button>
          </div>
        ),
      },
    ],
    [handleDelete, isDeleting]
  );

  const table = useReactTable({
    data: paginatedLeads,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const inputStyle =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
  const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
        <header className="flex justify-between items-center mb-8 pb-4 border-b">
          <h1 className="text-2xl font-bold text-gray-800">Leads Management</h1>
        </header>
        <div className="max-w-full mx-auto">
          {error && <div className="text-red-500 mb-4">{error}</div>}
          {fetchError && (
            <div className="text-red-500 mb-4">
              {(fetchError as any).data?.message || 'Failed to fetch leads'}
            </div>
          )}
          {isLoading && (
            <div className="text-gray-500 mb-4 flex items-center">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading...
            </div>
          )}
          {!isLoading && (
            <>
              <div className="mb-8 flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="search" className={labelStyle}>
                    Search Leads
                  </label>
                  <Input
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, email, mobile, source, etc..."
                    className={inputStyle}
                  />
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label htmlFor="statusFilter" className={labelStyle}>
                    Status
                  </label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className={inputStyle}>
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label htmlFor="leadSourceFilter" className={labelStyle}>
                    Lead Source
                  </label>
                  <Select value={leadSourceFilter} onValueChange={setLeadSourceFilter}>
                    <SelectTrigger className={inputStyle}>
                      <SelectValue placeholder="All Sources" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sources</SelectItem>
                      {leadSources.map((source) => (
                        <SelectItem key={source} value={source}>
                          {source.charAt(0).toUpperCase() + source.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label htmlFor="assigneeFilter" className={labelStyle}>
                    Assignee
                  </label>
                  <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                    <SelectTrigger className={inputStyle}>
                      <SelectValue placeholder="All Assignees" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Assignees</SelectItem>
                      {assignees.map((assignee) => (
                        <SelectItem key={assignee} value={assignee}>
                          {assignee}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                      setLeadSourceFilter('all');
                      setAssigneeFilter('all');
                    }}
                  >
                    Clear Filters
                  </Button>
                  <Button
                    onClick={() => {
                      setEditingLead(null);
                      setShowForm(true);
                    }}
                  >
                    Add New Lead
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
                          {error || (fetchError as any)?.data?.message || 'No leads found!'}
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
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <Button
                        key={pageNum}
                        variant={page === pageNum ? 'default' : 'outline'}
                        onClick={() => setPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Lead Form Dialog */}
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogContent className="sm:max-w-[800px]">
              <DialogHeader>
                <DialogTitle>{editingLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle>
                <DialogDescription>
                  {editingLead
                    ? 'Update the lead details below.'
                    : 'Fill in the details to add a new lead.'}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[70vh] pr-2">
                {formError && <div className="text-red-500 mb-4">{formError}</div>}
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-6 mb-4 sm:grid-cols-2 md:grid-cols-3">
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="name" className={labelStyle}>
                        Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="name"
                        value={fixedFields.name}
                        onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
                        placeholder="e.g., John Smith"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="email" className={labelStyle}>
                        Email
                      </label>
                      <Input
                        id="email"
                        type="email"
                        value={fixedFields.email}
                        onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
                        placeholder="e.g., example@example.com"
                        className={inputStyle}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="mobile" className={labelStyle}>
                        Mobile Number
                      </label>
                      <div className="flex">
                        <Button
                          type="button"
                          className="rounded-r-none bg-gray-200 text-black border border-r-0"
                        >
                          +91
                        </Button>
                        <Input
                          id="mobile"
                          type="text"
                          className="rounded-l-none"
                          value={fixedFields.mobile}
                          onChange={(e) => setFixedFields({ ...fixedFields, mobile: e.target.value })}
                          placeholder="e.g., 99xxxxxxxx"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="phone" className={labelStyle}>
                        Phone Number
                      </label>
                      <Input
                        id="phone"
                        type="text"
                        value={fixedFields.phone}
                        onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
                        placeholder="e.g., 99xxxxxxxx"
                        className={inputStyle}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="status" className={labelStyle}>
                        Status
                      </label>
                      <Select
                        value={fixedFields.status}
                        onValueChange={(val) => setFixedFields({ ...fixedFields, status: val })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="contacted">Contacted</SelectItem>
                          <SelectItem value="qualified">Qualified</SelectItem>
                          <SelectItem value="lost">Lost</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="source" className={labelStyle}>
                        Source
                      </label>
                      <Select
                        value={fixedFields.source}
                        onValueChange={(val) => setFixedFields({ ...fixedFields, source: val })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue placeholder="Select source" />
                        </SelectTrigger>
                        <SelectContent>
                          {leadSources.map((source) => (
                            <SelectItem key={source} value={source}>
                              {source.charAt(0).toUpperCase() + source.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="leadType" className={labelStyle}>
                        Lead Type
                      </label>
                      <Select
                        value={fixedFields.leadType}
                        onValueChange={(val) => setFixedFields({ ...fixedFields, leadType: val })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue placeholder="Select lead type" />
                        </SelectTrigger>
                        <SelectContent>
                          {leadTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="leadName" className={labelStyle}>
                        Lead Name
                      </label>
                      <Input
                        id="leadName"
                        value={fixedFields.leadName}
                        onChange={(e) => setFixedFields({ ...fixedFields, leadName: e.target.value })}
                        placeholder="e.g., John Smith"
                        className={inputStyle}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="referredBy" className={labelStyle}>
                        Referred By
                      </label>
                      <Input
                        id="referredBy"
                        value={fixedFields.referredBy}
                        onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
                        placeholder="e.g., Customer Name"
                        className={inputStyle}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="contactPerson" className={labelStyle}>
                        Contact Person
                      </label>
                      <Input
                        id="contactPerson"
                        value={fixedFields.contactPerson}
                        onChange={(e) => setFixedFields({ ...fixedFields, contactPerson: e.target.value })}
                        placeholder="e.g., Jane Doe"
                        className={inputStyle}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="nextFollowUp" className={labelStyle}>
                        Next Follow-Up
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={`${inputStyle} justify-start text-left font-normal`}
                          >
                            {fixedFields.nextFollowUp
                              ? format(fixedFields.nextFollowUp, 'MMM d, yyyy')
                              : 'Select date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={fixedFields.nextFollowUp || undefined}
                            onSelect={(date) => setFixedFields({ ...fixedFields, nextFollowUp: date || null })}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label htmlFor="assignee" className={labelStyle}>
                        Assignee
                      </label>
                      <Select
                        value={fixedFields.assignee}
                        onValueChange={(val) => setFixedFields({ ...fixedFields, assignee: val })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue placeholder="Select assignee" />
                        </SelectTrigger>
                        <SelectContent>
                          {assignees.map((assignee) => (
                            <SelectItem key={assignee} value={assignee}>
                              {assignee}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {customFields.map((field) => (
                      <div key={field._id} className="flex flex-col space-y-1">
                        <label htmlFor={`custom-${field.name}`} className={labelStyle}>
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {field.type === 'string' && (
                          <Input
                            type="text"
                            id={`custom-${field.name}`}
                            value={(customFieldsState[field.name] as string | undefined) || ''}
                            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'number' && (
                          <Input
                            type="number"
                            id={`custom-${field.name}`}
                            value={(customFieldsState[field.name] as number | undefined) || ''}
                            onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'date' && (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={`${inputStyle} justify-start text-left font-normal`}
                              >
                                {customFieldsState[field.name]
                                  ? format(new Date(customFieldsState[field.name] as string), 'MMM d, yyyy')
                                  : `Select ${field.label}`}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={
                                  customFieldsState[field.name]
                                    ? new Date(customFieldsState[field.name] as string)
                                    : undefined
                                }
                                onSelect={(date) => handleCustomFieldChange(field.name, date || null)}
                              />
                            </PopoverContent>
                          </Popover>
                        )}
                        {field.type === 'dropdown' && field.options && (
                          <Select
                            value={(customFieldsState[field.name] as string | undefined) || ''}
                            onValueChange={(value) => handleCustomFieldChange(field.name, value)}
                            required={field.required}
                          >
                            <SelectTrigger className={inputStyle}>
                              <SelectValue placeholder={`Select ${field.label}`} />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options.map((opt) => (
                                <SelectItem key={opt} value={opt}>
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        {field.type === 'boolean' && (
                          <Select
                            value={customFieldsState[field.name]?.toString() || 'false'}
                            onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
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
                        {field.type === 'file' && (
                          <Input
                            type="text"
                            id={`custom-${field.name}`}
                            value={(customFieldsState[field.name] as string | undefined) || ''}
                            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                            placeholder={`Enter file path for ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleCloseForm}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isCreating || isUpdating}>
                      {isCreating || isUpdating ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : null}
                      {isCreating || isUpdating ? 'Submitting...' : editingLead ? 'Update Lead' : 'Add Lead'}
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