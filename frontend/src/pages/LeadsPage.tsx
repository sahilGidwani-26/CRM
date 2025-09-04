// // // import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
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
// // // import {
// // //   Select,
// // //   SelectContent,
// // //   SelectItem,
// // //   SelectTrigger,
// // //   SelectValue,
// // // } from '@/components/ui/select';
// // // import {
// // //   Dialog,
// // //   DialogContent,
// // //   DialogHeader,
// // //   DialogTitle,
// // //   DialogDescription,
// // //   DialogFooter,
// // // } from '@/components/ui/dialog';
// // // import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
// // // import { Calendar } from '@/components/ui/calendar';
// // // import { FilePenLine, Loader2 } from 'lucide-react';
// // // import { format } from 'date-fns';
// // // import { useGetLeadsQuery, useCreateLeadMutation, useUpdateLeadMutation } from '@/services/lead.api';
// // // import type { Lead } from '@/types/lead';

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

// // // // Define interfaces
// // // interface CustomField {
// // //   _id: string;
// // //   name: string;
// // //   label: string;
// // //   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean' | 'file';
// // //   required: boolean;
// // //   options?: string[];
// // // }

// // // interface ApiResponse<T> {
// // //   success: boolean;
// // //   message: string;
// // //   data: T;
// // //   error: string | null;
// // // }

// // // const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=leads';

// // // export default function LeadsPage() {
// // //   const { token } = useContext(AuthContext);
// // //   // console.log("From Leads Page", tenant)
// // //   const [customFields, setCustomFields] = useState<CustomField[]>([]);
// // //   const [error, setError] = useState<string | null>(null);
// // //   const [formError, setFormError] = useState<string | null>(null);
// // //   const [searchTerm, setSearchTerm] = useState<string>('');
// // //   const [statusFilter, setStatusFilter] = useState<string>('all');
// // //   const [leadSourceFilter, setLeadSourceFilter] = useState<string>('all');
// // //   const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
// // //   const [page, setPage] = useState(1);
// // //   const pageSize = 15;
// // //   const [editingLead, setEditingLead] = useState<Lead | null>(null);
// // //   const [showForm, setShowForm] = useState<boolean>(false);

// // //   // Form States
// // //   const [fixedFields, setFixedFields] = useState({
// // //     name: '',
// // //     email: '',
// // //     phone: '',
// // //     status: 'new' as 'new' | 'contacted' | 'qualified' | 'lost',
// // //     source: '',
// // //     followUpDate: null as Date | null,
// // //     leadType: '',
// // //     leadSource: '',
// // //     referredBy: '',
// // //     nextFollowUp: null as Date | null,
// // //     assignee: '',
// // //   });
// // //   const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});

// // //   // Dynamic options (fetched or hardcoded based on backend response)
// // //   const [leadTypes] = useState<string[]>(['dealer', 'end-user', 'corporate', 'individual']);
// // //   const [leadSources] = useState<string[]>(['personal', 'adwords', 'google', 'website', 'referral', 'web']);
// // //   const [assignees] = useState<string[]>(['admin', 'manager', 'salesperson1', '687e2536111d7b2f36881d71']);

// // //   // RTK Query hooks
// // //   const { data: leadsData, isLoading, error: fetchError } = useGetLeadsQuery({ token });
// // //   const [createLead, { isLoading: isCreating }] = useCreateLeadMutation();
// // //   const [updateLead, { isLoading: isUpdating }] = useUpdateLeadMutation();

// // //   // Fetch custom fields
// // //   useEffect(() => {
// // //     const fetchCustomFields = async () => {
// // //       if (!token) {
// // //         setError('Authentication token missing');
// // //         return;
// // //       }
// // //       try {
// // //         const response = await fetch(CUSTOM_FIELDS_URL, {
// // //           headers: { Authorization: `Bearer ${token}` },
// // //         });
// // //         if (!response.ok) {
// // //           const errorData: ApiResponse<never> = await response.json();
// // //           throw new Error(errorData.message || 'Failed to fetch custom fields');
// // //         }
// // //         const customFieldsData: ApiResponse<CustomField[]> = await response.json();
// // //         setCustomFields(
// // //           customFieldsData.data?.filter((f) => f && f._id && f.name && f.label) || []
// // //         );
// // //         setError(null);
// // //       } catch (error: any) {
// // //         console.error('Error fetching custom fields:', error);
// // //         setError(error.message || 'Failed to load custom fields');
// // //       }
// // //     };
// // //     fetchCustomFields();
// // //   }, [token]);

// // //   // Set form fields when editing
// // //   useEffect(() => {
// // //     if (editingLead) {
// // //       setFixedFields({
// // //         name: editingLead.fixedFields.name || '',
// // //         email: editingLead.fixedFields.email || '',
// // //         phone: editingLead.fixedFields.phone || '',
// // //         status: editingLead.fixedFields.status || 'new',
// // //         source: editingLead.fixedFields.source || '',
// // //         followUpDate: editingLead.fixedFields.followUpDate
// // //           ? new Date(editingLead.fixedFields.followUpDate)
// // //           : null,
// // //         leadType: editingLead.fixedFields.leadType || '',
// // //         leadSource: editingLead.fixedFields.leadSource || '',
// // //         referredBy: editingLead.fixedFields.referredBy || '',
// // //         nextFollowUp: editingLead.fixedFields.nextFollowUp
// // //           ? new Date(editingLead.fixedFields.nextFollowUp)
// // //           : null,
// // //         assignee: editingLead.fixedFields.assignee || '',
// // //       });
// // //       setCustomFieldsState(editingLead.customFields || {});
// // //       setShowForm(true);
// // //     } else {
// // //       setFixedFields({
// // //         name: '',
// // //         email: '',
// // //         phone: '',
// // //         status: 'new',
// // //         source: '',
// // //         followUpDate: null,
// // //         leadType: '',
// // //         leadSource: '',
// // //         referredBy: '',
// // //         nextFollowUp: null,
// // //         assignee: '',
// // //       });
// // //       setCustomFieldsState({});
// // //     }
// // //     setFormError(null);
// // //   }, [editingLead]);

// // //   const handleCloseForm = () => {
// // //     setEditingLead(null);
// // //     setShowForm(false);
// // //     setFormError(null);
// // //   };

// // //   const handleSubmit = useCallback(
// // //     async (e: React.FormEvent) => {
// // //       e.preventDefault();
// // //       setFormError(null);

// // //       // Validate required fields
// // //       if (!fixedFields.name.trim()) {
// // //         setFormError('Name is required.');
// // //         return;
// // //       }
// // //       if (fixedFields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fixedFields.email)) {
// // //         setFormError('Invalid email format.');
// // //         return;
// // //       }
// // //       if (fixedFields.phone && !/^\d{10}$/.test(fixedFields.phone)) {
// // //         setFormError('Phone number must be 10 digits.');
// // //         return;
// // //       }

// // //       // Validate custom fields
// // //       const requiredFields = customFields.filter((field) => field.required);
// // //       for (const field of requiredFields) {
// // //         if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
// // //           setFormError(`${field.label} is required.`);
// // //           return;
// // //         }
// // //       }

// // //       const payload = {
// // //         fixedFields: {
// // //           ...fixedFields,
// // //           followUpDate: fixedFields.followUpDate ? fixedFields.followUpDate.toISOString() : undefined,
// // //           nextFollowUp: fixedFields.nextFollowUp ? fixedFields.nextFollowUp.toISOString() : undefined,
// // //         },
// // //         customFields: customFieldsState,
// // //       };

// // //       try {
// // //         if (editingLead) {
// // //           await updateLead({ id: editingLead._id, data: payload, token }).unwrap();
// // //         } else {
// // //           await createLead({ data: payload, token }).unwrap();
// // //         }
// // //         handleCloseForm();
// // //       } catch (error: any) {
// // //         console.error('Error saving lead:', error);
// // //         setFormError(error.data?.message || 'Failed to save lead.');
// // //       }
// // //     },
// // //     [editingLead, fixedFields, customFieldsState, createLead, updateLead, token, customFields]
// // //   );

// // //   const handleCustomFieldChange = (
// // //     fieldName: string,
// // //     value: string | number | boolean | string[] | Date | null
// // //   ) => {
// // //     setCustomFieldsState((prev) => ({
// // //       ...prev,
// // //       [fieldName]: value instanceof Date ? value.toISOString() : value,
// // //     }));
// // //   };

// // //   const leads = leadsData?.data || [];

// // //   const filteredLeads = useMemo(() => {
// // //     let result = leads;
// // //     const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

// // //     if (lowerCaseSearchTerm) {
// // //       result = result.filter((lead:any) => {
// // //         const name = lead.fixedFields.name?.toLowerCase() || '';
// // //         const email = lead.fixedFields.email?.toLowerCase() || '';
// // //         const phone = lead.fixedFields.phone?.toLowerCase() || '';
// // //         const leadSource = lead.fixedFields.leadSource?.toLowerCase() || '';
// // //         const assignee = lead.fixedFields.assignee?.toLowerCase() || '';
// // //         const customFieldValues = Object.values(lead.customFields || {})
// // //           .join(' ')
// // //           .toLowerCase();
// // //         return (
// // //           name.includes(lowerCaseSearchTerm) ||
// // //           email.includes(lowerCaseSearchTerm) ||
// // //           phone.includes(lowerCaseSearchTerm) ||
// // //           leadSource.includes(lowerCaseSearchTerm) ||
// // //           assignee.includes(lowerCaseSearchTerm) ||
// // //           customFieldValues.includes(lowerCaseSearchTerm)
// // //         );
// // //       });
// // //     }

// // //     if (statusFilter !== 'all') {
// // //       result = result.filter((lead:any) => lead.fixedFields.status === statusFilter);
// // //     }
// // //     if (leadSourceFilter !== 'all') {
// // //       result = result.filter((lead:any) => lead.fixedFields.leadSource === leadSourceFilter);
// // //     }
// // //     if (assigneeFilter !== 'all') {
// // //       result = result.filter((lead:any) => lead.fixedFields.assignee === assigneeFilter);
// // //     }

// // //     return result.sort((a:any, b:any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
// // //   }, [leads, searchTerm, statusFilter, leadSourceFilter, assigneeFilter]);

// // //   const paginatedLeads = useMemo(() => {
// // //     const startIndex = (page - 1) * pageSize;
// // //     return filteredLeads.slice(startIndex, startIndex + pageSize);
// // //   }, [filteredLeads, page, pageSize]);

// // //   const totalPages = useMemo(() => Math.ceil(filteredLeads.length / pageSize), [filteredLeads, pageSize]);

// // //   const columns: ColumnDef<Lead>[] = useMemo(
// // //     () => [
// // //       {
// // //         accessorKey: 'fixedFields.name',
// // //         header: 'Name',
// // //         cell: ({ row }) => row.original.fixedFields.name || 'N/A',
// // //       },
// // //       {
// // //         accessorKey: 'fixedFields.email',
// // //         header: 'Email',
// // //         cell: ({ row }) => row.original.fixedFields.email || 'N/A',
// // //       },
// // //       {
// // //         accessorKey: 'fixedFields.status',
// // //         header: 'Status',
// // //         cell: ({ row }) => row.original.fixedFields.status || 'N/A',
// // //       },
// // //       {
// // //         accessorKey: 'fixedFields.leadSource',
// // //         header: 'Lead Source',
// // //         cell: ({ row }) => row.original.fixedFields.leadSource || 'N/A',
// // //       },
// // //       {
// // //         accessorKey: 'fixedFields.nextFollowUp',
// // //         header: 'Next Follow-Up',
// // //         cell: ({ row }) =>
// // //           row.original.fixedFields.nextFollowUp
// // //             ? format(new Date(row.original.fixedFields.nextFollowUp), 'MMM d, yyyy')
// // //             : 'N/A',
// // //       },
// // //       {
// // //         accessorKey: 'fixedFields.assignee',
// // //         header: 'Assignee',
// // //         cell: ({ row }) => row.original.fixedFields.assignee || 'N/A',
// // //       },
// // //       {
// // //         id: 'actions',
// // //         header: 'Actions',
// // //         cell: ({ row }) => (
// // //           <div className="flex gap-2">
// // //             <Button variant="outline" size="sm" onClick={() => setEditingLead(row.original)}>
// // //               <FilePenLine className="h-4 w-4" />
// // //             </Button>
// // //           </div>
// // //         ),
// // //       },
// // //     ],
// // //     []
// // //   );

// // //   const table = useReactTable({
// // //     data: paginatedLeads,
// // //     columns,
// // //     getCoreRowModel: getCoreRowModel(),
// // //   });

// // //   const inputStyle =
// // //     'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
// // //   const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

// // //   return (
// // //     <ErrorBoundary>
// // //       <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
// // //         <header className="flex justify-between items-center mb-8 pb-4 border-b">
// // //           <h1 className="text-2xl font-bold text-gray-800">Leads Management</h1>
// // //         </header>
// // //         <div className="max-w-full mx-auto">
// // //           {error && <div className="text-red-500 mb-4">{error}</div>}
// // //           {fetchError && (
// // //             <div className="text-red-500 mb-4">
// // //               {(fetchError as any).data?.message || 'Failed to fetch leads'}
// // //             </div>
// // //           )}
// // //           {isLoading && (
// // //             <div className="text-gray-500 mb-4 flex items-center">
// // //               <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading...
// // //             </div>
// // //           )}
// // //           {!isLoading && (
// // //             <>
// // //               <div className="mb-8 flex flex-wrap gap-4 items-end">
// // //                 <div className="flex-1 min-w-[200px]">
// // //                   <label htmlFor="search" className={labelStyle}>
// // //                     Search Leads
// // //                   </label>
// // //                   <Input
// // //                     id="search"
// // //                     value={searchTerm}
// // //                     onChange={(e) => setSearchTerm(e.target.value)}
// // //                     placeholder="Search by name, email, phone, source, etc..."
// // //                     className={inputStyle}
// // //                   />
// // //                 </div>
// // //                 <div className="flex-1 min-w-[180px]">
// // //                   <label htmlFor="statusFilter" className={labelStyle}>
// // //                     Status
// // //                   </label>
// // //                   <Select value={statusFilter} onValueChange={setStatusFilter}>
// // //                     <SelectTrigger className={inputStyle}>
// // //                       <SelectValue placeholder="All Statuses" />
// // //                     </SelectTrigger>
// // //                     <SelectContent>
// // //                       <SelectItem value="all">All Statuses</SelectItem>
// // //                       <SelectItem value="new">New</SelectItem>
// // //                       <SelectItem value="contacted">Contacted</SelectItem>
// // //                       <SelectItem value="qualified">Qualified</SelectItem>
// // //                       <SelectItem value="lost">Lost</SelectItem>
// // //                     </SelectContent>
// // //                   </Select>
// // //                 </div>
// // //                 <div className="flex-1 min-w-[180px]">
// // //                   <label htmlFor="leadSourceFilter" className={labelStyle}>
// // //                     Lead Source
// // //                   </label>
// // //                   <Select value={leadSourceFilter} onValueChange={setLeadSourceFilter}>
// // //                     <SelectTrigger className={inputStyle}>
// // //                       <SelectValue placeholder="All Sources" />
// // //                     </SelectTrigger>
// // //                     <SelectContent>
// // //                       <SelectItem value="all">All Sources</SelectItem>
// // //                       {leadSources.map((source) => (
// // //                         <SelectItem key={source} value={source}>
// // //                           {source.charAt(0).toUpperCase() + source.slice(1)}
// // //                         </SelectItem>
// // //                       ))}
// // //                     </SelectContent>
// // //                   </Select>
// // //                 </div>
// // //                 <div className="flex-1 min-w-[180px]">
// // //                   <label htmlFor="assigneeFilter" className={labelStyle}>
// // //                     Assignee
// // //                   </label>
// // //                   <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
// // //                     <SelectTrigger className={inputStyle}>
// // //                       <SelectValue placeholder="All Assignees" />
// // //                     </SelectTrigger>
// // //                     <SelectContent>
// // //                       <SelectItem value="all">All Assignees</SelectItem>
// // //                       {assignees.map((assignee) => (
// // //                         <SelectItem key={assignee} value={assignee}>
// // //                           {assignee}
// // //                         </SelectItem>
// // //                       ))}
// // //                     </SelectContent>
// // //                   </Select>
// // //                 </div>
// // //                 <div className="flex gap-2">
// // //                   <Button
// // //                     variant="outline"
// // //                     onClick={() => {
// // //                       setSearchTerm('');
// // //                       setStatusFilter('all');
// // //                       setLeadSourceFilter('all');
// // //                       setAssigneeFilter('all');
// // //                     }}
// // //                   >
// // //                     Clear Filters
// // //                   </Button>
// // //                   <Button
// // //                     onClick={() => {
// // //                       setEditingLead(null);
// // //                       setShowForm(true);
// // //                     }}
// // //                   >
// // //                     Add New Lead
// // //                   </Button>
// // //                 </div>
// // //               </div>

// // //               <div className="rounded-md border overflow-x-auto">
// // //                 <Table>
// // //                   <TableHeader>
// // //                     {table.getHeaderGroups().map((headerGroup) => (
// // //                       <TableRow key={headerGroup.id}>
// // //                         {headerGroup.headers.map((header) => (
// // //                           <TableHead key={header.id}>
// // //                             {header.isPlaceholder
// // //                               ? null
// // //                               : flexRender(header.column.columnDef.header, header.getContext())}
// // //                           </TableHead>
// // //                         ))}
// // //                       </TableRow>
// // //                     ))}
// // //                   </TableHeader>
// // //                   <TableBody>
// // //                     {table.getRowModel().rows.length ? (
// // //                       table.getRowModel().rows.map((row) => (
// // //                         <TableRow key={row.id}>
// // //                           {row.getVisibleCells().map((cell) => (
// // //                             <TableCell key={cell.id}>
// // //                               {flexRender(cell.column.columnDef.cell, cell.getContext())}
// // //                             </TableCell>
// // //                           ))}
// // //                         </TableRow>
// // //                       ))
// // //                     ) : (
// // //                       <TableRow>
// // //                         <TableCell colSpan={columns.length} className="h-24 text-center">
// // //                           {error || (fetchError as any)?.data?.message || 'No leads found!'}
// // //                         </TableCell>
// // //                       </TableRow>
// // //                     )}
// // //                   </TableBody>
// // //                 </Table>
// // //               </div>
// // //               {totalPages > 1 && (
// // //                 <div className="flex justify-between items-center mt-4">
// // //                   <Button
// // //                     variant="outline"
// // //                     onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
// // //                     disabled={page === 1}
// // //                   >
// // //                     Previous
// // //                   </Button>
// // //                   <div className="flex gap-2">
// // //                     {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
// // //                       <Button
// // //                         key={pageNum}
// // //                         variant={page === pageNum ? 'default' : 'outline'}
// // //                         onClick={() => setPage(pageNum)}
// // //                       >
// // //                         {pageNum}
// // //                       </Button>
// // //                     ))}
// // //                   </div>
// // //                   <Button
// // //                     variant="outline"
// // //                     onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
// // //                     disabled={page === totalPages}
// // //                   >
// // //                     Next
// // //                   </Button>
// // //                 </div>
// // //               )}
// // //             </>
// // //           )}

// // //           {/* Lead Form Dialog */}
// // //           <Dialog open={showForm} onOpenChange={setShowForm}>
// // //             <DialogContent className="sm:max-w-[800px]">
// // //               <DialogHeader>
// // //                 <DialogTitle>{editingLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle>
// // //                 <DialogDescription>
// // //                   {editingLead
// // //                     ? 'Update the lead details below.'
// // //                     : 'Fill in the details to add a new lead.'}
// // //                 </DialogDescription>
// // //               </DialogHeader>
// // //               <div className="overflow-y-auto max-h-[70vh] pr-2">
// // //                 {formError && <div className="text-red-500 mb-4">{formError}</div>}
// // //                 <form onSubmit={handleSubmit} className="space-y-6">
// // //                   <div className="grid gap-6 mb-4 sm:grid-cols-2 md:grid-cols-3">
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="name" className={labelStyle}>
// // //                         Name <span className="text-red-500">*</span>
// // //                       </label>
// // //                       <Input
// // //                         id="name"
// // //                         value={fixedFields.name}
// // //                         onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
// // //                         placeholder="e.g., John Smith"
// // //                         className={inputStyle}
// // //                         required
// // //                       />
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="email" className={labelStyle}>
// // //                         Email
// // //                       </label>
// // //                       <Input
// // //                         id="email"
// // //                         type="email"
// // //                         value={fixedFields.email}
// // //                         onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
// // //                         placeholder="e.g., example@example.com"
// // //                         className={inputStyle}
// // //                       />
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="phone" className={labelStyle}>
// // //                         Phone Number
// // //                       </label>
// // //                       <Input
// // //                         id="phone"
// // //                         type="text"
// // //                         value={fixedFields.phone}
// // //                         onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
// // //                         placeholder="e.g., 99xxxxxxxx"
// // //                         className={inputStyle}
// // //                       />
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="status" className={labelStyle}>
// // //                         Status
// // //                       </label>
// // //                       <Select
// // //                         value={fixedFields.status}
// // //                         onValueChange={(val) => setFixedFields({ ...fixedFields, status: val })}
// // //                       >
// // //                         <SelectTrigger className={inputStyle}>
// // //                           <SelectValue placeholder="Select status" />
// // //                         </SelectTrigger>
// // //                         <SelectContent>
// // //                           <SelectItem value="new">New</SelectItem>
// // //                           <SelectItem value="contacted">Contacted</SelectItem>
// // //                           <SelectItem value="qualified">Qualified</SelectItem>
// // //                           <SelectItem value="lost">Lost</SelectItem>
// // //                         </SelectContent>
// // //                       </Select>
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="source" className={labelStyle}>
// // //                         Source
// // //                       </label>
// // //                       <Select
// // //                         value={fixedFields.source}
// // //                         onValueChange={(val) => setFixedFields({ ...fixedFields, source: val })}
// // //                       >
// // //                         <SelectTrigger className={inputStyle}>
// // //                           <SelectValue placeholder="Select source" />
// // //                         </SelectTrigger>
// // //                         <SelectContent>
// // //                           {leadSources.map((source) => (
// // //                             <SelectItem key={source} value={source}>
// // //                               {source.charAt(0).toUpperCase() + source.slice(1)}
// // //                             </SelectItem>
// // //                           ))}
// // //                         </SelectContent>
// // //                       </Select>
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="leadType" className={labelStyle}>
// // //                         Lead Type
// // //                       </label>
// // //                       <Select
// // //                         value={fixedFields.leadType}
// // //                         onValueChange={(val) => setFixedFields({ ...fixedFields, leadType: val })}
// // //                       >
// // //                         <SelectTrigger className={inputStyle}>
// // //                           <SelectValue placeholder="Select lead type" />
// // //                         </SelectTrigger>
// // //                         <SelectContent>
// // //                           {leadTypes.map((type) => (
// // //                             <SelectItem key={type} value={type}>
// // //                               {type.charAt(0).toUpperCase() + type.slice(1)}
// // //                             </SelectItem>
// // //                           ))}
// // //                         </SelectContent>
// // //                       </Select>
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="referredBy" className={labelStyle}>
// // //                         Referred By
// // //                       </label>
// // //                       <Input
// // //                         id="referredBy"
// // //                         value={fixedFields.referredBy}
// // //                         onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
// // //                         placeholder="e.g., Customer Name"
// // //                         className={inputStyle}
// // //                       />
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="nextFollowUp" className={labelStyle}>
// // //                         Next Follow-Up
// // //                       </label>
// // //                       <Popover>
// // //                         <PopoverTrigger asChild>
// // //                           <Button
// // //                             variant="outline"
// // //                             className={`${inputStyle} justify-start text-left font-normal`}
// // //                           >
// // //                             {fixedFields.nextFollowUp
// // //                               ? format(fixedFields.nextFollowUp, 'MMM d, yyyy')
// // //                               : 'Select date'}
// // //                           </Button>
// // //                         </PopoverTrigger>
// // //                         <PopoverContent className="w-auto p-0" align="start">
// // //                           <Calendar
// // //                             mode="single"
// // //                             selected={fixedFields.nextFollowUp || undefined}
// // //                             onSelect={(date) => setFixedFields({ ...fixedFields, nextFollowUp: date || null })}
// // //                           />
// // //                         </PopoverContent>
// // //                       </Popover>
// // //                     </div>
// // //                     <div className="flex flex-col space-y-1">
// // //                       <label htmlFor="assignee" className={labelStyle}>
// // //                         Assignee
// // //                       </label>
// // //                       <Select
// // //                         value={fixedFields.assignee}
// // //                         onValueChange={(val) => setFixedFields({ ...fixedFields, assignee: val })}
// // //                       >
// // //                         <SelectTrigger className={inputStyle}>
// // //                           <SelectValue placeholder="Select assignee" />
// // //                         </SelectTrigger>
// // //                         <SelectContent>
// // //                           {assignees.map((assignee) => (
// // //                             <SelectItem key={assignee} value={assignee}>
// // //                               {assignee}
// // //                             </SelectItem>
// // //                           ))}
// // //                         </SelectContent>
// // //                       </Select>
// // //                     </div>
// // //                     {customFields.map((field) => (
// // //                       <div key={field._id} className="flex flex-col space-y-1">
// // //                         <label htmlFor={`custom-${field.name}`} className={labelStyle}>
// // //                           {field.label} {field.required && <span className="text-red-500">*</span>}
// // //                         </label>
// // //                         {field.type === 'string' && (
// // //                           <Input
// // //                             type="text"
// // //                             id={`custom-${field.name}`}
// // //                             value={(customFieldsState[field.name] as string | undefined) || ''}
// // //                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
// // //                             placeholder={`Enter ${field.label}`}
// // //                             className={inputStyle}
// // //                             required={field.required}
// // //                           />
// // //                         )}
// // //                         {field.type === 'number' && (
// // //                           <Input
// // //                             type="number"
// // //                             id={`custom-${field.name}`}
// // //                             value={(customFieldsState[field.name] as number | undefined) || ''}
// // //                             onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
// // //                             placeholder={`Enter ${field.label}`}
// // //                             className={inputStyle}
// // //                             required={field.required}
// // //                           />
// // //                         )}
// // //                         {field.type === 'date' && (
// // //                           <Popover>
// // //                             <PopoverTrigger asChild>
// // //                               <Button
// // //                                 variant="outline"
// // //                                 className={`${inputStyle} justify-start text-left font-normal`}
// // //                               >
// // //                                 {customFieldsState[field.name]
// // //                                   ? format(new Date(customFieldsState[field.name] as string), 'MMM d, yyyy')
// // //                                   : `Select ${field.label}`}
// // //                               </Button>
// // //                             </PopoverTrigger>
// // //                             <PopoverContent className="w-auto p-0" align="start">
// // //                               <Calendar
// // //                                 mode="single"
// // //                                 selected={
// // //                                   customFieldsState[field.name]
// // //                                     ? new Date(customFieldsState[field.name] as string)
// // //                                     : undefined
// // //                                 }
// // //                                 onSelect={(date) => handleCustomFieldChange(field.name, date || null)}
// // //                               />
// // //                             </PopoverContent>
// // //                           </Popover>
// // //                         )}
// // //                         {field.type === 'dropdown' && field.options && (
// // //                           <Select
// // //                             value={(customFieldsState[field.name] as string | undefined) || ''}
// // //                             onValueChange={(value) => handleCustomFieldChange(field.name, value)}
// // //                             required={field.required}
// // //                           >
// // //                             <SelectTrigger className={inputStyle}>
// // //                               <SelectValue placeholder={`Select ${field.label}`} />
// // //                             </SelectTrigger>
// // //                             <SelectContent>
// // //                               {field.options.map((opt) => (
// // //                                 <SelectItem key={opt} value={opt}>
// // //                                   {opt}
// // //                                 </SelectItem>
// // //                               ))}
// // //                             </SelectContent>
// // //                           </Select>
// // //                         )}
// // //                         {field.type === 'boolean' && (
// // //                           <Select
// // //                             value={customFieldsState[field.name]?.toString() || 'false'}
// // //                             onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
// // //                             required={field.required}
// // //                           >
// // //                             <SelectTrigger className={inputStyle}>
// // //                               <SelectValue />
// // //                             </SelectTrigger>
// // //                             <SelectContent>
// // //                               <SelectItem value="true">Yes</SelectItem>
// // //                               <SelectItem value="false">No</SelectItem>
// // //                             </SelectContent>
// // //                           </Select>
// // //                         )}
// // //                         {field.type === 'file' && (
// // //                           <Input
// // //                             type="text"
// // //                             id={`custom-${field.name}`}
// // //                             value={(customFieldsState[field.name] as string | undefined) || ''}
// // //                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
// // //                             placeholder={`Enter file path for ${field.label}`}
// // //                             className={inputStyle}
// // //                             required={field.required}
// // //                           />
// // //                         )}
// // //                       </div>
// // //                     ))}
// // //                   </div>
// // //                   <DialogFooter>
// // //                     <Button type="button" variant="outline" onClick={handleCloseForm}>
// // //                       Cancel
// // //                     </Button>
// // //                     <Button type="submit" disabled={isCreating || isUpdating}>
// // //                       {isCreating || isUpdating ? (
// // //                         <Loader2 className="h-4 w-4 animate-spin mr-2" />
// // //                       ) : null}
// // //                       {isCreating || isUpdating ? 'Submitting...' : editingLead ? 'Update Lead' : 'Add Lead'}
// // //                     </Button>
// // //                   </DialogFooter>
// // //                 </form>
// // //               </div>
// // //             </DialogContent>
// // //           </Dialog>
// // //         </div>
// // //       </div>
// // //     </ErrorBoundary>
// // //   );
// // // }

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
// // import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
// // import { Calendar } from '@/components/ui/calendar';
// // import { FilePenLine, Plus, Loader2 } from 'lucide-react';
// // import { format } from 'date-fns';
// // import axios from 'axios';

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
// //   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean' | 'file';
// //   required: boolean;
// //   options?: string[];
// // }

// // interface Lead {
// //   _id: string;
// //   tenantId: string;
// //   fixedFields: {
// //     name: string;
// //     email?: string;
// //     phone?: string;
// //     status: 'new' | 'contacted' | 'qualified' | 'lost';
// //     source?: string;
// //     followUpDate?: string;
// //     leadType?: string;
// //     leadSource?: string;
// //     referredBy?: string;
// //     nextFollowUp?: string;
// //     assignee?: string;
// //   };
// //   customFields: Record<string, any>;
// //   createdAt: string;
// //   updatedAt: string;
// // }

// // const API_BASE_URL = 'http://localhost:5000/api/leads';
// // const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=leads';
// // const USERS_API_URL = 'http://localhost:5000/api/employee/getemployee';

// // export default function LeadsPage() {
// //   const { token } = useContext(AuthContext);
// //   const [leads, setLeads] = useState<Lead[]>([]);
// //   const [customFields, setCustomFields] = useState<CustomField[]>([]);
// //   const [tempCustomFields, setTempCustomFields] = useState<CustomField[]>([]);
// //   const [users, setUsers] = useState<{ _id: string; name?: string }[]>([]);
// //   const [error, setError] = useState<string | null>(null);
// //   const [formError, setFormError] = useState<string | null>(null);
// //   const [searchTerm, setSearchTerm] = useState<string>('');
// //   const [statusFilter, setStatusFilter] = useState<string>('all');
// //   const [leadSourceFilter, setLeadSourceFilter] = useState<string>('all');
// //   const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
// //   const [page, setPage] = useState(1);
// //   const [editingLead, setEditingLead] = useState<Lead | null>(null);
// //   const [showForm, setShowForm] = useState<boolean>(false);
// //   const [isLoading, setIsLoading] = useState(false);
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const pageSize = 15;

// //   // Form States
// //   const [fixedFields, setFixedFields] = useState({
// //     name: '',
// //     email: '',
// //     phone: '',
// //     status: 'new' as 'new' | 'contacted' | 'qualified' | 'lost',
// //     source: '',
// //     followUpDate: null as Date | null,
// //     leadType: '',
// //     leadSource: '',
// //     referredBy: '',
// //     nextFollowUp: null as Date | null,
// //     assignee: '',
// //   });
// //   const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});

// //   // Dynamic options
// //   const leadTypes = ['dealer', 'end-user', 'corporate', 'individual'];
// //   const leadSources = ['personal', 'adwords', 'google', 'website', 'referral', 'web'];

// //   const axiosInstance = axios.create({
// //     baseURL: API_BASE_URL,
// //     headers: {
// //       Authorization: `Bearer ${token}`,
// //     },
// //   });

// //   // Fetch data
// //   useEffect(() => {
// //     const fetchData = async () => {
// //       if (!token) {
// //         setError('No authentication token available');
// //         return;
// //       }
// //       setIsLoading(true);
// //       try {
// //         const [leadsResponse, usersResponse, customFieldsResponse] = await Promise.all([
// //           axiosInstance.get('/'),
// //           axios.get(USERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
// //           axios.get(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
// //         ]);

// //         setLeads(leadsResponse.data.data?.filter((l: Lead) => l && l._id && l.tenantId && l.fixedFields?.name) || []);
// //         setUsers(usersResponse.data.data?.filter((u: any) => u && u._id && u.name) || []);
// //         setCustomFields(customFieldsResponse.data.data?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
// //         setError(null);
// //       } catch (error: any) {
// //         console.error('Error fetching data:', error);
// //         setError(error.message || 'Failed to load data');
// //       } finally {
// //         setIsLoading(false);
// //       }
// //     };
// //     fetchData();
// //   }, [token]);

// //   // Set form fields when editing
// //   useEffect(() => {
// //     if (editingLead) {
// //       setFixedFields({
// //         name: editingLead.fixedFields.name || '',
// //         email: editingLead.fixedFields.email || '',
// //         phone: editingLead.fixedFields.phone || '',
// //         status: editingLead.fixedFields.status || 'new',
// //         source: editingLead.fixedFields.source || '',
// //         followUpDate: editingLead.fixedFields.followUpDate
// //           ? new Date(editingLead.fixedFields.followUpDate)
// //           : null,
// //         leadType: editingLead.fixedFields.leadType || '',
// //         leadSource: editingLead.fixedFields.leadSource || '',
// //         referredBy: editingLead.fixedFields.referredBy || '',
// //         nextFollowUp: editingLead.fixedFields.nextFollowUp
// //           ? new Date(editingLead.fixedFields.nextFollowUp)
// //           : null,
// //         assignee: editingLead.fixedFields.assignee || '',
// //       });
// //       setCustomFieldsState(editingLead.customFields || {});
// //       setShowForm(true);
// //     } else {
// //       setFixedFields({
// //         name: '',
// //         email: '',
// //         phone: '',
// //         status: 'new',
// //         source: '',
// //         followUpDate: null,
// //         leadType: '',
// //         leadSource: '',
// //         referredBy: '',
// //         nextFollowUp: null,
// //         assignee: '',
// //       });
// //       setCustomFieldsState({});
// //       setTempCustomFields([]);
// //     }
// //     setFormError(null);
// //   }, [editingLead]);

// //   const handleCloseForm = () => {
// //     setEditingLead(null);
// //     setShowForm(false);
// //     setFormError(null);
// //   };

// //   const handleAddCustomField = () => {
// //     const newField: CustomField = {
// //       _id: `temp-${Date.now()}`,
// //       name: '',
// //       label: '',
// //       type: 'string',
// //       required: false,
// //     };
// //     setTempCustomFields([...tempCustomFields, newField]);
// //   };

// //   const handleTempFieldChange = (
// //     id: string,
// //     key: keyof CustomField,
// //     value: any
// //   ) => {
// //     setTempCustomFields((prev) =>
// //       prev.map((field) =>
// //         field._id === id ? { ...field, [key]: value } : field
// //       )
// //     );
// //   };

// //   const handleRemoveCustomField = (id: string) => {
// //     setTempCustomFields((prev) => prev.filter((field) => field._id !== id));
// //   };

// //   const handleSubmit = useCallback(
// //     async (e: React.FormEvent) => {
// //       e.preventDefault();
// //       setFormError(null);
// //       setIsSubmitting(true);

// //       // Validate fixed fields
// //       if (!fixedFields.name.trim()) {
// //         setFormError('Name is required.');
// //         setIsSubmitting(false);
// //         return;
// //       }
// //       if (fixedFields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fixedFields.email)) {
// //         setFormError('Invalid email format.');
// //         setIsSubmitting(false);
// //         return;
// //       }
// //       if (fixedFields.phone && !/^\d{10}$/.test(fixedFields.phone)) {
// //         setFormError('Phone number must be 10 digits.');
// //         setIsSubmitting(false);
// //         return;
// //       }

// //       // Validate custom fields
// //       const requiredFields = customFields.filter((field) => field.required);
// //       for (const field of requiredFields) {
// //         if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
// //           setFormError(`${field.label} is required.`);
// //           setIsSubmitting(false);
// //           return;
// //         }
// //       }

// //       const payload = {
// //         fixedFields: {
// //           ...fixedFields,
// //           followUpDate: fixedFields.followUpDate ? fixedFields.followUpDate.toISOString() : undefined,
// //           nextFollowUp: fixedFields.nextFollowUp ? fixedFields.nextFollowUp.toISOString() : undefined,
// //         },
// //         customFields: customFieldsState,
// //       };

// //       try {
// //         if (tempCustomFields.length > 0) {
// //           const customFieldsResponse = await axios.post(
// //             CUSTOM_FIELDS_URL.split('?')[0],
// //             {
// //               module: 'leads',
// //               fields: tempCustomFields.map((f) => ({ ...f, label: f.label || f.name })),
// //             },
// //             { headers: { Authorization: `Bearer ${token}` } }
// //           );
// //           if (!customFieldsResponse.data.success) {
// //             throw new Error('Failed to update custom fields');
// //           }
// //           setCustomFields((prev) => [...prev, ...customFieldsResponse.data.data]);
// //           setTempCustomFields([]);
// //         }

// //         if (editingLead) {
// //           await axiosInstance.put(`/${editingLead._id}`, payload);
// //         } else {
// //           await axiosInstance.post('/', payload);
// //         }
// //         handleCloseForm();
// //         // Refresh leads
// //         const response = await axiosInstance.get('/');
// //         setLeads(response.data.data || []);
// //       } catch (error: any) {
// //         console.error('Error saving lead:', error);
// //         setFormError(error.response?.data?.message || 'Failed to save lead.');
// //       } finally {
// //         setIsSubmitting(false);
// //       }
// //     },
// //     [editingLead, fixedFields, customFieldsState, customFields, tempCustomFields, token]
// //   );

// //   const handleCustomFieldChange = (
// //     fieldName: string,
// //     value: string | number | boolean | string[] | Date | null
// //   ) => {
// //     setCustomFieldsState((prev) => ({
// //       ...prev,
// //       [fieldName]: value instanceof Date ? value.toISOString() : value,
// //     }));
// //   };

// //   const filteredLeads = useMemo(() => {
// //     let result = leads;
// //     const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

// //     if (lowerCaseSearchTerm) {
// //       result = result.filter((lead) => {
// //         const name = lead.fixedFields.name?.toLowerCase() || '';
// //         const email = lead.fixedFields.email?.toLowerCase() || '';
// //         const phone = lead.fixedFields.phone?.toLowerCase() || '';
// //         const leadSource = lead.fixedFields.leadSource?.toLowerCase() || '';
// //         const assignee = lead.fixedFields.assignee?.toLowerCase() || '';
// //         const customFieldValues = Object.values(lead.customFields || {})
// //           .join(' ')
// //           .toLowerCase();
// //         return (
// //           name.includes(lowerCaseSearchTerm) ||
// //           email.includes(lowerCaseSearchTerm) ||
// //           phone.includes(lowerCaseSearchTerm) ||
// //           leadSource.includes(lowerCaseSearchTerm) ||
// //           assignee.includes(lowerCaseSearchTerm) ||
// //           customFieldValues.includes(lowerCaseSearchTerm)
// //         );
// //       });
// //     }

// //     if (statusFilter !== 'all') {
// //       result = result.filter((lead) => lead.fixedFields.status === statusFilter);
// //     }
// //     if (leadSourceFilter !== 'all') {
// //       result = result.filter((lead) => lead.fixedFields.leadSource === leadSourceFilter);
// //     }
// //     if (assigneeFilter !== 'all') {
// //       result = result.filter((lead) => lead.fixedFields.assignee === assigneeFilter);
// //     }

// //     return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
// //   }, [leads, searchTerm, statusFilter, leadSourceFilter, assigneeFilter]);

// //   const paginatedLeads = useMemo(() => {
// //     const startIndex = (page - 1) * pageSize;
// //     return filteredLeads.slice(startIndex, startIndex + pageSize);
// //   }, [filteredLeads, page, pageSize]);

// //   const totalPages = useMemo(() => Math.ceil(filteredLeads.length / pageSize), [filteredLeads, pageSize]);

// //   const columns: ColumnDef<Lead>[] = useMemo(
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
// //         accessorKey: 'fixedFields.status',
// //         header: 'Status',
// //         cell: ({ row }) => row.original.fixedFields.status || 'N/A',
// //       },
// //       {
// //         accessorKey: 'fixedFields.leadSource',
// //         header: 'Lead Source',
// //         cell: ({ row }) => row.original.fixedFields.leadSource || 'N/A',
// //       },
// //       {
// //         accessorKey: 'fixedFields.nextFollowUp',
// //         header: 'Next Follow-Up',
// //         cell: ({ row }) =>
// //           row.original.fixedFields.nextFollowUp
// //             ? format(new Date(row.original.fixedFields.nextFollowUp), 'MMM d, yyyy')
// //             : 'N/A',
// //       },
// //       {
// //         id: 'actions',
// //         header: 'Actions',
// //         cell: ({ row }) => (
// //           <Button
// //             variant="ghost"
// //             size="sm"
// //             onClick={() => setEditingLead(row.original)}
// //             title="Edit Lead"
// //           >
// //             <FilePenLine className="h-4 w-4" />
// //           </Button>
// //         ),
// //       },
// //     ],
// //     []
// //   );

// //   const table = useReactTable({
// //     data: paginatedLeads,
// //     columns,
// //     getCoreRowModel: getCoreRowModel(),
// //   });

// //   const inputStyle = 'border rounded-md p-2';
// //   const labelStyle = 'text-sm font-medium';

// //   if (error) {
// //     return <div className="text-red-500 p-4">{error}</div>;
// //   }

// //   return (
// //     <ErrorBoundary>
// //       <div className="p-4">
// //         <div className="flex justify-between items-center mb-4">
// //           <h1 className="text-2xl font-bold">Leads</h1>
// //           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
// //             <Plus className="h-4 w-4" /> Add Lead
// //           </Button>
// //         </div>

// //         <div className="grid gap-4 mb-4 md:grid-cols-4">
// //           <Input
// //             placeholder="Search leads..."
// //             value={searchTerm}
// //             onChange={(e) => setSearchTerm(e.target.value)}
// //             className={inputStyle}
// //           />
// //           <Select value={statusFilter} onValueChange={setStatusFilter}>
// //             <SelectTrigger className={inputStyle}>
// //               <SelectValue placeholder="Filter by status" />
// //             </SelectTrigger>
// //             <SelectContent>
// //               <SelectItem value="all">All Statuses</SelectItem>
// //               <SelectItem value="new">New</SelectItem>
// //               <SelectItem value="contacted">Contacted</SelectItem>
// //               <SelectItem value="qualified">Qualified</SelectItem>
// //               <SelectItem value="lost">Lost</SelectItem>
// //             </SelectContent>
// //           </Select>
// //           <Select value={leadSourceFilter} onValueChange={setLeadSourceFilter}>
// //             <SelectTrigger className={inputStyle}>
// //               <SelectValue placeholder="Filter by lead source" />
// //             </SelectTrigger>
// //             <SelectContent>
// //               <SelectItem value="all">All Sources</SelectItem>
// //               {leadSources.map((source) => (
// //                 <SelectItem key={source} value={source}>
// //                   {source}
// //                 </SelectItem>
// //               ))}
// //             </SelectContent>
// //           </Select>
// //           <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
// //             <SelectTrigger className={inputStyle}>
// //               <SelectValue placeholder="Filter by assignee" />
// //             </SelectTrigger>
// //             <SelectContent>
// //               <SelectItem value="all">All Assignees</SelectItem>
// //               {users.map((user) => (
// //                 <SelectItem key={user._id} value={user._id}>
// //                   {user.name || user._id}
// //                 </SelectItem>
// //               ))}
// //             </SelectContent>
// //           </Select>
// //         </div>

// //         {isLoading ? (
// //           <div className="flex justify-center">
// //             <Loader2 className="h-8 w-8 animate-spin" />
// //           </div>
// //         ) : (
// //           <>
// //             <Table>
// //               <TableHeader>
// //                 {table.getHeaderGroups().map((headerGroup) => (
// //                   <TableRow key={headerGroup.id}>
// //                     {headerGroup.headers.map((header) => (
// //                       <TableHead key={header.id}>
// //                         {header.isPlaceholder
// //                           ? null
// //                           : flexRender(header.column.columnDef.header, header.getContext())}
// //                       </TableHead>
// //                     ))}
// //                   </TableRow>
// //                 ))}
// //               </TableHeader>
// //               <TableBody>
// //                 {table.getRowModel().rows.map((row) => (
// //                   <TableRow key={row.id}>
// //                     {row.getVisibleCells().map((cell) => (
// //                       <TableCell key={cell.id}>
// //                         {flexRender(cell.column.columnDef.cell, cell.getContext())}
// //                       </TableCell>
// //                     ))}
// //                   </TableRow>
// //                 ))}
// //               </TableBody>
// //             </Table>

// //             <div className="flex justify-between items-center mt-4">
// //               <div>
// //                 Page {page} of {totalPages}
// //               </div>
// //               <div className="flex gap-2">
// //                 <Button
// //                   variant="outline"
// //                   disabled={page === 1}
// //                   onClick={() => setPage((prev) => prev - 1)}
// //                 >
// //                   Previous
// //                 </Button>
// //                 <Button
// //                   variant="outline"
// //                   disabled={page === totalPages}
// //                   onClick={() => setPage((prev) => prev + 1)}
// //                 >
// //                   Next
// //                 </Button>
// //               </div>
// //             </div>
// //           </>
// //         )}

// //         <Dialog open={showForm} onOpenChange={setShowForm}>
// //           <DialogContent className="max-w-6xl">
// //             <DialogHeader>
// //               <DialogTitle>{editingLead ? 'Edit Lead' : 'Add Lead'}</DialogTitle>
// //               <DialogDescription>
// //                 Fill in the lead details below. Required fields are marked with an asterisk (*).
// //               </DialogDescription>
// //             </DialogHeader>
// //             <div className="overflow-y-auto max-h-[70vh] pr-2">
// //               <form onSubmit={handleSubmit} className="space-y-6">
// //                 {formError && <div className="text-red-500">{formError}</div>}
// //                 <div className="grid gap-6 mb-4 md:grid-cols-3">
// //                   <div className="md:col-span-2">
// //                     <label htmlFor="name" className={labelStyle}>
// //                       Full Name <span className="text-red-500">*</span>
// //                     </label>
// //                     <Input
// //                       id="name"
// //                       value={fixedFields.name}
// //                       onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
// //                       placeholder="e.g., John Doe"
// //                       className={inputStyle}
// //                       required
// //                     />
// //                   </div>
// //                   <div>
// //                     <label htmlFor="email" className={labelStyle}>
// //                       Email
// //                     </label>
// //                     <Input
// //                       id="email"
// //                       type="email"
// //                       value={fixedFields.email}
// //                       onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
// //                       placeholder="e.g., john.doe@example.com"
// //                       className={inputStyle}
// //                     />
// //                   </div>
// //                   <div>
// //                     <label htmlFor="phone" className={labelStyle}>
// //                       Phone
// //                     </label>
// //                     <Input
// //                       id="phone"
// //                       type="tel"
// //                       value={fixedFields.phone}
// //                       onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
// //                       placeholder="e.g., 1234567890"
// //                       className={inputStyle}
// //                     />
// //                   </div>
// //                   <div>
// //                     <label htmlFor="status" className={labelStyle}>
// //                       Status
// //                     </label>
// //                     <Select
// //                       value={fixedFields.status}
// //                       onValueChange={(val) => setFixedFields({ ...fixedFields, status: val as any })}
// //                     >
// //                       <SelectTrigger className={inputStyle}>
// //                         <SelectValue placeholder="Select status" />
// //                       </SelectTrigger>
// //                       <SelectContent>
// //                         <SelectItem value="new">New</SelectItem>
// //                         <SelectItem value="contacted">Contacted</SelectItem>
// //                         <SelectItem value="qualified">Qualified</SelectItem>
// //                         <SelectItem value="lost">Lost</SelectItem>
// //                       </SelectContent>
// //                     </Select>
// //                   </div>
// //                   <div>
// //                     <label htmlFor="source" className={labelStyle}>
// //                       Source
// //                     </label>
// //                     <Input
// //                       id="source"
// //                       value={fixedFields.source}
// //                       onChange={(e) => setFixedFields({ ...fixedFields, source: e.target.value })}
// //                       placeholder="e.g., Website"
// //                       className={inputStyle}
// //                     />
// //                   </div>
// //                   <div>
// //                     <label htmlFor="followUpDate" className={labelStyle}>
// //                       Follow-Up Date
// //                     </label>
// //                     <Popover>
// //                       <PopoverTrigger asChild>
// //                         <Button
// //                           variant="outline"
// //                           className={`${inputStyle} justify-start text-left font-normal`}
// //                         >
// //                           {fixedFields.followUpDate
// //                             ? format(fixedFields.followUpDate, 'MMM d, yyyy')
// //                             : 'Select date'}
// //                         </Button>
// //                       </PopoverTrigger>
// //                       <PopoverContent className="w-auto p-0" align="start">
// //                         <Calendar
// //                           mode="single"
// //                           selected={fixedFields.followUpDate || undefined}
// //                           onSelect={(date) => setFixedFields({ ...fixedFields, followUpDate: date || null })}
// //                         />
// //                       </PopoverContent>
// //                     </Popover>
// //                   </div>
// //                   <div>
// //                     <label htmlFor="leadType" className={labelStyle}>
// //                       Lead Type
// //                     </label>
// //                     <Select
// //                       value={fixedFields.leadType}
// //                       onValueChange={(val) => setFixedFields({ ...fixedFields, leadType: val })}
// //                     >
// //                       <SelectTrigger className={inputStyle}>
// //                         <SelectValue placeholder="Select lead type" />
// //                       </SelectTrigger>
// //                       <SelectContent>
// //                         {leadTypes.map((type) => (
// //                           <SelectItem key={type} value={type}>
// //                             {type}
// //                           </SelectItem>
// //                         ))}
// //                       </SelectContent>
// //                     </Select>
// //                   </div>
// //                   <div>
// //                     <label htmlFor="leadSource" className={labelStyle}>
// //                       Lead Source
// //                     </label>
// //                     <Select
// //                       value={fixedFields.leadSource}
// //                       onValueChange={(val) => setFixedFields({ ...fixedFields, leadSource: val })}
// //                     >
// //                       <SelectTrigger className={inputStyle}>
// //                         <SelectValue placeholder="Select lead source" />
// //                       </SelectTrigger>
// //                       <SelectContent>
// //                         {leadSources.map((source) => (
// //                           <SelectItem key={source} value={source}>
// //                             {source}
// //                           </SelectItem>
// //                         ))}
// //                       </SelectContent>
// //                     </Select>
// //                   </div>
// //                   <div>
// //                     <label htmlFor="referredBy" className={labelStyle}>
// //                       Referred By
// //                     </label>
// //                     <Input
// //                       id="referredBy"
// //                       value={fixedFields.referredBy}
// //                       onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
// //                       placeholder="e.g., Jane Smith"
// //                       className={inputStyle}
// //                     />
// //                   </div>
// //                   <div>
// //                     <label htmlFor="nextFollowUp" className={labelStyle}>
// //                       Next Follow-Up
// //                     </label>
// //                     <Popover>
// //                       <PopoverTrigger asChild>
// //                         <Button
// //                           variant="outline"
// //                           className={`${inputStyle} justify-start text-left font-normal`}
// //                         >
// //                           {fixedFields.nextFollowUp
// //                             ? format(fixedFields.nextFollowUp, 'MMM d, yyyy')
// //                             : 'Select date'}
// //                         </Button>
// //                       </PopoverTrigger>
// //                       <PopoverContent className="w-auto p-0" align="start">
// //                         <Calendar
// //                           mode="single"
// //                           selected={fixedFields.nextFollowUp || undefined}
// //                           onSelect={(date) => setFixedFields({ ...fixedFields, nextFollowUp: date || null })}
// //                         />
// //                       </PopoverContent>
// //                     </Popover>
// //                   </div>
// //                   <div>
// //                     <label htmlFor="assignee" className={labelStyle}>
// //                       Assignee
// //                     </label>
// //                     <Select
// //                       value={fixedFields.assignee}
// //                       onValueChange={(val) => setFixedFields({ ...fixedFields, assignee: val })}
// //                     >
// //                       <SelectTrigger className={inputStyle}>
// //                         <SelectValue placeholder="Select assignee" />
// //                       </SelectTrigger>
// //                       <SelectContent>
// //                         {users.map((user) => (
// //                           <SelectItem key={user._id} value={user._id}>
// //                             {user.name || user._id}
// //                           </SelectItem>
// //                         ))}
// //                       </SelectContent>
// //                     </Select>
// //                   </div>
// //                   {customFields.map((field) => (
// //                     <div key={field._id} className="flex flex-col space-y-1">
// //                       <label htmlFor={`custom-${field.name}`} className={labelStyle}>
// //                         {field.label} {field.required && <span className="text-red-500">*</span>}
// //                       </label>
// //                       {field.type === 'string' && (
// //                         <Input
// //                           type="text"
// //                           id={`custom-${field.name}`}
// //                           value={(customFieldsState[field.name] as string | undefined) || ''}
// //                           onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
// //                           placeholder={`Enter ${field.label}`}
// //                           className={inputStyle}
// //                           required={field.required}
// //                         />
// //                       )}
// //                       {field.type === 'number' && (
// //                         <Input
// //                           type="number"
// //                           id={`custom-${field.name}`}
// //                           value={(customFieldsState[field.name] as number | undefined) || ''}
// //                           onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
// //                           placeholder={`Enter ${field.label}`}
// //                           className={inputStyle}
// //                           required={field.required}
// //                         />
// //                       )}
// //                       {field.type === 'date' && (
// //                         <Popover>
// //                           <PopoverTrigger asChild>
// //                             <Button
// //                               variant="outline"
// //                               className={`${inputStyle} justify-start text-left font-normal`}
// //                             >
// //                               {customFieldsState[field.name]
// //                                 ? format(new Date(customFieldsState[field.name] as string), 'MMM d, yyyy')
// //                                 : `Select ${field.label}`}
// //                             </Button>
// //                           </PopoverTrigger>
// //                           <PopoverContent className="w-auto p-0" align="start">
// //                             <Calendar
// //                               mode="single"
// //                               selected={
// //                                 customFieldsState[field.name]
// //                                   ? new Date(customFieldsState[field.name] as string)
// //                                   : undefined
// //                               }
// //                               onSelect={(date) => handleCustomFieldChange(field.name, date || null)}
// //                             />
// //                           </PopoverContent>
// //                         </Popover>
// //                       )}
// //                       {field.type === 'dropdown' && field.options && (
// //                         <Select
// //                           value={(customFieldsState[field.name] as string | undefined) || ''}
// //                           onValueChange={(value) => handleCustomFieldChange(field.name, value)}
// //                           required={field.required}
// //                         >
// //                           <SelectTrigger className={inputStyle}>
// //                             <SelectValue placeholder={`Select ${field.label}`} />
// //                           </SelectTrigger>
// //                           <SelectContent>
// //                             {field.options.map((opt) => (
// //                               <SelectItem key={opt} value={opt}>
// //                                 {opt}
// //                               </SelectItem>
// //                             ))}
// //                           </SelectContent>
// //                         </Select>
// //                       )}
// //                       {field.type === 'boolean' && (
// //                         <Select
// //                           value={customFieldsState[field.name]?.toString() || 'false'}
// //                           onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
// //                           required={field.required}
// //                         >
// //                           <SelectTrigger className={inputStyle}>
// //                             <SelectValue />
// //                           </SelectTrigger>
// //                           <SelectContent>
// //                             <SelectItem value="true">Yes</SelectItem>
// //                             <SelectItem value="false">No</SelectItem>
// //                           </SelectContent>
// //                         </Select>
// //                       )}
// //                       {field.type === 'file' && (
// //                         <Input
// //                           type="text"
// //                           id={`custom-${field.name}`}
// //                           value={(customFieldsState[field.name] as string | undefined) || ''}
// //                           onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
// //                           placeholder={`Enter file path for ${field.label}`}
// //                           className={inputStyle}
// //                           required={field.required}
// //                         />
// //                       )}
// //                     </div>
// //                   ))}
// //                   {tempCustomFields.map((field) => (
// //                     <div key={field._id} className="md:col-span-3 flex items-center gap-2">
// //                       <Input
// //                         type="text"
// //                         value={field.name}
// //                         onChange={(e) => handleTempFieldChange(field._id, 'name', e.target.value)}
// //                         placeholder="Field Name"
// //                         className={inputStyle}
// //                       />
// //                       <Input
// //                         type="text"
// //                         value={field.label}
// //                         onChange={(e) => handleTempFieldChange(field._id, 'label', e.target.value)}
// //                         placeholder="Field Label"
// //                         className={inputStyle}
// //                       />
// //                       <Select
// //                         value={field.type}
// //                         onValueChange={(value) => handleTempFieldChange(field._id, 'type', value)}
// //                       >
// //                         <SelectTrigger className={inputStyle}>
// //                           <SelectValue />
// //                         </SelectTrigger>
// //                         <SelectContent>
// //                           <SelectItem value="string">String</SelectItem>
// //                           <SelectItem value="number">Number</SelectItem>
// //                           <SelectItem value="date">Date</SelectItem>
// //                           <SelectItem value="dropdown">Dropdown</SelectItem>
// //                           <SelectItem value="boolean">Boolean</SelectItem>
// //                           <SelectItem value="file">File</SelectItem>
// //                         </SelectContent>
// //                       </Select>
// //                       {field.type === 'dropdown' && (
// //                         <Input
// //                           type="text"
// //                           value={field.options?.join(',') || ''}
// //                           onChange={(e) => handleTempFieldChange(field._id, 'options', e.target.value.split(','))}
// //                           placeholder="e.g., Option1,Option2"
// //                           className={inputStyle}
// //                         />
// //                       )}
// //                       <Select
// //                         value={field.required.toString()}
// //                         onValueChange={(value) => handleTempFieldChange(field._id, 'required', value === 'true')}
// //                       >
// //                         <SelectTrigger className={inputStyle}>
// //                           <SelectValue />
// //                         </SelectTrigger>
// //                         <SelectContent>
// //                           <SelectItem value="false">Optional</SelectItem>
// //                           <SelectItem value="true">Required</SelectItem>
// //                         </SelectContent>
// //                       </Select>
// //                       <Button
// //                         variant="outline"
// //                         size="sm"
// //                         onClick={() => handleRemoveCustomField(field._id)}
// //                       >
// //                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
// //                         </svg>
// //                       </Button>
// //                     </div>
// //                   ))}
// //                   <div className="md:col-span-3 flex justify-end">
// //                     <Button
// //                       variant="outline"
// //                       size="sm"
// //                       onClick={handleAddCustomField}
// //                       className="flex items-center gap-2"
// //                     >
// //                       <Plus className="h-4 w-4" /> Add Custom Field
// //                     </Button>
// //                   </div>
// //                 </div>
// //                 <DialogFooter>
// //                   <Button type="button" variant="outline" onClick={handleCloseForm}>
// //                     Cancel
// //                   </Button>
// //                   <Button type="submit" disabled={isSubmitting}>
// //                     {isSubmitting ? (
// //                       <Loader2 className="h-4 w-4 animate-spin mr-2" />
// //                     ) : null}
// //                     {isSubmitting ? 'Submitting...' : editingLead ? 'Update Lead' : 'Add Lead'}
// //                   </Button>
// //                 </DialogFooter>
// //               </form>
// //             </div>
// //           </DialogContent>
// //         </Dialog>
// //       </div>
// //     </ErrorBoundary>
// //   );
// // }

// import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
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
// import { FilePenLine, Plus, Loader2 } from 'lucide-react';
// import { addDays, addMonths, addWeeks, addYears, endOfDay, format, isWithinInterval, startOfDay, subDays, subMonths, subWeeks } from 'date-fns';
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

// // Define interfaces
// interface CustomField {
//   _id: string;
//   name: string;
//   label: string;
//   type: 'string' | 'number' | 'date' | 'dropdown' | 'boolean' | 'file';
//   required: boolean;
//   options?: string[];
// }

// interface Lead {
//   _id: string;
//   tenantId: string;
//   fixedFields: {
//     name: string;
//     email?: string;
//     phone?: string;
//     status: 'new' | 'contacted' | 'qualified' | 'lost';
//     source?: string;
//     followUpDate?: string;
//     leadType?: string;
//     leadSource?: string;
//     referredBy?: string;
//     nextFollowUp?: string;
//     assignee?: string;
//   };
//   customFields: Record<string, any>;
//   createdAt: string;
//   updatedAt: string;
// }

// interface Customer {
//   _id: string;
//   fixedFields: {
//     name: string;
//     email?: string;
//     phone?: string;
//   };
// }

// const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/leads`;
// const CUSTOMERS_API_URL = `${import.meta.env.VITE_API_URL}/api/customers`;
// const QUOTATIONS_API_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;
// const CUSTOM_FIELDS_URL = `${import.meta.env.VITE_API_URL}/api/custom-fields?module=leads`;
// const USERS_API_URL = `${import.meta.env.VITE_API_URL}/api/employees/`;

// export default function LeadsPage() {
//   const { token } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const [leads, setLeads] = useState<Lead[]>([]);
//   const [customFields, setCustomFields] = useState<CustomField[]>([]);
//   const [tempCustomFields, setTempCustomFields] = useState<CustomField[]>([]);
//   const [users, setUsers] = useState<{ _id: string; name?: string }[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [formError, setFormError] = useState<string | null>(null);
//   const [searchTerm, setSearchTerm] = useState<string>('');
//   const [statusFilter, setStatusFilter] = useState<string>('all');
//   const [leadSourceFilter, setLeadSourceFilter] = useState<string>('all');
//   const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
//   const [ nextFollowUpFilter, setNextFollowUpFilter] = useState<string>('all');
//   const [page, setPage] = useState(1);
//   const [editingLead, setEditingLead] = useState<Lead | null>(null);
//   const [showForm, setShowForm] = useState<boolean>(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const pageSize = 15;

//   // Form States
//   const [fixedFields, setFixedFields] = useState({
//     name: '',
//     email: '',
//     phone: '',
//     status: 'new' as 'new' | 'contacted' | 'qualified' | 'lost',
//     source: '',
//     followUpDate: null as Date | null,
//     leadType: '',
//     leadSource: '',
//     referredBy: '',
//     nextFollowUp: null as Date | null,
//     assignee: '',
//   });
//   const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});

//   // Dynamic options
//   const leadTypes = ['dealer', 'end-user', 'corporate', 'individual'];
//   const leadSources = ['personal', 'adwords', 'google', 'website', 'referral', 'web'];

//   const axiosInstance = axios.create({
//     baseURL: API_BASE_URL,
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });

//   // Validation schema
//   const leadSchema = z.object({
//     fixedFields: z.object({
//       name: z.string().min(1, 'Name is required'),
//       email: z.string().email('Invalid email').optional().or(z.literal('')),
//       phone: z.string().regex(/^\d{10}$/, 'Phone number must be 10 digits').optional().or(z.literal('')),
//       status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
//       source: z.string().optional(),
//       followUpDate: z.string().optional(),
//       leadType: z.string().optional(),
//       leadSource: z.string().optional(),
//       referredBy: z.string().optional(),
//       nextFollowUp: z.string().optional(),
//       assignee: z.string().optional(),
//     }),
//     customFields: z.record(z.any()).optional(),
//   });

//   // Fetch data
//   useEffect(() => {
//     const fetchData = async () => {
//       if (!token) {
//         setError('No authentication token available');
//         return;
//       }
//       setIsLoading(true);
//       try {
//         const [leadsResponse, usersResponse, customFieldsResponse] = await Promise.all([
//           axiosInstance.get('/'),
//           axios.get(USERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           axios.get(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
//         ]);

//         console.log("@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@", leadsResponse.data.leads)
//         setLeads(leadsResponse.data.leads?.filter((l: Lead) => l && l._id && l.tenantId && l.fixedFields?.name) || []);
//         setUsers(usersResponse.data.data?.filter((u: any) => u && u._id && u.name) || []);
//         setCustomFields(customFieldsResponse.data.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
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

//   // Set form fields when editing
//   // useEffect(() => {
//   //   if (editingLead) {
//   //     setFixedFields({
//   //       name: editingLead.fixedFields.name || '',
//   //       email: editingLead.fixedFields.email || '',
//   //       phone: editingLead.fixedFields.phone || '',
//   //       status: editingLead.fixedFields.status || 'new',
//   //       source: editingLead.fixedFields.source || '',
//   //       followUpDate: editingLead.fixedFields.followUpDate
//   //         ? new Date(editingLead.fixedFields.followUpDate)
//   //         : null,
//   //       leadType: editingLead.fixedFields.leadType || '',
//   //       leadSource: editingLead.fixedFields.leadSource || '',
//   //       referredBy: editingLead.fixedFields.referredBy || '',
//   //       nextFollowUp: editingLead.fixedFields.nextFollowUp
//   //         ? new Date(editingLead.fixedFields.nextFollowUp)
//   //         : null,
//   //       assignee: editingLead.fixedFields.assignee || '',
//   //     });
//   //     setCustomFieldsState(editingLead.customFields || {});
//   //     setShowForm(true);
//   //   } else {
//   //     setFixedFields({
//   //       name: '',
//   //       email: '',
//   //       phone: '',
//   //       status: 'new',
//   //       source: '',
//   //       followUpDate: null,
//   //       leadType: '',
//   //       leadSource: '',
//   //       referredBy: '',
//   //       nextFollowUp: null,
//   //       assignee: '',
//   //     });
//   //     setCustomFieldsState({});
//   //     setTempCustomFields([]);
//   //   }
//   //   setFormError(null);
//   // }, [editingLead]);


//   useEffect(() => {
//     if (editingLead) {
//       const parseDate = (dateStr?: string): Date | null => {
//         if (!dateStr) return null;
//         const parsed = new Date(dateStr);
//         return isNaN(parsed.getTime()) ? null : parsed;
//       };

//       setFixedFields({
//         name: editingLead.fixedFields.name || '',
//         email: editingLead.fixedFields.email || '',
//         phone: editingLead.fixedFields.phone || '',
//         status: editingLead.fixedFields.status || 'new',
//         source: editingLead.fixedFields.source || '',
//         followUpDate: parseDate(editingLead.fixedFields.followUpDate),
//         leadType: editingLead.fixedFields.leadType || '',
//         leadSource: editingLead.fixedFields.leadSource || '',
//         referredBy: editingLead.fixedFields.referredBy || '',
//         nextFollowUp: parseDate(editingLead.fixedFields.nextFollowUp),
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
//         leadSource: '',
//         referredBy: '',
//         nextFollowUp: null,
//         assignee: '',
//       });
//       setCustomFieldsState({});
//       setTempCustomFields([]);
//     }
//     setFormError(null);
//   }, [editingLead]);

//   const handleCloseForm = () => {
//     setEditingLead(null);
//     setShowForm(false);
//     setFormError(null);
//   };

//   const createCustomerFromLead = async (lead: Lead): Promise<string> => {
//     try {
//       // Check if customer exists
//       const customerResponse = await axios.get(CUSTOMERS_API_URL, {
//         headers: { Authorization: `Bearer ${token}` },
//         params: { email: lead.fixedFields.email },
//       });

//       const existingCustomer = customerResponse.data.data.find(
//         (c: Customer) => c.fixedFields.email === lead.fixedFields.email || c.fixedFields.phone === lead.fixedFields.phone
//       );

//       if (existingCustomer) {
//         return existingCustomer._id;
//       }

//       // Create new customer
//       const newCustomer = {
//         fixedFields: {
//           name: lead.fixedFields.name,
//           email: lead.fixedFields.email || '',
//           phone: lead.fixedFields.phone || '',
//         },
//         customFields: {},
//       };

//       const response = await axios.post(CUSTOMERS_API_URL, newCustomer, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       return response.data.data._id;
//     } catch (error: any) {
//       console.error('Error creating customer:', error);
//       throw new Error(error.response?.data?.message || 'Failed to create customer');
//     }
//   };

//   const generateQuotationNumber = () => {
//     return `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
//   };

//   const handleCreateQuotation = async (lead: Lead) => {
//     try {
//       // Create or get customer
//       const customerId = await createCustomerFromLead(lead);

//       // Create quotation
//       const quotationData = {
//         customerId,
//         quotationNumber: generateQuotationNumber(),
//         items: [
//           {
//             description: 'Default Item',
//             quantity: 1,
//             unitPrice: 0,
//             total: 0,
//           },
//         ],
//         totalAmount: 0,
//         status: 'draft',
//       };

//       await axios.post(QUOTATIONS_API_URL, quotationData, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       // Navigate to QuotationsPage with lead and customer data
//       navigate('/quotations', { state: { lead, customerId } });
//     } catch (error: any) {
//       console.error('Error creating quotation:', error);
//       setFormError(error.message || 'Failed to create quotation.');
//     }
//   };

//   const handleSubmit = useCallback(
//     async (e: React.FormEvent) => {
//       e.preventDefault();
//       setFormError(null);
//       setIsSubmitting(true);

//       // Validate form
//       try {
//         leadSchema.parse({
//           fixedFields: {
//             ...fixedFields,
//             followUpDate: fixedFields.followUpDate ? fixedFields.followUpDate.toISOString() : undefined,
//             nextFollowUp: fixedFields.nextFollowUp ? fixedFields.nextFollowUp.toISOString() : undefined,
//           },
//           customFields: customFieldsState,
//         });
//       } catch (error) {
//         if (error instanceof z.ZodError) {
//           setFormError(error.errors[0].message);
//           setIsSubmitting(false);
//           return;
//         }
//       }

//       // Validate custom fields
//       const requiredFields = customFields.filter((field) => field.required);
//       for (const field of requiredFields) {
//         if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
//           setFormError(`${field.label} is required.`);
//           setIsSubmitting(false);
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
//         if (tempCustomFields.length > 0) {
//           const customFieldsResponse = await axios.post(
//             CUSTOM_FIELDS_URL.split('?')[0],
//             {
//               module: 'leads',
//               fields: tempCustomFields.map((f) => ({ ...f, label: f.label || f.name })),
//             },
//             { headers: { Authorization: `Bearer ${token}` } }
//           );
//           if (!customFieldsResponse.data.success) {
//             throw new Error('Failed to update custom fields');
//           }
//           setCustomFields((prev) => [...prev, ...customFieldsResponse.data.fields]);
//           setTempCustomFields([]);
//         }

//         let updatedLead;
//         if (editingLead) {
//           const response = await axiosInstance.put(`/${editingLead._id}`, payload);
//           updatedLead = response.data.leads;
//         } else {
//           const response = await axiosInstance.post('/', payload);
//           updatedLead = response.data.leads;
//         }

//         // If the lead is qualified, initiate quotation
//         if (fixedFields.status === 'qualified') {
//           await handleCreateQuotation(updatedLead);
//         }

//         // Refresh leads
//         const response = await axiosInstance.get('/');
//         setLeads(response.data.leads || []);
//         handleCloseForm();
//       } catch (error: any) {
//         console.error('Error saving lead:', error);
//         setFormError(error.response?.data?.message || 'Failed to save lead.');
//       } finally {
//         setIsSubmitting(false);
//       }
//     },
//     [editingLead, fixedFields, customFieldsState, customFields, tempCustomFields, token, navigate]
//   );

//   const handleCustomFieldChange = (
//     fieldName: string,
//     value: string | number | boolean | string[] | Date | null
//   ) => {
//     setCustomFieldsState((prev) => ({
//       ...prev,
//       [fieldName]: value instanceof Date ? value.toISOString() : value,
//     }));
//   };

//   const filteredLeads = useMemo(() => {
//     let result = leads;
//     const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

//     if (lowerCaseSearchTerm) {
//       result = result.filter((lead) => {
//         const name = lead.fixedFields.name?.toLowerCase() || '';
//         const email = lead.fixedFields.email?.toLowerCase() || '';
//         const phone = lead.fixedFields.phone?.toLowerCase() || '';
//         const leadSource = lead.fixedFields.leadSource?.toLowerCase() || '';
//         const assignee = lead.fixedFields.assignee?.toLowerCase() || '';
//         const customFieldValues = Object.values(lead.customFields || {})
//           .join(' ')
//           .toLowerCase();
//         return (
//           name.includes(lowerCaseSearchTerm) ||
//           email.includes(lowerCaseSearchTerm) ||
//           phone.includes(lowerCaseSearchTerm) ||
//           leadSource.includes(lowerCaseSearchTerm) ||
//           assignee.includes(lowerCaseSearchTerm) ||
//           customFieldValues.includes(lowerCaseSearchTerm)
//         );
//       });
//     }

//     if (statusFilter !== 'all') {
//       result = result.filter((lead) => lead.fixedFields.status === statusFilter);
//     }
//     if (leadSourceFilter !== 'all') {
//       result = result.filter((lead) => lead.fixedFields.leadSource === leadSourceFilter);
//     }
//     if (assigneeFilter !== 'all') {
//       result = result.filter((lead) => lead.fixedFields.assignee === assigneeFilter);
//     }
//     if (nextFollowUpFilter !== 'all') {
//       const now = new Date();
//       let startDate: Date;
//       let endDate: Date;

//       switch (nextFollowUpFilter) {
//         case 'last24h':
//           startDate = subDays(startOfDay(now), 1);
//           endDate = endOfDay(now);
//           break;
//         case 'next24h':
//           startDate = startOfDay(now);
//           endDate = addDays(endOfDay(now), 1);
//           break;
//         case 'lastWeek':
//           startDate = subWeeks(startOfDay(now), 1);
//           endDate = endOfDay(now);
//           break;
//         case 'nextWeek':
//           startDate = startOfDay(now);
//           endDate = addWeeks(endOfDay(now), 1);
//           break;
//         case 'lastMonth':
//           startDate = subMonths(startOfDay(now), 1);
//           endDate = endOfDay(now);
//           break;
//         case 'nextMonth':
//           startDate = startOfDay(now);
//           endDate = addMonths(endOfDay(now), 1);
//           break;
//         default:
//           startDate = new Date(0); // A very old date to include all past dates
//           endDate = addYears(now, 100); // A very far-off future date
//           break;
//       }
//         result = result.filter((lead) => {
//         if (!lead.fixedFields.nextFollowUp) return false;
//         const followUpDate = new Date(lead.fixedFields.nextFollowUp);
//         return isWithinInterval(followUpDate, { start: startDate, end: endDate });
//         });
//     }


//     return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
//   }, [leads, searchTerm, statusFilter, leadSourceFilter, assigneeFilter]);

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
//         id: 'actions',
//         header: 'Actions',
//         cell: ({ row }) => (
//           <div className="flex gap-2">
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => setEditingLead(row.original)}
//               title="Edit Lead"
//             >
//               <FilePenLine className="h-4 w-4" />
//             </Button>
//             {row.original.fixedFields.status === 'qualified' && (
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={() => handleCreateQuotation(row.original)}
//                 title="Create Quotation"
//               >
//                 Create Quotation
//               </Button>
//             )}
//           </div>
//         ),
//       },
//     ],
//     []
//   );

//   const table = useReactTable({
//     data: paginatedLeads,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   const inputStyle = 'border rounded-md p-2';
//   const labelStyle = 'text-sm font-medium';

//   if (error) {
//     return <div className="text-red-500 p-4">{error}</div>;
//   }

//   return (
//     <ErrorBoundary>
//       <div className="p-4">
//         <div className="flex justify-between items-center mb-4">
//           <h1 className="text-2xl font-bold">Leads</h1>
//           <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
//             <Plus className="h-4 w-4" /> Add Lead
//           </Button>
//         </div>

//         <div className="grid gap-4 mb-4 md:grid-cols-4">
//           <Input
//             placeholder="Search leads..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className={inputStyle}
//           />
//           <Select value={statusFilter} onValueChange={setStatusFilter}>
//             <SelectTrigger className={inputStyle}>
//               <SelectValue placeholder="Filter by status" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Statuses</SelectItem>
//               <SelectItem value="new">New</SelectItem>
//               <SelectItem value="contacted">Contacted</SelectItem>
//               <SelectItem value="qualified">Qualified</SelectItem>
//               <SelectItem value="lost">Lost</SelectItem>
//             </SelectContent>
//           </Select>
//           <Select value={leadSourceFilter} onValueChange={setLeadSourceFilter}>
//             <SelectTrigger className={inputStyle}>
//               <SelectValue placeholder="Filter by lead source" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Sources</SelectItem>
//               {leadSources.map((source) => (
//                 <SelectItem key={source} value={source}>
//                   {source}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//           <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
//             <SelectTrigger className={inputStyle}>
//               <SelectValue placeholder="Filter by assignee" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Assignees</SelectItem>
//               {users.map((user) => (
//                 <SelectItem key={user._id} value={user._id}>
//                   {user.name || user._id}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//           <Select value={nextFollowUpFilter} onValueChange={setNextFollowUpFilter}>
//             <SelectTrigger className={inputStyle}>
//               <SelectValue placeholder="Filter by next follow-up" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All</SelectItem>
//               <SelectItem value="last24h">Last 24 hours</SelectItem>
//               <SelectItem value="next24h">Next 24 hours</SelectItem>
//               <SelectItem value="lastWeek">Last Week</SelectItem>
//               <SelectItem value="nextWeek">Next Week</SelectItem>
//               <SelectItem value="lastMonth">Last Month</SelectItem>
//               <SelectItem value="nextMonth">Next Month</SelectItem>
//             </SelectContent>
//           </Select>

//         </div>

//         {isLoading ? (
//           <div className="flex justify-center">
//             <Loader2 className="h-8 w-8 animate-spin" />
//           </div>
//         ) : (
//           <>
//             <Table>
//               <TableHeader>
//                 {table.getHeaderGroups().map((headerGroup) => (
//                   <TableRow key={headerGroup.id}>
//                     {headerGroup.headers.map((header) => (
//                       <TableHead key={header.id}>
//                         {header.isPlaceholder
//                           ? null
//                           : flexRender(header.column.columnDef.header, header.getContext())}
//                       </TableHead>
//                     ))}
//                   </TableRow>
//                 ))}
//               </TableHeader>
//               <TableBody>
//                 {table.getRowModel().rows.map((row) => (
//                   <TableRow key={row.id}>
//                     {row.getVisibleCells().map((cell) => (
//                       <TableCell key={cell.id}>
//                         {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                       </TableCell>
//                     ))}
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>

//             <div className="flex justify-between items-center mt-4">
//               <div>
//                 Page {page} of {totalPages}
//               </div>
//               <div className="flex gap-2">
//                 <Button
//                   variant="outline"
//                   disabled={page === 1}
//                   onClick={() => setPage((prev) => prev - 1)}
//                 >
//                   Previous
//                 </Button>
//                 <Button
//                   variant="outline"
//                   disabled={page === totalPages}
//                   onClick={() => setPage((prev) => prev + 1)}
//                 >
//                   Next
//                 </Button>
//               </div>
//             </div>
//           </>
//         )}

//         <Dialog open={showForm} onOpenChange={setShowForm}>
//           <DialogContent className="max-w-6xl">
//             <DialogHeader>
//               <DialogTitle>{editingLead ? 'Edit Lead' : 'Add Lead'}</DialogTitle>
//               <DialogDescription>
//                 Fill in the lead details below. Required fields are marked with an asterisk (*).
//               </DialogDescription>
//             </DialogHeader>
//             <div className="overflow-y-auto max-h-[70vh] pr-2">
//               <form onSubmit={handleSubmit} className="space-y-6">
//                 {formError && <div className="text-red-500">{formError}</div>}
//                 <div className="grid gap-6 mb-4 md:grid-cols-3">
//                   <div className="md:col-span-2">
//                     <label htmlFor="name" className={labelStyle}>
//                       Full Name <span className="text-red-500">*</span>
//                     </label>
//                     <Input
//                       id="name"
//                       value={fixedFields.name}
//                       onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
//                       placeholder="e.g., John Doe"
//                       className={inputStyle}
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label htmlFor="email" className={labelStyle}>
//                       Email
//                     </label>
//                     <Input
//                       id="email"
//                       type="email"
//                       value={fixedFields.email}
//                       onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
//                       placeholder="e.g., john.doe@example.com"
//                       className={inputStyle}
//                     />
//                   </div>
//                   <div>
//                     <label htmlFor="phone" className={labelStyle}>
//                       Phone
//                     </label>
//                     <Input
//                       id="phone"
//                       type="tel"
//                       value={fixedFields.phone}
//                       onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
//                       placeholder="e.g., 1234567890"
//                       className={inputStyle}
//                     />
//                   </div>
//                   <div>
//                     <label htmlFor="status" className={labelStyle}>
//                       Status
//                     </label>
//                     <Select
//                       value={fixedFields.status}
//                       onValueChange={(val) => setFixedFields({ ...fixedFields, status: val as any })}
//                     >
//                       <SelectTrigger className={inputStyle}>
//                         <SelectValue placeholder="Select status" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         <SelectItem value="new">New</SelectItem>
//                         <SelectItem value="contacted">Contacted</SelectItem>
//                         <SelectItem value="qualified">Qualified</SelectItem>
//                         <SelectItem value="lost">Lost</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   <div>
//                     <label htmlFor="source" className={labelStyle}>
//                       Source
//                     </label>
//                     <Input
//                       id="source"
//                       value={fixedFields.source}
//                       onChange={(e) => setFixedFields({ ...fixedFields, source: e.target.value })}
//                       placeholder="e.g., Website"
//                       className={inputStyle}
//                     />
//                   </div>
//                   <div>
//                     <label htmlFor="followUpDate" className={labelStyle}>
//                       Follow-Up Date
//                     </label>
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button
//                           variant="outline"
//                           className={`${inputStyle} justify-start text-left font-normal`}
//                         >
//                           {fixedFields.followUpDate
//                             ? format(fixedFields.followUpDate, 'MMM d, yyyy')
//                             : 'Select date'}
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-auto p-0" align="start">
//                         <Calendar
//                           mode="single"
//                           selected={fixedFields.followUpDate || undefined}
//                           onSelect={(date) => setFixedFields({ ...fixedFields, followUpDate: date || null })}
//                         />
//                       </PopoverContent>
//                     </Popover>
//                   </div>
//                   <div>
//                     <label htmlFor="leadType" className={labelStyle}>
//                       Lead Type
//                     </label>
//                     <Select
//                       value={fixedFields.leadType}
//                       onValueChange={(val) => setFixedFields({ ...fixedFields, leadType: val })}
//                     >
//                       <SelectTrigger className={inputStyle}>
//                         <SelectValue placeholder="Select lead type" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {leadTypes.map((type) => (
//                           <SelectItem key={type} value={type}>
//                             {type}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   <div>
//                     <label htmlFor="leadSource" className={labelStyle}>
//                       Lead Source
//                     </label>
//                     <Select
//                       value={fixedFields.leadSource}
//                       onValueChange={(val) => setFixedFields({ ...fixedFields, leadSource: val })}
//                     >
//                       <SelectTrigger className={inputStyle}>
//                         <SelectValue placeholder="Select lead source" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {leadSources.map((source) => (
//                           <SelectItem key={source} value={source}>
//                             {source}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   <div>
//                     <label htmlFor="referredBy" className={labelStyle}>
//                       Referred By
//                     </label>
//                     <Input
//                       id="referredBy"
//                       value={fixedFields.referredBy}
//                       onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
//                       placeholder="e.g., Jane Smith"
//                       className={inputStyle}
//                     />
//                   </div>
//                   <div>
//                     <label htmlFor="nextFollowUp" className={labelStyle}>
//                       Next Follow-Up
//                     </label>
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button
//                           variant="outline"
//                           className={`${inputStyle} justify-start text-left font-normal`}
//                         >
//                           {fixedFields.nextFollowUp
//                             ? format(fixedFields.nextFollowUp, 'MMM d, yyyy')
//                             : 'Select date'}
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-auto p-0" align="start">
//                         <Calendar
//                           mode="single"
//                           selected={fixedFields.nextFollowUp || undefined}
//                           onSelect={(date) => setFixedFields({ ...fixedFields, nextFollowUp: date || null })}
//                         />
//                       </PopoverContent>
//                     </Popover>
//                   </div>
//                   <div>
//                     <label htmlFor="assignee" className={labelStyle}>
//                       Assignee
//                     </label>
//                     <Select
//                       value={fixedFields.assignee}
//                       onValueChange={(val) => setFixedFields({ ...fixedFields, assignee: val })}
//                     >
//                       <SelectTrigger className={inputStyle}>
//                         <SelectValue placeholder="Select assignee" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {users.map((user) => (
//                           <SelectItem key={user._id} value={user._id}>
//                             {user.name || user._id}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   {customFields.map((field) => (
//                     <div key={field._id} className="flex flex-col space-y-1">
//                       <label htmlFor={`custom-${field.name}`} className={labelStyle}>
//                         {field.label} {field.required && <span className="text-red-500">*</span>}
//                       </label>
//                       {field.type === 'string' && (
//                         <Input
//                           type="text"
//                           id={`custom-${field.name}`}
//                           value={(customFieldsState[field.name] as string | undefined) || ''}
//                           onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                           placeholder={`Enter ${field.label}`}
//                           className={inputStyle}
//                           required={field.required}
//                         />
//                       )}
//                       {field.type === 'number' && (
//                         <Input
//                           type="number"
//                           id={`custom-${field.name}`}
//                           value={(customFieldsState[field.name] as number | undefined) || ''}
//                           onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
//                           placeholder={`Enter ${field.label}`}
//                           className={inputStyle}
//                           required={field.required}
//                         />
//                       )}
//                       {field.type === 'date' && (
//                         <Popover>
//                           <PopoverTrigger asChild>
//                             <Button
//                               variant="outline"
//                               className={`${inputStyle} justify-start text-left font-normal`}
//                             >
//                               {customFieldsState[field.name]
//                                 ? format(new Date(customFieldsState[field.name] as string), 'MMM d, yyyy')
//                                 : `Select ${field.label}`}
//                             </Button>
//                           </PopoverTrigger>
//                           <PopoverContent className="w-auto p-0" align="start">
//                             <Calendar
//                               mode="single"
//                               selected={
//                                 customFieldsState[field.name]
//                                   ? new Date(customFieldsState[field.name] as string)
//                                   : undefined
//                               }
//                               onSelect={(date) => handleCustomFieldChange(field.name, date || null)}
//                             />
//                           </PopoverContent>
//                         </Popover>
//                       )}
//                       {field.type === 'dropdown' && field.options && (
//                         <Select
//                           value={(customFieldsState[field.name] as string | undefined) || ''}
//                           onValueChange={(value) => handleCustomFieldChange(field.name, value)}
//                           required={field.required}
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue placeholder={`Select ${field.label}`} />
//                           </SelectTrigger>
//                           <SelectContent>
//                             {field.options.map((opt) => (
//                               <SelectItem key={opt} value={opt}>
//                                 {opt}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       )}
//                       {field.type === 'boolean' && (
//                         <Select
//                           value={customFieldsState[field.name]?.toString() || 'false'}
//                           onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
//                           required={field.required}
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="true">Yes</SelectItem>
//                             <SelectItem value="false">No</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       )}
//                       {field.type === 'file' && (
//                         <Input
//                           type="text"
//                           id={`custom-${field.name}`}
//                           value={(customFieldsState[field.name] as string | undefined) || ''}
//                           onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                           placeholder={`Enter file path for ${field.label}`}
//                           className={inputStyle}
//                           required={field.required}
//                         />
//                       )}
//                     </div>
//                   ))}
//                 </div>
//                 <DialogFooter>
//                   <Button type="button" variant="outline" onClick={handleCloseForm}>
//                     Cancel
//                   </Button>
//                   <Button type="submit" disabled={isSubmitting}>
//                     {isSubmitting ? (
//                       <Loader2 className="h-4 w-4 animate-spin mr-2" />
//                     ) : null}
//                     {isSubmitting ? 'Submitting...' : editingLead ? 'Update Lead' : 'Add Lead'}
//                   </Button>
//                 </DialogFooter>
//               </form>
//             </div>
//           </DialogContent>
//         </Dialog>
//       </div>
//     </ErrorBoundary>
//   );
// }

import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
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
import { FilePenLine, Plus, Loader2 } from 'lucide-react';
import { addDays, addMonths, addWeeks, addYears, endOfDay, format, isWithinInterval, startOfDay, subDays, subMonths, subWeeks } from 'date-fns';
import axios from 'axios';
import { z } from 'zod';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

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

interface Lead {
  _id: string;
  tenantId: string;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    status: 'new' | 'contacted' | 'qualified' | 'lost';
    source?: string;
    followUpDate?: string;
    leadType?: string;
    leadSource?: string;
    referredBy?: string;
    nextFollowUp?: string;
    assignee?: string;
  };
  customFields: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface Customer {
  _id: string;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
  };
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/leads`;
const CUSTOMERS_API_URL = `${import.meta.env.VITE_API_URL}/api/customers`;
const QUOTATIONS_API_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;
const CUSTOM_FIELDS_URL = `${import.meta.env.VITE_API_URL}/api/custom-fields?module=leads`;
const USERS_API_URL = `${import.meta.env.VITE_API_URL}/api/employees/`;

export default function LeadsPage() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [tempCustomFields, setTempCustomFields] = useState<CustomField[]>([]);
  const [users, setUsers] = useState<{ _id: string; name?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [leadSourceFilter, setLeadSourceFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [nextFollowUpFilter, setNextFollowUpFilter] = useState<string>('all');
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [page, setPage] = useState(1);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pageSize = 15;

  // Form States
  const [fixedFields, setFixedFields] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'new' as 'new' | 'contacted' | 'qualified' | 'lost',
    source: '',
    followUpDate: null as Date | null,
    leadType: '',
    leadSource: '',
    referredBy: '',
    nextFollowUp: null as Date | null,
    assignee: '',
  });
  const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});

  // Dynamic options
  const leadTypes = ['dealer', 'end-user', 'corporate', 'individual'];
  const leadSources = ['personal', 'adwords', 'google', 'website', 'referral', 'web'];

  const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // Validation schema
  const leadSchema = z.object({
    fixedFields: z.object({
      name: z.string().min(1, 'Name is required'),
      email: z.string().email('Invalid email').optional().or(z.literal('')),
      phone: z.string().regex(/^\d{10}$/, 'Phone number must be 10 digits').optional().or(z.literal('')),
      status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
      source: z.string().optional(),
      followUpDate: z.string().optional(),
      leadType: z.string().optional(),
      leadSource: z.string().optional(),
      referredBy: z.string().optional(),
      nextFollowUp: z.string().optional(),
      assignee: z.string().optional(),
    }),
    customFields: z.record(z.any()).optional(),
  });

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError('No authentication token available');
        return;
      }
      setIsLoading(true);
      try {
        const [leadsResponse, usersResponse, customFieldsResponse] = await Promise.all([
          axiosInstance.get('/'),
          axios.get(USERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        setLeads(leadsResponse.data.leads?.filter((l: Lead) => l && l._id && l.tenantId && l.fixedFields?.name) || []);
        setUsers(usersResponse.data.data?.filter((u: any) => u && u._id && u.name) || []);
        setCustomFields(customFieldsResponse.data.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
        setError(null);
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Error fetching data");
        console.error('Error fetching data:', error);
        setError(error.response?.data?.message || 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [token]);

  // Set form fields when editing
  useEffect(() => {
    if (editingLead) {
      const parseDate = (dateStr?: string): Date | null => {
        if (!dateStr) return null;
        const parsed = new Date(dateStr);
        return isNaN(parsed.getTime()) ? null : parsed;
      };

      setFixedFields({
        name: editingLead.fixedFields.name || '',
        email: editingLead.fixedFields.email || '',
        phone: editingLead.fixedFields.phone || '',
        status: editingLead.fixedFields.status || 'new',
        source: editingLead.fixedFields.source || '',
        followUpDate: parseDate(editingLead.fixedFields.followUpDate),
        leadType: editingLead.fixedFields.leadType || '',
        leadSource: editingLead.fixedFields.leadSource || '',
        referredBy: editingLead.fixedFields.referredBy || '',
        nextFollowUp: parseDate(editingLead.fixedFields.nextFollowUp),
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
        leadSource: '',
        referredBy: '',
        nextFollowUp: null,
        assignee: '',
      });
      setCustomFieldsState({});
      setTempCustomFields([]);
    }
    setFormError(null);
  }, [editingLead]);

  const handleCloseForm = () => {
    setEditingLead(null);
    setShowForm(false);
    setFormError(null);
  };

  const createCustomerFromLead = async (lead: Lead): Promise<string> => {
    try {
      // Check if customer exists
      const customerResponse = await axios.get(CUSTOMERS_API_URL, {
        headers: { Authorization: `Bearer ${token}` },
        params: { email: lead.fixedFields.email },
      });

      const existingCustomer = customerResponse.data.data.find(
        (c: Customer) => c.fixedFields.email === lead.fixedFields.email || c.fixedFields.phone === lead.fixedFields.phone
      );

      if (existingCustomer) {
        return existingCustomer._id;
      }

      // Create new customer
      const newCustomer = {
        fixedFields: {
          name: lead.fixedFields.name,
          email: lead.fixedFields.email || '',
          phone: lead.fixedFields.phone || '',
        },
        customFields: {},
      };

      const response = await axios.post(CUSTOMERS_API_URL, newCustomer, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return response.data.data._id;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error creating customer");
      console.error('Error creating customer:', error);
      throw new Error(error.response?.data?.message || 'Failed to create customer');
    }
  };

  const generateQuotationNumber = () => {
    return `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  };

  const handleCreateQuotation = async (lead: Lead) => {
    try {
      // Create or get customer
      const customerId = await createCustomerFromLead(lead);

      // Create quotation
      const quotationData = {
        customerId,
        quotationNumber: generateQuotationNumber(),
        items: [
          {
            description: 'Default Item',
            quantity: 1,
            unitPrice: 0,
            total: 0,
          },
        ],
        totalAmount: 0,
        status: 'draft',
      };

      await axios.post(QUOTATIONS_API_URL, quotationData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Navigate to QuotationsPage with lead and customer data
      navigate('/quotations', { state: { lead, customerId } });
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error creating quotation");
      console.error('Error creating quotation:', error);
      setFormError(error.message || 'Failed to create quotation.');
    }
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);
      setIsSubmitting(true);

      // Validate form
      try {
        leadSchema.parse({
          fixedFields: {
            ...fixedFields,
            followUpDate: fixedFields.followUpDate ? fixedFields.followUpDate.toISOString() : undefined,
            nextFollowUp: fixedFields.nextFollowUp ? fixedFields.nextFollowUp.toISOString() : undefined,
          },
          customFields: customFieldsState,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          toast.error(error.errors[0].message || "Validation error");
          setFormError(error.errors[0].message);
          setIsSubmitting(false);
          return;
        }
      }

      // Validate custom fields
      const requiredFields = customFields.filter((field) => field.required);
      for (const field of requiredFields) {
        if (!customFieldsState[field.name] && customFieldsState[field.name] !== false) {
          toast.error(`${field.label} is required.`);
          setFormError(`${field.label} is required.`);
          setIsSubmitting(false);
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
        if (tempCustomFields.length > 0) {
          const customFieldsResponse = await axios.post(
            CUSTOM_FIELDS_URL.split('?')[0],
            {
              module: 'leads',
              fields: tempCustomFields.map((f) => ({ ...f, label: f.label || f.name })),
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (!customFieldsResponse.data.success) {
            toast.error("Failed to update custom fields");
            throw new Error('Failed to update custom fields');
          }
          setCustomFields((prev) => [...prev, ...customFieldsResponse.data.fields]);
          setTempCustomFields([]);
        }

        let updatedLead;
        if (editingLead) {
          const response = await axiosInstance.put(`/${editingLead._id}`, payload);
          updatedLead = response.data.leads;
        } else {
          const response = await axiosInstance.post('/', payload);
          updatedLead = response.data.leads;
        }

        // If the lead is qualified, initiate quotation
        if (fixedFields.status === 'qualified') {
          await handleCreateQuotation(updatedLead);
        }

        // Refresh leads
        const response = await axiosInstance.get('/');
        setLeads(response.data.leads || []);
        handleCloseForm();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Error saving lead");
        console.error('Error saving lead:', error);
        setFormError(error.response?.data?.message || 'Failed to save lead.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingLead, fixedFields, customFieldsState, customFields, tempCustomFields, token, navigate]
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

  const filteredLeads = useMemo(() => {
    let result = leads;
    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

    if (lowerCaseSearchTerm) {
      result = result.filter((lead) => {
        const name = lead.fixedFields.name?.toLowerCase() || '';
        const email = lead.fixedFields.email?.toLowerCase() || '';
        const phone = lead.fixedFields.phone?.toLowerCase() || '';
        const leadSource = lead.fixedFields.leadSource?.toLowerCase() || '';
        const assignee = lead.fixedFields.assignee?.toLowerCase() || '';
        const customFieldValues = Object.values(lead.customFields || {})
          .join(' ')
          .toLowerCase();
        return (
          name.includes(lowerCaseSearchTerm) ||
          email.includes(lowerCaseSearchTerm) ||
          phone.includes(lowerCaseSearchTerm) ||
          leadSource.includes(lowerCaseSearchTerm) ||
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

    if (nextFollowUpFilter !== 'all') {
      const now = new Date();
      let startDate: Date;
      let endDate: Date;

      switch (nextFollowUpFilter) {
        case 'last24h':
          startDate = subDays(startOfDay(now), 1);
          endDate = endOfDay(now);
          break;
        case 'next24h':
          startDate = startOfDay(now);
          endDate = addDays(endOfDay(now), 1);
          break;
        case 'lastWeek':
          startDate = subWeeks(startOfDay(now), 1);
          endDate = endOfDay(now);
          break;
        case 'nextWeek':
          startDate = startOfDay(now);
          endDate = addWeeks(endOfDay(now), 1);
          break;
        case 'lastMonth':
          startDate = subMonths(startOfDay(now), 1);
          endDate = endOfDay(now);
          break;
        case 'nextMonth':
          startDate = startOfDay(now);
          endDate = addMonths(endOfDay(now), 1);
          break;
        case 'custom':
          if (customStartDate && customEndDate) {
            startDate = startOfDay(customStartDate);
            endDate = endOfDay(customEndDate);
          } else {
            return []; // No dates selected, so no leads to show
          }
          break;
        default:
          return result; // 'all' or any unhandled value
      }
      
      result = result.filter((lead) => {
        if (!lead.fixedFields.nextFollowUp) return false;
        const followUpDate = new Date(lead.fixedFields.nextFollowUp);
        // Normalize dates to ensure accurate comparison across timezones
        const normalizedFollowUpDate = new Date(
          followUpDate.getFullYear(),
          followUpDate.getMonth(),
          followUpDate.getDate()
        );
        return isWithinInterval(normalizedFollowUpDate, { start: startDate, end: endDate });
      });
    }

    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [leads, searchTerm, statusFilter, leadSourceFilter, assigneeFilter, nextFollowUpFilter, customStartDate, customEndDate]);

  const newLeadsCount = useMemo(() => leads.filter(lead => lead.fixedFields.status === 'new').length, [leads]);
  const paginatedLeads = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredLeads.slice(startIndex, startIndex + pageSize);
  }, [filteredLeads, page, pageSize]);

  const totalPages = useMemo(() => Math.ceil(filteredLeads.length / pageSize), [filteredLeads, pageSize]);

    const handleExport = () => {
    // Collect all headers, including custom field labels
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Status',
      'Source',
      'Follow Up Date',
      'Lead Type',
      'Lead Source',
      'Referred By',
      'Next Follow-Up',
      'Assignee',
      ...customFields.map(field => field.label),
    ];

    // Map the filtered leads to a flattened data structure for the export
    const exportData = filteredLeads.map(lead => {
      const rowData: Record<string, any> = {};
      
      // Add fixed fields
      rowData['Name'] = lead.fixedFields.name;
      rowData['Email'] = lead.fixedFields.email;
      rowData['Phone'] = lead.fixedFields.phone;
      rowData['Status'] = lead.fixedFields.status;
      rowData['Source'] = lead.fixedFields.source;
      rowData['Follow Up Date'] = lead.fixedFields.followUpDate ? format(new Date(lead.fixedFields.followUpDate), 'yyyy-MM-dd') : '';
      rowData['Lead Type'] = lead.fixedFields.leadType;
      rowData['Lead Source'] = lead.fixedFields.leadSource;
      rowData['Referred By'] = lead.fixedFields.referredBy;
      rowData['Next Follow-Up'] = lead.fixedFields.nextFollowUp ? format(new Date(lead.fixedFields.nextFollowUp), 'yyyy-MM-dd') : '';
      rowData['Assignee'] = users.find(u => u._id === lead.fixedFields.assignee)?.name || lead.fixedFields.assignee;
      
      // Add custom fields
      customFields.forEach(field => {
        let value = lead.customFields[field.name];
        if (field.type === 'date' && value) {
          value = format(new Date(value), 'yyyy-MM-dd');
        } else if (field.type === 'boolean') {
          value = value ? 'Yes' : 'No';
        }
        rowData[field.label] = value || '';
      });
      
      return rowData;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
    
    // Convert workbook to a binary array
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    
    // Save the file with a specific name
    saveAs(data, 'leads_export.xlsx');
  };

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
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingLead(row.original)}
              title="Edit Lead"
            >
              <FilePenLine className="h-4 w-4" />
            </Button>
            {row.original.fixedFields.status === 'qualified' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCreateQuotation(row.original)}
                title="Create Quotation"
              >
                Create Quotation
              </Button>
            )}
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: paginatedLeads,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const inputStyle = 'border rounded-md p-2';
  const labelStyle = 'text-sm font-medium';

  if (error) {
    return <div className="text-red-500 p-4">{error}</div>;
  }

  return (
    <ErrorBoundary>
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Leads</h1>
          <div className='flex flex-col gap-2'>
            <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add Lead
            </Button>
            <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
              Export to Excel
            </Button>

          </div>
        </div>

        <div className="grid gap-2 mb-4 md:grid-cols-6 block">
          <Input
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={inputStyle}
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className={inputStyle}>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
          <Select value={leadSourceFilter} onValueChange={setLeadSourceFilter}>
            <SelectTrigger className={inputStyle}>
              <SelectValue placeholder="Filter by lead source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              {leadSources.map((source) => (
                <SelectItem key={source} value={source}>
                  {source}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className={inputStyle}>
              <SelectValue placeholder="Filter by assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignees</SelectItem>
              {users.map((user) => (
                <SelectItem key={user._id} value={user._id}>
                  {user.name || user._id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={nextFollowUpFilter} onValueChange={setNextFollowUpFilter}>
            <SelectTrigger className={inputStyle}>
              <SelectValue placeholder="Filter by next follow-up" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Leads</SelectItem>
              <SelectItem value="last24h">Last 24 hours</SelectItem>
              <SelectItem value="next24h">Next 24 hours</SelectItem>
              <SelectItem value="lastWeek">Last Week</SelectItem>
              <SelectItem value="nextWeek">Next Week</SelectItem>
              <SelectItem value="lastMonth">Last Month</SelectItem>
              <SelectItem value="nextMonth">Next Month</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {nextFollowUpFilter === 'custom' && (
          <div className="grid gap-4 mb-4 md:grid-cols-2">
            <div>
              <label htmlFor="startDate" className={labelStyle}>Start Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`${inputStyle} justify-start text-left font-normal`}
                  >
                    {customStartDate ? format(customStartDate, 'MMM d, yyyy') : 'Select start date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={customStartDate || undefined}
                    onSelect={(date) => setCustomStartDate(date || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label htmlFor="endDate" className={labelStyle}>End Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`${inputStyle} justify-start text-left font-normal`}
                  >
                    {customEndDate ? format(customEndDate, 'MMM d, yyyy') : 'Select end date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={customEndDate || undefined}
                    onSelect={(date) => setCustomEndDate(date || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        )}
        {newLeadsCount > 0 && (
          <Alert className="mb-4 ">
            {/* bg-gradient-to-r from-red-200 via-orange-300 to-red-400 */}
            <AlertTitle className="">New Leads Available!</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              You have {newLeadsCount} new lead{newLeadsCount > 1 ? 's' : ''} that need to be followed up on.
              <Button onClick={() => setStatusFilter('new')} variant="outline">
                Proceed
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <>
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

            <div className="flex justify-between items-center mt-4">
              <div>
                Page {page} of {totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((prev) => prev - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}

        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-6xl">
            <DialogHeader>
              <DialogTitle>{editingLead ? 'Edit Lead' : 'Add Lead'}</DialogTitle>
              <DialogDescription>
                Fill in the lead details below. Required fields are marked with an asterisk (*).
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[70vh] pr-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                {formError && <div className="text-red-500">{formError}</div>}
                <div className="grid gap-6 mb-4 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <label htmlFor="name" className={labelStyle}>
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="name"
                      value={fixedFields.name}
                      onChange={(e) => setFixedFields({ ...fixedFields, name: e.target.value })}
                      placeholder="e.g., John Doe"
                      className={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className={labelStyle}>
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      value={fixedFields.email}
                      onChange={(e) => setFixedFields({ ...fixedFields, email: e.target.value })}
                      placeholder="e.g., john.doe@example.com"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className={labelStyle}>
                      Phone
                    </label>
                    <Input
                      id="phone"
                      type="tel"
                      value={fixedFields.phone}
                      onChange={(e) => setFixedFields({ ...fixedFields, phone: e.target.value })}
                      placeholder="e.g., 1234567890"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="status" className={labelStyle}>
                      Status
                    </label>
                    <Select
                      value={fixedFields.status}
                      onValueChange={(val) => setFixedFields({ ...fixedFields, status: val as any })}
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
                  <div>
                    <label htmlFor="source" className={labelStyle}>
                      Source
                    </label>
                    <Input
                      id="source"
                      value={fixedFields.source}
                      onChange={(e) => setFixedFields({ ...fixedFields, source: e.target.value })}
                      placeholder="e.g., Website"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="followUpDate" className={labelStyle}>
                      Follow-Up Date
                    </label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={`${inputStyle} justify-start text-left font-normal`}
                        >
                          {fixedFields.followUpDate
                            ? format(fixedFields.followUpDate, 'MMM d, yyyy')
                            : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={fixedFields.followUpDate || undefined}
                          onSelect={(date) => setFixedFields({ ...fixedFields, followUpDate: date || null })}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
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
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label htmlFor="leadSource" className={labelStyle}>
                      Lead Source
                    </label>
                    <Select
                      value={fixedFields.leadSource}
                      onValueChange={(val) => setFixedFields({ ...fixedFields, leadSource: val })}
                    >
                      <SelectTrigger className={inputStyle}>
                        <SelectValue placeholder="Select lead source" />
                      </SelectTrigger>
                      <SelectContent>
                        {leadSources.map((source) => (
                          <SelectItem key={source} value={source}>
                            {source}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label htmlFor="referredBy" className={labelStyle}>
                      Referred By
                    </label>
                    <Input
                      id="referredBy"
                      value={fixedFields.referredBy}
                      onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
                      placeholder="e.g., Jane Smith"
                      className={inputStyle}
                    />
                  </div>
                  <div>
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
                  <div>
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
                        {users.map((user) => (
                          <SelectItem key={user._id} value={user._id}>
                            {user.name || user._id}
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
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {isSubmitting ? 'Submitting...' : editingLead ? 'Update Lead' : 'Add Lead'}
                  </Button>
                </DialogFooter>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  );
}