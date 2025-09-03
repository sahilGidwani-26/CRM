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
// import { FilePenLine, Plus } from 'lucide-react';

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

// interface ServiceInfo {
//   service?: string;
//   tags?: string[];
//   hardwareConfigurations?: string;
//   remarks?: string;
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
//   customFields: Record<string, any>;
// }

// interface User {
//   _id: string;
//   name?: string;
// }

// interface Job {
//   _id: string;
//   tenantId: string;
//   fixedFields: {
//     customer: Customer | string | null;
//     source: string;
//     referredBy?: string;
//     serviceType: 'Carried by User' | 'Courier' | 'On Site' | 'Pickup';
//     jobType: 'AMC' | 'Free' | 'No Warranty' | 'Return' | 'Warranty';
//     assignee: User | string | null;
//     status: 'open' | 'in-progress' | 'completed';
//     title: string;
//     description?: string;
//     priority: 'low' | 'medium' | 'high';
//     dueDate?: string;
//     comments?: string[];
//     serviceInfo?: ServiceInfo;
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

// const API_BASE_URL = 'http://localhost:5000/api/jobs';
// const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=jobs';
// const USERS_API_URL = 'http://localhost:5000/api/employee/getemployee';
// const CLIENTS_API_URL = 'http://localhost:5000/api/customers';

// export default function JobsPage() {
//   const { token } = useContext(AuthContext);
//   const [jobs, setJobs] = useState<Job[]>([]);
//   const [editingJob, setEditingJob] = useState<Job | null>(null);
//   const [showForm, setShowForm] = useState<boolean>(false);
//   const [showCustomerForm, setShowCustomerForm] = useState<boolean>(false);
//   const [users, setUsers] = useState<User[]>([]);
//   const [clients, setClients] = useState<Customer[]>([]);
//   const [customFields, setCustomFields] = useState<CustomField[]>([]);
//   const [tempCustomFields, setTempCustomFields] = useState<TempCustomField[]>([]);
//   const [customerCustomFields, setCustomerCustomFields] = useState<CustomField[]>([]);
//   const [customerTempCustomFields, setCustomerTempCustomFields] = useState<TempCustomField[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [searchTerm, setSearchTerm] = useState<string>('');
//   const [page, setPage] = useState(1);
//   const pageSize = 15;

//   // Job Form States
//   const [fixedFields, setFixedFields] = useState({
//     title: '',
//     description: '',
//     customer: '',
//     source: '',
//     referredBy: '',
//     serviceType: 'On Site' as Job['fixedFields']['serviceType'],
//     jobType: 'Warranty' as Job['fixedFields']['jobType'],
//     assignee: '',
//     status: 'open' as Job['fixedFields']['status'],
//     priority: 'medium' as Job['fixedFields']['priority'],
//     dueDate: '',
//     comments: [] as string[],
//     serviceInfo: {} as ServiceInfo,
//   });
//   const [customFieldsState, setCustomFieldsState] = useState<Record<string, string | number | boolean | string[]>>({});

//   // Customer Form States
//   const [customerFixedFields, setCustomerFixedFields] = useState({
//     name: '',
//     email: '',
//     phone: '',
//     address: '',
//     company: '',
//   });
//   const [customerCustomFieldsState, setCustomerCustomFieldsState] = useState<
//     Record<string, string | number | boolean | string[]>
//   >({});

//   useEffect(() => {
//     const fetchData = async () => {
//       if (!token) {
//         setError('No authentication token available');
//         return;
//       }
//       try {
//         const [jobsResponse, usersResponse, clientsResponse, customFieldsResponse, customerCustomFieldsResponse] = await Promise.all([
//           fetch(API_BASE_URL, {
//             headers: { Authorization: `Bearer ${token}` },
//           }),
//           fetch(USERS_API_URL, {
//             headers: { Authorization: `Bearer ${token}` },
//           }),
//           fetch(CLIENTS_API_URL, {
//             headers: { Authorization: `Bearer ${token}` },
//           }),
//           fetch(CUSTOM_FIELDS_URL, {
//             headers: { Authorization: `Bearer ${token}` },
//           }),
//           fetch(`${import.meta.env.VITE_API_URL}/api/custom-fields?module=customers`, { // CHANGED
//             headers: { Authorization: `Bearer ${token}` },
//           }),
//         ]);

//         if (!jobsResponse.ok) {
//           const errorData = await jobsResponse.json();
//           throw new Error(errorData.message || 'Failed to fetch jobs');
//         }
//         const jobsData = await jobsResponse.json();
//         setJobs(jobsData.jobs?.filter((j: Job) => j && j._id && j.tenantId && j.fixedFields?.title) || []);

//         if (usersResponse.ok) {
//           const usersData = await usersResponse.json();
//           setUsers(usersData.data?.filter((u: User) => u && u._id && u.name) || []);
//         } else {
//           console.error('Failed to fetch users:', await usersResponse.text());
//           setUsers([]);
//         }

//         if (clientsResponse.ok) {
//           const clientsData = await clientsResponse.json();
//           setClients(clientsData.customers?.filter((c: Customer) => c && c._id && c.fixedFields?.name) || []);
//         } else {
//           console.error('Failed to fetch clients:', await clientsResponse.text());
//           setClients([]);
//         }

//         if (customFieldsResponse.ok) {
//           const customFieldsData = await customFieldsResponse.json();
//           setCustomFields(customFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
//         } else {
//           console.error('Failed to fetch job custom fields:', await customFieldsResponse.text());
//           setCustomFields([]);
//         }

//         if (customerCustomFieldsResponse.ok) {
//           const customerCustomFieldsData = await customerCustomFieldsResponse.json();
//           setCustomerCustomFields(customerCustomFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
//         } else {
//           console.error('Failed to fetch customer custom fields:', await customerCustomFieldsResponse.text());
//           setCustomerCustomFields([]);
//         }

//         setError(null);
//       } catch (error: any) {
//         console.error('Error fetching data:', error);
//         setError(error.message || 'Failed to load data');
//       }
//     };
//     fetchData();
//   }, [token]);

//   useEffect(() => {
//     if (editingJob) {
//       setFixedFields({
//         title: editingJob.fixedFields.title || '',
//         description: editingJob.fixedFields.description || '',
//         customer: typeof editingJob.fixedFields.customer === 'string' ? editingJob.fixedFields.customer : editingJob.fixedFields.customer?._id || '',
//         source: editingJob.fixedFields.source || '',
//         referredBy: editingJob.fixedFields.referredBy || '',
//         serviceType: editingJob.fixedFields.serviceType || 'On Site',
//         jobType: editingJob.fixedFields.jobType || 'Warranty',
//         assignee: typeof editingJob.fixedFields.assignee === 'string' ? editingJob.fixedFields.assignee : editingJob.fixedFields.assignee?._id || '',
//         status: editingJob.fixedFields.status || 'open',
//         priority: editingJob.fixedFields.priority || 'medium',
//         dueDate: editingJob.fixedFields.dueDate ? new Date(editingJob.fixedFields.dueDate).toISOString().split('T')[0] : '',
//         comments: editingJob.fixedFields.comments || [],
//         serviceInfo: editingJob.fixedFields.serviceInfo || {},
//       });
//       setCustomFieldsState(editingJob.customFields || {});
//       setShowForm(true);
//     } else {
//       setFixedFields({
//         title: '',
//         description: '',
//         customer: '',
//         source: '',
//         referredBy: '',
//         serviceType: 'On Site',
//         jobType: 'Warranty',
//         assignee: '',
//         status: 'open',
//         priority: 'medium',
//         dueDate: '',
//         comments: [],
//         serviceInfo: {},
//       });
//       setCustomFieldsState({});
//       setTempCustomFields([]);
//     }
//   }, [editingJob]);

//   const handleCloseForm = () => {
//     setEditingJob(null);
//     setShowForm(false);
//   };

//   const handleCloseCustomerForm = () => {
//     setShowCustomerForm(false);
//     setCustomerFixedFields({ name: '', email: '', phone: '', address: '', company: '' });
//     setCustomerCustomFieldsState({});
//     setCustomerTempCustomFields([]);
//   };

//   const handleSubmitJob = useCallback(
//     async (e: React.FormEvent) => {
//       e.preventDefault();
//       if (!fixedFields.title.trim() || !fixedFields.customer || !fixedFields.assignee) {
//         alert('Title, Customer, and Assignee are required.');
//         return;
//       }

//       const objectIdRegex = /^[0-9a-fA-F]{24}$/;
//       let errorMessage = '';
//       if (!objectIdRegex.test(fixedFields.customer)) errorMessage += 'Invalid customer selected. ';
//       if (!objectIdRegex.test(fixedFields.assignee)) errorMessage += 'Invalid assignee selected. ';
//       if (errorMessage) {
//         alert(`${errorMessage}Please choose valid options from the lists.`);
//         return;
//       }

//       const requiredFields = customFields.filter((field) => field.required);
//       for (const field of requiredFields) {
//         if (!customFieldsState[field.name]) {
//           alert(`${field.label} is required.`);
//           return;
//         }
//       }

//       const jobData = {
//         fixedFields: {
//           ...fixedFields,
//           dueDate: fixedFields.dueDate ? new Date(fixedFields.dueDate).toISOString() : undefined,
//           comments: fixedFields.comments.length ? fixedFields.comments : undefined,
//           serviceInfo: Object.keys(fixedFields.serviceInfo).length ? fixedFields.serviceInfo : undefined,
//         },
//         customFields: customFieldsState,
//       };

//       try {
//         if (tempCustomFields.length > 0) {
//           const customFieldsResponse = await fetch(CUSTOM_FIELDS_URL.split('?')[0], {
//             method: 'POST',
//             headers: {
//               'Content-Type': 'application/json',
//               Authorization: `Bearer ${token}`
//             },
//             body: JSON.stringify({
//               module: 'jobs',
//               fields: tempCustomFields.map(f => ({ ...f, label: f.label || f.name }))
//             }),
//           });
//           if (!customFieldsResponse.ok) throw new Error('Failed to update custom fields');
//           const newFields = await customFieldsResponse.json();
//           setCustomFields((prev) => [...prev, ...newFields.data]);
//           setTempCustomFields([]);
//         }

//         const url = editingJob ? `${API_BASE_URL}/${editingJob._id}` : API_BASE_URL;
//         const method = editingJob ? 'PUT' : 'POST';
//         const response = await fetch(url, {
//           method,
//           headers: {
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${token}`
//           },
//           body: JSON.stringify(jobData),
//         });

//         if (!response.ok) {
//           const errorData = await response.json();
//           throw new Error(errorData.message || 'Failed to save job');
//         }
//         const savedJobResponse = await response.json();
//         const savedJob: Job = savedJobResponse.data;

//         if (editingJob) {
//           setJobs((prev) => prev.map((j) => (j._id === savedJob._id ? savedJob : j)));
//         } else {
//           setJobs((prev) => [savedJob, ...prev]);
//         }
//         handleCloseForm();
//       } catch (error: any) {
//         console.error('Error saving job:', error);
//         alert(error.message || 'Failed to save job.');
//       }
//     },
//     [editingJob, fixedFields, customFieldsState, token, customFields, tempCustomFields]
//   );

//   const handleSubmitCustomer = useCallback(
//     async (e: React.FormEvent) => {
//       e.preventDefault();
//       if (!customerFixedFields.name.trim()) {
//         alert('Customer Name is required.');
//         return;
//       }

//       const requiredFields = customerCustomFields.filter((field) => field.required);
//       for (const field of requiredFields) {
//         if (!customerCustomFieldsState[field.name]) {
//           alert(`${field.label} is required.`);
//           return;
//         }
//       }

//       const customerData = {
//         fixedFields: {
//           ...customerFixedFields,
//           email: customerFixedFields.email || undefined,
//           phone: customerFixedFields.phone || undefined,
//           address: customerFixedFields.address || undefined,
//           company: customerFixedFields.company || undefined,
//         },
//         customFields: customerCustomFieldsState,
//       };

//       try {
//         if (customerTempCustomFields.length > 0) {
//           const customFieldsResponse = await fetch('http://localhost:5000/api/custom-fields', {
//             method: 'POST',
//             headers: {
//               'Content-Type': 'application/json',
//               Authorization: `Bearer ${token}`
//             },
//             body: JSON.stringify({
//               module: 'customers',
//               fields: customerTempCustomFields.map(f => ({ ...f, label: f.label || f.name }))
//             }),
//           });
//           if (!customFieldsResponse.ok) throw new Error('Failed to update custom fields');
//           const newFields = await customFieldsResponse.json();
//           setCustomerCustomFields((prev) => [...prev, ...newFields.data]);
//           setCustomerTempCustomFields([]);
//         }

//         const response = await fetch(CLIENTS_API_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${token}`
//           },
//           body: JSON.stringify(customerData),
//         });

//         if (!response.ok) {
//           const errorData = await response.json();
//           throw new Error(errorData.message || 'Failed to save customer');
//         }
//         const savedCustomerResponse = await response.json();
//         const savedCustomer: Customer = savedCustomerResponse.data;

//         setClients((prev) => [savedCustomer, ...prev]);
//         setFixedFields((prev) => ({ ...prev, customer: savedCustomer._id }));
//         handleCloseCustomerForm();
//       } catch (error: any) {
//         console.error('Error saving customer:', error);
//         alert(error.message || 'Failed to save customer.');
//       }
//     },
//     [customerFixedFields, customerCustomFieldsState, customerTempCustomFields, token, customerCustomFields]
//   );

//   const handleCustomFieldChange = (fieldName: string, value: string | number | boolean | string[]) => {
//     setCustomFieldsState((prev) => ({
//       ...prev,
//       [fieldName]: value,
//     }));
//   };

//   const handleCustomerCustomFieldChange = (fieldName: string, value: string | number | boolean | string[]) => {
//     setCustomerCustomFieldsState((prev) => ({
//       ...prev,
//       [fieldName]: value,
//     }));
//   };

//   const handleServiceInfoChange = (field: keyof ServiceInfo, value: string | string[]) => {
//     setFixedFields((prev) => ({
//       ...prev,
//       serviceInfo: { ...prev.serviceInfo, [field]: value },
//     }));
//   };

//   const handleAddCustomField = (type: 'job' | 'customer') => {
//     const newField: TempCustomField = {
//       id: crypto.randomUUID(),
//       name: '',
//       label: '',
//       type: 'string',
//       required: false,
//     };
//     if (type === 'job') {
//       setTempCustomFields((prev) => [...prev, newField]);
//     } else {
//       setCustomerTempCustomFields((prev) => [...prev, newField]);
//     }
//   };

//   const handleTempFieldChange = (
//     id: string,
//     field: keyof TempCustomField,
//     value: string | boolean | string[],
//     type: 'job' | 'customer'
//   ) => {
//     const updateFn = type === 'job' ? setTempCustomFields : setCustomerTempCustomFields;
//     updateFn((prev) =>
//       prev.map((f) =>
//         f.id === id
//           ? {
//             ...f,
//             [field]: field === 'required' ? value === 'true' : field === 'options' ? (value as string[]).filter(Boolean) : value,
//           }
//           : f
//       )
//     );
//   };

//   const handleRemoveCustomField = (id: string, type: 'job' | 'customer') => {
//     if (type === 'job') {
//       setTempCustomFields((prev) => prev.filter((f) => f.id !== id));
//     } else {
//       setCustomerTempCustomFields((prev) => prev.filter((f) => f.id !== id));
//     }
//   };

//   const filteredJobs = useMemo(() => {
//     let result = jobs || [];
//     const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
//     if (lowerCaseSearchTerm) {
//       result = result.filter((job) => {
//         const title = job.fixedFields.title || '';
//         const clientName = typeof job.fixedFields.customer === 'string'
//           ? clients.find((c) => c._id === job.fixedFields.customer)?.fixedFields?.name || ''
//           : job.fixedFields.customer?.fixedFields?.name || '';
//         const assigneeName = typeof job.fixedFields.assignee === 'string'
//           ? users.find((u) => u._id === job.fixedFields.assignee)?.name || ''
//           : job.fixedFields.assignee?.name || '';
//         const customFieldValues = Object.values(job.customFields || {}).join(' ').toLowerCase();
//         return (
//           title.toLowerCase().includes(lowerCaseSearchTerm) ||
//           clientName.toLowerCase().includes(lowerCaseSearchTerm) ||
//           assigneeName.toLowerCase().includes(lowerCaseSearchTerm) ||
//           customFieldValues.includes(lowerCaseSearchTerm)
//         );
//       });
//     }
//     return result.sort((a, b) => {
//       const statusOrder = { completed: 3, 'in-progress': 2, open: 1 };
//       return (
//         statusOrder[b.fixedFields.status] - statusOrder[a.fixedFields.status] ||
//         (a.fixedFields.dueDate ? new Date(a.fixedFields.dueDate).getTime() : Infinity) -
//         (b.fixedFields.dueDate ? new Date(b.fixedFields.dueDate).getTime() : Infinity)
//       );
//     });
//   }, [jobs, searchTerm, users, clients]);

//   const paginatedJobs = useMemo(() => {
//     const startIndex = (page - 1) * pageSize;
//     return filteredJobs.slice(startIndex, startIndex + pageSize);
//   }, [filteredJobs, page, pageSize]);

//   const totalPages = useMemo(() => Math.ceil(filteredJobs.length / pageSize), [filteredJobs, pageSize]);

//   const columns: ColumnDef<Job>[] = useMemo(
//     () => [
//       {
//         accessorKey: 'fixedFields.title',
//         header: 'Title',
//         cell: ({ row }) => row.original.fixedFields.title || 'N/A',
//       },
//       {
//         accessorKey: 'fixedFields.customer',
//         header: 'Customer',
//         cell: ({ row }) => {
//           const customer = row.original.fixedFields.customer;
//           if (typeof customer === 'string') {
//             return clients.find((c) => c._id === customer)?.fixedFields?.name || 'N/A';
//           }
//           return customer?.fixedFields?.name || 'N/A';
//         },
//       },
//       {
//         accessorKey: 'fixedFields.assignee',
//         header: 'Assignee',
//         cell: ({ row }) => {
//           const assignee = row.original.fixedFields.assignee;
//           if (typeof assignee === 'string') {
//             return users.find((u) => u._id === assignee)?.name || 'N/A';
//           }
//           return assignee?.name || 'N/A';
//         },
//       },
//       {
//         accessorKey: 'fixedFields.priority',
//         header: 'Priority',
//         cell: ({ row }) => (
//           <span
//             className={`px-2 py-0.5 text-xs font-semibold rounded-full ${row.original.fixedFields.priority === 'high'
//                 ? 'bg-red-100 text-red-600'
//                 : row.original.fixedFields.priority === 'medium'
//                   ? 'bg-yellow-100 text-yellow-600'
//                   : 'bg-gray-100 text-gray-600'
//               }`}
//           >
//             {row.original.fixedFields.priority || 'N/A'}
//           </span>
//         ),
//       },
//       {
//         accessorKey: 'fixedFields.status',
//         header: 'Status',
//         cell: ({ row }) => (
//           <span
//             className={`px-2 py-1 text-xs font-semibold rounded-sm ${row.original.fixedFields.status === 'completed'
//                 ? 'bg-green-100 text-green-600'
//                 : row.original.fixedFields.status === 'in-progress'
//                   ? 'bg-yellow-100 text-yellow-600'
//                   : 'bg-gray-100 text-gray-600'
//               }`}
//           >
//             {row.original.fixedFields.status || 'N/A'}
//           </span>
//         ),
//       },
//       {
//         accessorKey: 'fixedFields.dueDate',
//         header: 'Due Date',
//         cell: ({ row }) =>
//           row.original.fixedFields.dueDate
//             ? new Date(row.original.fixedFields.dueDate).toLocaleDateString()
//             : 'N/A',
//       },
//       {
//         id: 'actions',
//         header: 'Actions',
//         cell: ({ row }) => (
//           <Button variant="outline" size="sm" onClick={() => setEditingJob(row.original)}>
//             <FilePenLine className="h-4 w-4" />
//           </Button>
//         ),
//       },
//     ],
//     [clients, users]
//   );

//   const table = useReactTable({
//     data: paginatedJobs,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   const inputStyle = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
//   const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

//   return (
//     <ErrorBoundary>
//       <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
//         <header className="flex justify-between items-center mb-8 pb-4 border-b">
//           <h1 className="text-2xl font-bold text-gray-800">Jobs</h1>
//         </header>
//         <div className="max-w-full mx-auto">
//           {error && <div className="text-red-500 mb-4">{error}</div>}
//           <div className="mb-8 flex flex-wrap gap-4 items-end">
//             <div className="flex-1 min-w-[200px]">
//               <label htmlFor="search" className={labelStyle}>
//                 Search Jobs
//               </label>
//               <Input
//                 id="search"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 placeholder="Search by title, client, assignee, or custom fields..."
//                 className={inputStyle}
//               />
//             </div>
//             <div className="flex gap-2">
//               <Button
//                 variant="outline"
//                 onClick={() => setSearchTerm('')}
//               >
//                 Clear Search
//               </Button>
//               <Button
//                 onClick={() => {
//                   setEditingJob(null);
//                   setShowForm(true);
//                 }}
//               >
//                 Add New Job
//               </Button>
//             </div>
//           </div>

//           <div className="rounded-md border overflow-x-auto">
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
//                 {table.getRowModel().rows.length ? (
//                   table.getRowModel().rows.map((row) => (
//                     <TableRow key={row.id}>
//                       {row.getVisibleCells().map((cell) => (
//                         <TableCell key={cell.id}>
//                           {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                         </TableCell>
//                       ))}
//                     </TableRow>
//                   ))
//                 ) : (
//                   <TableRow>
//                     <TableCell colSpan={columns.length} className="h-24 text-center">
//                       {error || 'No jobs found!'}
//                     </TableCell>
//                   </TableRow>
//                 )}
//               </TableBody>
//             </Table>
//           </div>
//           {totalPages > 1 && (
//             <div className="flex justify-between items-center mt-4">
//               <Button
//                 variant="outline"
//                 onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
//                 disabled={page === 1}
//               >
//                 Previous
//               </Button>
//               <div className="flex gap-2">
//                 {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
//                   <Button
//                     key={pageNum}
//                     variant={page === pageNum ? 'default' : 'outline'}
//                     onClick={() => setPage(pageNum)}
//                   >
//                     {pageNum}
//                   </Button>
//                 ))}
//               </div>
//               <Button
//                 variant="outline"
//                 onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
//                 disabled={page === totalPages}
//               >
//                 Next
//               </Button>
//             </div>
//           )}

//           {/* Job Form Dialog */}
//           <Dialog open={showForm} onOpenChange={setShowForm}>
//             <DialogContent className="max-w-6xl">
//               <DialogHeader>
//                 <DialogTitle>{editingJob ? 'Edit Job' : 'Add Job'}</DialogTitle>
//                 <DialogDescription>
//                   {editingJob ? 'Update the job details below.' : 'Fill in the details to add a new job.'}
//                 </DialogDescription>
//               </DialogHeader>
//               <div className="overflow-y-auto max-h-[70vh] pr-2">
//                 <form onSubmit={handleSubmitJob} className="space-y-6">
//                   <div className="grid gap-6 mb-4 md:grid-cols-3">
//                     <div className="md:col-span-2">
//                       <label htmlFor="title" className={labelStyle}>
//                         Title <span className="text-red-500">*</span>
//                       </label>
//                       <Input
//                         id="title"
//                         value={fixedFields.title}
//                         onChange={(e) => setFixedFields({ ...fixedFields, title: e.target.value })}
//                         placeholder="e.g., Laptop Repair"
//                         className={inputStyle}
//                         required
//                       />
//                     </div>
//                     <div className="flex items-end gap-2">
//                       <div className="flex-1">
//                         <label htmlFor="customer" className={labelStyle}>
//                           Customer <span className="text-red-500">*</span>
//                         </label>
//                         <Select
//                           value={fixedFields.customer}
//                           onValueChange={(value) => setFixedFields({ ...fixedFields, customer: value })}
//                           disabled={!!editingJob}
//                           required
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue placeholder="Select Customer" />
//                           </SelectTrigger>
//                           <SelectContent>
//                             {clients.map((c) => (
//                               <SelectItem key={c._id} value={c._id}>
//                                 {c.fixedFields.name} {c.fixedFields.company ? `(${c.fixedFields.company})` : ''}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                       {!editingJob && (
//                         <Button
//                           type="button"
//                           variant="outline"
//                           size="sm"
//                           onClick={() => setShowCustomerForm(true)}
//                           className="mb-2"
//                         >
//                           <Plus className="h-4 w-4" />
//                         </Button>
//                       )}
//                     </div>
//                     <div>
//                       <label htmlFor="assignee" className={labelStyle}>
//                         Assignee <span className="text-red-500">*</span>
//                       </label>
//                       <Select
//                         value={fixedFields.assignee}
//                         onValueChange={(value) => setFixedFields({ ...fixedFields, assignee: value })}
//                         required
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue placeholder="Select Assignee" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="unassigned">Unassigned</SelectItem>
//                           {users.map((u) => (
//                             <SelectItem key={u._id} value={u._id}>
//                               {u.name}
//                             </SelectItem>
//                           ))}
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div>
//                       <label htmlFor="status" className={labelStyle}>
//                         Status
//                       </label>
//                       <Select
//                         value={fixedFields.status}
//                         onValueChange={(value) => setFixedFields({ ...fixedFields, status: value as any })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="open">Open</SelectItem>
//                           <SelectItem value="in-progress">In Progress</SelectItem>
//                           <SelectItem value="completed">Completed</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div>
//                       <label htmlFor="priority" className={labelStyle}>
//                         Priority
//                       </label>
//                       <Select
//                         value={fixedFields.priority}
//                         onValueChange={(value) => setFixedFields({ ...fixedFields, priority: value as any })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="low">Low</SelectItem>
//                           <SelectItem value="medium">Medium</SelectItem>
//                           <SelectItem value="high">High</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div>
//                       <label htmlFor="serviceType" className={labelStyle}>
//                         Service Type
//                       </label>
//                       <Select
//                         value={fixedFields.serviceType}
//                         onValueChange={(value) => setFixedFields({ ...fixedFields, serviceType: value as any })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="Carried by User">Carried by User</SelectItem>
//                           <SelectItem value="Courier">Courier</SelectItem>
//                           <SelectItem value="On Site">On Site</SelectItem>
//                           <SelectItem value="Pickup">Pickup</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div>
//                       <label htmlFor="jobType" className={labelStyle}>
//                         Job Type
//                       </label>
//                       <Select
//                         value={fixedFields.jobType}
//                         onValueChange={(value) => setFixedFields({ ...fixedFields, jobType: value as any })}
//                       >
//                         <SelectTrigger className={inputStyle}>
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="AMC">AMC</SelectItem>
//                           <SelectItem value="Free">Free</SelectItem>
//                           <SelectItem value="No Warranty">No Warranty</SelectItem>
//                           <SelectItem value="Return">Return</SelectItem>
//                           <SelectItem value="Warranty">Warranty</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div>
//                       <label htmlFor="source" className={labelStyle}>
//                         Source
//                       </label>
//                       <Input
//                         id="source"
//                         value={fixedFields.source}
//                         onChange={(e) => setFixedFields({ ...fixedFields, source: e.target.value })}
//                         placeholder="e.g., Website"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="referredBy" className={labelStyle}>
//                         Referred By
//                       </label>
//                       <Input
//                         id="referredBy"
//                         value={fixedFields.referredBy}
//                         onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
//                         placeholder="e.g., John Doe"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="dueDate" className={labelStyle}>
//                         Due Date
//                       </label>
//                       <Input
//                         type="date"
//                         id="dueDate"
//                         value={fixedFields.dueDate}
//                         onChange={(e) => setFixedFields({ ...fixedFields, dueDate: e.target.value })}
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="md:col-span-2">
//                       <label htmlFor="description" className={labelStyle}>
//                         Description
//                       </label>
//                       <textarea
//                         id="description"
//                         value={fixedFields.description}
//                         onChange={(e) => setFixedFields({ ...fixedFields, description: e.target.value })}
//                         placeholder="Provide full details..."
//                         className={`${inputStyle} min-h-[80px]`}
//                       />
//                     </div>
//                     <div className="md:col-span-2">
//                       <label htmlFor="comments" className={labelStyle}>
//                         Comments
//                       </label>
//                       <textarea
//                         id="comments"
//                         value={fixedFields.comments.join('\n')}
//                         onChange={(e) => setFixedFields({ ...fixedFields, comments: e.target.value.split('\n').filter(Boolean) })}
//                         placeholder="Enter comments (one per line)..."
//                         className={`${inputStyle} min-h-[80px]`}
//                       />
//                     </div>
//                     <div className="md:col-span-3">
//                       <label className={labelStyle}>Service Info</label>
//                       <div className="grid gap-4 md:grid-cols-2">
//                         <div>
//                           <label htmlFor="serviceInfo-service" className={labelStyle}>
//                             Service
//                           </label>
//                           <Input
//                             id="serviceInfo-service"
//                             value={fixedFields.serviceInfo.service || ''}
//                             onChange={(e) => handleServiceInfoChange('service', e.target.value)}
//                             placeholder="e.g., Screen Replacement"
//                             className={inputStyle}
//                           />
//                         </div>
//                         <div>
//                           <label htmlFor="serviceInfo-tags" className={labelStyle}>
//                             Tags
//                           </label>
//                           <Input
//                             id="serviceInfo-tags"
//                             value={fixedFields.serviceInfo.tags?.join(',') || ''}
//                             onChange={(e) => handleServiceInfoChange('tags', e.target.value.split(',').filter(Boolean))}
//                             placeholder="e.g., urgent, hardware"
//                             className={inputStyle}
//                           />
//                         </div>
//                         <div>
//                           <label htmlFor="serviceInfo-remarks" className={labelStyle}>
//                             Remarks
//                           </label>
//                           <Input
//                             id="serviceInfo-remarks"
//                             value={fixedFields.serviceInfo.remarks || ''}
//                             onChange={(e) => handleServiceInfoChange('remarks', e.target.value)}
//                             placeholder="e.g., Customer reported issue"
//                             className={inputStyle}
//                           />
//                         </div>
//                       </div>
//                     </div>
//                     {customFields.map((field) => (
//                       <div key={field._id} className="flex flex-col gap-2">
//                         <label htmlFor={`custom-${field.name}`} className={labelStyle}>
//                           {field.label} {field.required && <span className="text-red-500">*</span>}
//                         </label>
//                         {field.type === 'string' && (
//                           <Input
//                             type="text"
//                             id={`custom-${field.name}`}
//                             value={customFieldsState[field.name] as string || ''}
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
//                             value={customFieldsState[field.name] as number || ''}
//                             onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
//                             placeholder={`Enter ${field.label}`}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'date' && (
//                           <Input
//                             type="date"
//                             id={`custom-${field.name}`}
//                             value={customFieldsState[field.name] ? new Date(customFieldsState[field.name] as string).toISOString().split('T')[0] : ''}
//                             onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'dropdown' && field.options && (
//                           <Select
//                             value={customFieldsState[field.name] as string || ''}
//                             onValueChange={(value) => handleCustomFieldChange(field.name, value)}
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
//                             onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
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
//                       </div>
//                     ))}
//                     {tempCustomFields.map((field) => (
//                       <div key={field.id} className="md:col-span-3 flex items-center gap-2">
//                         <Input
//                           type="text"
//                           value={field.name}
//                           onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value, 'job')}
//                           placeholder="Field Name"
//                           className={inputStyle}
//                         />
//                         <Input
//                           type="text"
//                           value={field.label}
//                           onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value, 'job')}
//                           placeholder="Field Label"
//                           className={inputStyle}
//                         />
//                         <Select
//                           value={field.type}
//                           onValueChange={(value) => handleTempFieldChange(field.id, 'type', value as any, 'job')}
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="string">String</SelectItem>
//                             <SelectItem value="number">Number</SelectItem>
//                             <SelectItem value="date">Date</SelectItem>
//                             <SelectItem value="dropdown">Dropdown</SelectItem>
//                             <SelectItem value="boolean">Boolean</SelectItem>
//                           </SelectContent>
//                         </Select>
//                         {field.type === 'dropdown' && (
//                           <Input
//                             type="text"
//                             value={field.options?.join(',') || ''}
//                             onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','), 'job')}
//                             placeholder="e.g., Option1,Option2"
//                             className={inputStyle}
//                           />
//                         )}
//                         <Select
//                           value={field.required.toString()}
//                           onValueChange={(value) => handleTempFieldChange(field.id, 'required', value, 'job')}
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="false">Optional</SelectItem>
//                             <SelectItem value="true">Required</SelectItem>
//                           </SelectContent>
//                         </Select>
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => handleRemoveCustomField(field.id, 'job')}
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                           </svg>
//                         </Button>
//                       </div>
//                     ))}
//                     <div className="md:col-span-3 flex justify-end">
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => handleAddCustomField('job')}
//                         className="flex items-center gap-2"
//                       >
//                         <Plus className="h-4 w-4" /> Add Custom Field
//                       </Button>
//                     </div>
//                   </div>
//                   <DialogFooter>
//                     <Button type="button" variant="outline" onClick={handleCloseForm}>
//                       Cancel
//                     </Button>
//                     <Button type="submit">{editingJob ? 'Update Job' : 'Add Job'}</Button>
//                   </DialogFooter>
//                 </form>
//               </div>
//             </DialogContent>
//           </Dialog>

//           {/* Customer Form Dialog */}
//           <Dialog open={showCustomerForm} onOpenChange={setShowCustomerForm}>
//             <DialogContent className="max-w-6xl">
//               <DialogHeader>
//                 <DialogTitle>Add Customer</DialogTitle>
//                 <DialogDescription>
//                   Fill in the customer details below.
//                 </DialogDescription>
//               </DialogHeader>
//               <div className="overflow-y-auto max-h-[70vh] pr-2">
//                 <form onSubmit={handleSubmitCustomer} className="space-y-6">
//                   <div className="grid gap-6 mb-4 md:grid-cols-3">
//                     <div className="md:col-span-2">
//                       <label htmlFor="name" className={labelStyle}>
//                         Full Name <span className="text-red-500">*</span>
//                       </label>
//                       <Input
//                         id="name"
//                         value={customerFixedFields.name}
//                         onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, name: e.target.value })}
//                         placeholder="e.g., John Doe"
//                         className={inputStyle}
//                         required
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="email" className={labelStyle}>
//                         Email
//                       </label>
//                       <Input
//                         id="email"
//                         type="email"
//                         value={customerFixedFields.email}
//                         onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, email: e.target.value })}
//                         placeholder="e.g., john.doe@example.com"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="phone" className={labelStyle}>
//                         Phone
//                       </label>
//                       <Input
//                         id="phone"
//                         type="tel"
//                         value={customerFixedFields.phone}
//                         onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, phone: e.target.value })}
//                         placeholder="e.g., +1234567890"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="company" className={labelStyle}>
//                         Company
//                       </label>
//                       <Input
//                         id="company"
//                         value={customerFixedFields.company}
//                         onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, company: e.target.value })}
//                         placeholder="e.g., Acme Corp"
//                         className={inputStyle}
//                       />
//                     </div>
//                     <div className="md:col-span-2">
//                       <label htmlFor="address" className={labelStyle}>
//                         Address
//                       </label>
//                       <Input
//                         id="address"
//                         value={customerFixedFields.address}
//                         onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, address: e.target.value })}
//                         placeholder="e.g., 123 Main St"
//                         className={inputStyle}
//                       />
//                     </div>
//                     {customerCustomFields.map((field) => (
//                       <div key={field._id} className="flex flex-col gap-2">
//                         <label htmlFor={`custom-${field.name}`} className={labelStyle}>
//                           {field.label} {field.required && <span className="text-red-500">*</span>}
//                         </label>
//                         {field.type === 'string' && (
//                           <Input
//                             type="text"
//                             id={`custom-${field.name}`}
//                             value={customerCustomFieldsState[field.name] as string | undefined || ''}
//                             onChange={(e) => handleCustomerCustomFieldChange(field.name, e.target.value)}
//                             placeholder={`Enter ${field.label}`}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'number' && (
//                           <Input
//                             type="number"
//                             id={`custom-${field.name}`}
//                             value={customerCustomFieldsState[field.name] as number | undefined || ''}
//                             onChange={(e) => handleCustomerCustomFieldChange(field.name, Number(e.target.value))}
//                             placeholder={`Enter ${field.label}`}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'date' && (
//                           <Input
//                             type="date"
//                             id={`custom-${field.name}`}
//                             value={customerCustomFieldsState[field.name] ? new Date(customerCustomFieldsState[field.name] as string).toISOString().split('T')[0] : ''}
//                             onChange={(e) => handleCustomerCustomFieldChange(field.name, e.target.value)}
//                             className={inputStyle}
//                             required={field.required}
//                           />
//                         )}
//                         {field.type === 'dropdown' && field.options && (
//                           <Select
//                             value={customerCustomFieldsState[field.name] as string | undefined || ''}
//                             onValueChange={(value) => handleCustomerCustomFieldChange(field.name, value)}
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
//                             value={customerCustomFieldsState[field.name]?.toString() || 'false'}
//                             onValueChange={(value) => handleCustomerCustomFieldChange(field.name, value === 'true')}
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
//                       </div>
//                     ))}
//                     {customerTempCustomFields.map((field) => (
//                       <div key={field.id} className="md:col-span-3 flex items-center gap-2">
//                         <Input
//                           type="text"
//                           value={field.name}
//                           onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value, 'customer')}
//                           placeholder="Field Name"
//                           className={inputStyle}
//                         />
//                         <Input
//                           type="text"
//                           value={field.label}
//                           onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value, 'customer')}
//                           placeholder="Field Label"
//                           className={inputStyle}
//                         />
//                         <Select
//                           value={field.type}
//                           onValueChange={(value) => handleTempFieldChange(field.id, 'type', value as any, 'customer')}
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="string">String</SelectItem>
//                             <SelectItem value="number">Number</SelectItem>
//                             <SelectItem value="date">Date</SelectItem>
//                             <SelectItem value="dropdown">Dropdown</SelectItem>
//                             <SelectItem value="boolean">Boolean</SelectItem>
//                           </SelectContent>
//                         </Select>
//                         {field.type === 'dropdown' && (
//                           <Input
//                             type="text"
//                             value={field.options?.join(',') || ''}
//                             onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','), 'customer')}
//                             placeholder="e.g., Option1,Option2"
//                             className={inputStyle}
//                           />
//                         )}
//                         <Select
//                           value={field.required.toString()}
//                           onValueChange={(value) => handleTempFieldChange(field.id, 'required', value, 'customer')}
//                         >
//                           <SelectTrigger className={inputStyle}>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="false">Optional</SelectItem>
//                             <SelectItem value="true">Required</SelectItem>
//                           </SelectContent>
//                         </Select>
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => handleRemoveCustomField(field.id, 'customer')}
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                           </svg>
//                         </Button>
//                       </div>
//                     ))}
//                     <div className="md:col-span-3 flex justify-end">
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => handleAddCustomField('customer')}
//                         className="flex items-center gap-2"
//                       >
//                         <Plus className="h-4 w-4" /> Add Custom Field
//                       </Button>
//                     </div>
//                   </div>
//                   <DialogFooter>
//                     <Button type="button" variant="outline" onClick={handleCloseCustomerForm}>
//                       Cancel
//                     </Button>
//                     <Button type="submit">Add Customer</Button>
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
import { Eye, FilePenLine, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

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

interface ServiceInfo {
  service?: string;
  tags?: string[];
  remarks?: string;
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
  customFields: Record<string, any>;
}

interface User {
  _id: string;
  name?: string;
}

interface Job {
  _id: string;
  tenantId: string;
  fixedFields: {
    customer: Customer | null;
    source: string;
    referredBy?: string;
    serviceType: 'Carried by User' | 'Courier' | 'On Site' | 'Pickup';
    jobType: 'AMC' | 'Free' | 'No Warranty' | 'Return' | 'Warranty';
    assignee: User | null;
    status: 'open' | 'in-progress' | 'completed';
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    dueDate?: string;
    comments?: string[];
    serviceInfo?: ServiceInfo;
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

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/jobs`;
const CUSTOM_FIELDS_URL = `${import.meta.env.VITE_API_URL}/api/custom-fields?module=jobs`;
const USERS_API_URL = `${import.meta.env.VITE_API_URL}/api/employees/`;
const CLIENTS_API_URL = `${import.meta.env.VITE_API_URL}/api/customers`;

export default function JobsPage() {
  const { token } = useContext(AuthContext);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [showCustomerForm, setShowCustomerForm] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [clients, setClients] = useState<Customer[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [tempCustomFields, setTempCustomFields] = useState<TempCustomField[]>([]);
  const [customerCustomFields, setCustomerCustomFields] = useState<CustomField[]>([]);
  const [customerTempCustomFields, setCustomerTempCustomFields] = useState<TempCustomField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(1);
  const pageSize = 9;

  // Job Form States
  const [fixedFields, setFixedFields] = useState({
    title: '',
    description: '',
    customer: '',
    source: '',
    referredBy: '',
    serviceType: 'On Site' as Job['fixedFields']['serviceType'],
    jobType: 'Warranty' as Job['fixedFields']['jobType'],
    assignee: '',
    status: 'open' as Job['fixedFields']['status'],
    priority: 'medium' as Job['fixedFields']['priority'],
    dueDate: '',
    comments: [] as string[],
    serviceInfo: {} as ServiceInfo,
  });
  const [customFieldsState, setCustomFieldsState] = useState<Record<string, string | number | boolean | string[]>>({});

  // Customer Form States
  const [customerFixedFields, setCustomerFixedFields] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    company: '',
  });
  const [customerCustomFieldsState, setCustomerCustomFieldsState] = useState<
    Record<string, string | number | boolean | string[]>
  >({});

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError('No authentication token available');
        return;
      }
      try {
        const [jobsResponse, usersResponse, clientsResponse, customFieldsResponse, customerCustomFieldsResponse] = await Promise.all([
          fetch(API_BASE_URL, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(USERS_API_URL, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(CLIENTS_API_URL, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(CUSTOM_FIELDS_URL, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${import.meta.env.VITE_API_URL}/api/custom-fields?module=customers`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!jobsResponse.ok) {
          const errorData = await jobsResponse.json();
          throw new Error(errorData.message || 'Failed to fetch jobs');
        }
        const jobsData = await jobsResponse.json();
        console.log(jobsData);
        setJobs(jobsData.jobs?.filter((j: Job) => j && j._id && j.tenantId && j.fixedFields?.title) || []);

        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData.data?.filter((u: User) => u && u._id && u.name) || []);
        } else {
          console.error('Failed to fetch users:', await usersResponse.text());
          setUsers([]);
        }

        if (clientsResponse.ok) {
          const clientsData = await clientsResponse.json();
          setClients(clientsData.customers?.filter((c: Customer) => c && c._id && c.fixedFields?.name) || []);
        } else {
          console.error('Failed to fetch clients:', await clientsResponse.text());
          setClients([]);
        }

        if (customFieldsResponse.ok) {
          const customFieldsData = await customFieldsResponse.json();
          setCustomFields(customFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
        } else {
          console.error('Failed to fetch job custom fields:', await customFieldsResponse.text());
          setCustomFields([]);
        }

        if (customerCustomFieldsResponse.ok) {
          const customerCustomFieldsData = await customerCustomFieldsResponse.json();
          setCustomerCustomFields(customerCustomFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);
        } else {
          console.error('Failed to fetch customer custom fields:', await customerCustomFieldsResponse.text());
          setCustomerCustomFields([]);
        }

        setError(null);
      } catch (error: any) {
        console.error('Error fetching data:', error);
        setError(error.message || 'Failed to load data');
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    if (editingJob) {
      setFixedFields({
        title: editingJob.fixedFields.title || '',
        description: editingJob.fixedFields.description || '',
        customer: typeof editingJob.fixedFields.customer === 'string' ? editingJob.fixedFields.customer : editingJob.fixedFields.customer?._id || '',
        source: editingJob.fixedFields.source || '',
        referredBy: editingJob.fixedFields.referredBy || '',
        serviceType: editingJob.fixedFields.serviceType || 'On Site',
        jobType: editingJob.fixedFields.jobType || 'Warranty',
        assignee: typeof editingJob.fixedFields.assignee === 'string' ? editingJob.fixedFields.assignee : editingJob.fixedFields.assignee?._id || '',
        status: editingJob.fixedFields.status || 'open',
        priority: editingJob.fixedFields.priority || 'medium',
        dueDate: editingJob.fixedFields.dueDate ? new Date(editingJob.fixedFields.dueDate).toISOString().split('T')[0] : '',
        comments: editingJob.fixedFields.comments || [],
        serviceInfo: editingJob.fixedFields.serviceInfo || {},
      });
      setCustomFieldsState(editingJob.customFields || {});
      setShowForm(true);
    } else {
      setFixedFields({
        title: '',
        description: '',
        customer: '',
        source: '',
        referredBy: '',
        serviceType: 'On Site',
        jobType: 'Warranty',
        assignee: '',
        status: 'open',
        priority: 'medium',
        dueDate: '',
        comments: [],
        serviceInfo: {},
      });
      setCustomFieldsState({});
      setTempCustomFields([]);
    }
  }, [editingJob]);

  const handleCloseForm = () => {
    setEditingJob(null);
    setShowForm(false);
  };

  const handleCloseCustomerForm = () => {
    setShowCustomerForm(false);
    setCustomerFixedFields({ name: '', email: '', phone: '', address: '', company: '' });
    setCustomerCustomFieldsState({});
    setCustomerTempCustomFields([]);
  };

  const handleEdit = useCallback((job: Job) => {
    setEditingJob(job);
    setFixedFields({
      title: job.fixedFields.title || '',
      description: job.fixedFields.description || '',
      customer: job.fixedFields.customer?._id || '',
      source: job.fixedFields.source || '',
      referredBy: job.fixedFields.referredBy || '',
      serviceType: job.fixedFields.serviceType || 'On Site',
      jobType: job.fixedFields.jobType || 'Warranty',
      assignee: job.fixedFields.assignee?._id || '',
      status: job.fixedFields.status || 'open',
      priority: job.fixedFields.priority || 'medium',
      dueDate: job.fixedFields.dueDate || '',
      comments: job.fixedFields.comments || [],
      serviceInfo: job.fixedFields.serviceInfo || {},
    });
    setCustomFieldsState(job.customFields || {});
    setShowForm(true);
  }, []);

  const handleSubmitJob = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!fixedFields.title.trim() || !fixedFields.customer || !fixedFields.assignee) {
        alert('Title, Customer, and Assignee are required.');
        return;
      }

      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      let errorMessage = '';
      if (!objectIdRegex.test(fixedFields.customer)) errorMessage += 'Invalid customer selected. ';
      if (!objectIdRegex.test(fixedFields.assignee)) errorMessage += 'Invalid assignee selected. ';
      if (errorMessage) {
        alert(`${errorMessage}Please choose valid options from the lists.`);
        return;
      }

      const requiredFields = customFields.filter((field) => field.required);
      for (const field of requiredFields) {
        if (!customFieldsState[field.name]) {
          alert(`${field.label} is required.`);
          return;
        }
      }

      const jobData = {
        fixedFields: {
          ...fixedFields,
          dueDate: fixedFields.dueDate ? new Date(fixedFields.dueDate).toISOString() : undefined,
          comments: fixedFields.comments.length ? fixedFields.comments : undefined,
          serviceInfo: Object.keys(fixedFields.serviceInfo).length ? fixedFields.serviceInfo : undefined,
        },
        customFields: customFieldsState,
      };

      try {
        if (tempCustomFields.length > 0) {
          const customFieldsResponse = await fetch(CUSTOM_FIELDS_URL.split('?')[0], {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              module: 'jobs',
              fields: tempCustomFields.map(f => ({ ...f, label: f.label || f.name }))
            }),
          });
          if (!customFieldsResponse.ok) throw new Error('Failed to update custom fields');
          const newFields = await customFieldsResponse.json();
          setCustomFields((prev) => [...prev, ...newFields.data]);
          setTempCustomFields([]);
        }

        const url = editingJob ? `${API_BASE_URL}/${editingJob._id}` : API_BASE_URL;
        const method = editingJob ? 'PUT' : 'POST';
        const response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(jobData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to save job');
        }
        const savedJobResponse = await response.json();
        const savedJob: Job = savedJobResponse.data;

        if (editingJob) {
          setJobs((prev) => prev.map((j) => (j._id === savedJob._id ? savedJob : j)));
        } else {
          setJobs((prev) => [savedJob, ...prev]);
        }
        handleCloseForm();
      } catch (error: any) {
        console.error('Error saving job:', error);
        alert(error.message || 'Failed to save job.');
      }
    },
    [editingJob, fixedFields, customFieldsState, token, customFields, tempCustomFields]
  );

  const handleSubmitCustomer = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!customerFixedFields.name.trim()) {
        alert('Customer Name is required.');
        return;
      }

      const requiredFields = customerCustomFields.filter((field) => field.required);
      for (const field of requiredFields) {
        if (!customerCustomFieldsState[field.name]) {
          alert(`${field.label} is required.`);
          return;
        }
      }

      const customerData = {
        fixedFields: {
          ...customerFixedFields,
          email: customerFixedFields.email || undefined,
          phone: customerFixedFields.phone || undefined,
          address: customerFixedFields.address || undefined,
          company: customerFixedFields.company || undefined,
        },
        customFields: customerCustomFieldsState,
      };

      try {
        if (customerTempCustomFields.length > 0) {
          const customFieldsResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/custom-fields`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              module: 'customers',
              fields: customerTempCustomFields.map(f => ({ ...f, label: f.label || f.name }))
            }),
          });
          if (!customFieldsResponse.ok) throw new Error('Failed to update custom fields');
          const newFields = await customFieldsResponse.json();
          setCustomerCustomFields((prev) => [...prev, ...newFields.data]);
          setCustomerTempCustomFields([]);
        }

        const response = await fetch(CLIENTS_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(customerData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to save customer');
        }
        const savedCustomerResponse = await response.json();
        const savedCustomer: Customer = savedCustomerResponse.data;

        setClients((prev) => [savedCustomer, ...prev]);
        setFixedFields((prev) => ({ ...prev, customer: savedCustomer._id }));
        handleCloseCustomerForm();
      } catch (error: any) {
        console.error('Error saving customer:', error);
        alert(error.message || 'Failed to save customer.');
      }
    },
    [customerFixedFields, customerCustomFieldsState, customerTempCustomFields, token, customerCustomFields]
  );

  const handleCustomFieldChange = (fieldName: string, value: string | number | boolean | string[]) => {
    setCustomFieldsState((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleCustomerCustomFieldChange = (fieldName: string, value: string | number | boolean | string[]) => {
    setCustomerCustomFieldsState((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleServiceInfoChange = (field: keyof ServiceInfo, value: string | string[]) => {
    setFixedFields((prev) => ({
      ...prev,
      serviceInfo: { ...prev.serviceInfo, [field]: value },
    }));
  };

  const handleAddCustomField = (type: 'job' | 'customer') => {
    const newField: TempCustomField = {
      id: crypto.randomUUID(),
      name: '',
      label: '',
      type: 'string',
      required: false,
    };
    if (type === 'job') {
      setTempCustomFields((prev) => [...prev, newField]);
    } else {
      setCustomerTempCustomFields((prev) => [...prev, newField]);
    }
  };

  const handleTempFieldChange = (
    id: string,
    field: keyof TempCustomField,
    value: string | boolean | string[],
    type: 'job' | 'customer'
  ) => {
    const updateFn = type === 'job' ? setTempCustomFields : setCustomerTempCustomFields;
    updateFn((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
            ...f,
            [field]: field === 'required' ? value === 'true' : field === 'options' ? (value as string[]).filter(Boolean) : value,
          }
          : f
      )
    );
  };

  const handleRemoveCustomField = (id: string, type: 'job' | 'customer') => {
    if (type === 'job') {
      setTempCustomFields((prev) => prev.filter((f) => f.id !== id));
    } else {
      setCustomerTempCustomFields((prev) => prev.filter((f) => f.id !== id));
    }
  };

  // const filteredJobs = useMemo(() => {
  //   let result = jobs || [];
  //   const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
  //   if (lowerCaseSearchTerm) {
  //     result = result.filter((job) => {
  //       const title = job.fixedFields.title || '';
  //       const clientName = typeof job.fixedFields.customer === 'string'
  //         ? clients.find((c) => c._id === job.fixedFields.customer)?.fixedFields?.name || ''
  //         : job.fixedFields.customer?.fixedFields?.name || '';
  //       const assigneeName = typeof job.fixedFields.assignee === 'string'
  //         ? users.find((u) => u._id === job.fixedFields.assignee)?.name || ''
  //         : job.fixedFields.assignee?.name || '';
  //       const customFieldValues = Object.values(job.customFields || {}).join(' ').toLowerCase();
  //       return (
  //         title.toLowerCase().includes(lowerCaseSearchTerm) ||
  //         clientName.toLowerCase().includes(lowerCaseSearchTerm) ||
  //         assigneeName.toLowerCase().includes(lowerCaseSearchTerm) ||
  //         customFieldValues.includes(lowerCaseSearchTerm)
  //       );
  //     });
  //   }
  //   return result.sort((a, b) => {
  //     const statusOrder = { completed: 3, 'in-progress': 2, open: 1 };
  //     return (
  //       statusOrder[b.fixedFields.status] - statusOrder[a.fixedFields.status] ||
  //       (a.fixedFields.dueDate ? new Date(a.fixedFields.dueDate).getTime() : Infinity) -
  //       (b.fixedFields.dueDate ? new Date(b.fixedFields.dueDate).getTime() : Infinity)
  //     );
  //   });
  // }, [jobs, searchTerm, users, clients]);


  const filteredJobs = useMemo(() => {
    let result = jobs || [];
    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
    if (lowerCaseSearchTerm) {
      result = result.filter((job) => {
        const title = job.fixedFields.title || '';
        const clientName = job.fixedFields.customer?.fixedFields?.name || '';
        const assigneeName = job.fixedFields.assignee?.name || '';
        const customFieldValues = Object.values(job.customFields || {}).join(' ').toLowerCase();
        return (
          title.toLowerCase().includes(lowerCaseSearchTerm) ||
          clientName.toLowerCase().includes(lowerCaseSearchTerm) ||
          assigneeName.toLowerCase().includes(lowerCaseSearchTerm) ||
          customFieldValues.includes(lowerCaseSearchTerm)
        );
      });
    }
    return result;
  }, [jobs, searchTerm, clients, users]);

  const paginatedJobs = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredJobs.slice(startIndex, startIndex + pageSize);
  }, [filteredJobs, page, pageSize]);

  const totalPages = useMemo(() => Math.ceil(filteredJobs.length / pageSize), [filteredJobs, pageSize]);

  // const columns: ColumnDef<Job>[] = useMemo(
  //   () => [
  //     {
  //       accessorKey: 'fixedFields.title',
  //       header: 'Title',
  //       cell: ({ row }) => row.original.fixedFields.title || 'N/A',
  //     },
  //     {
  //       accessorKey: 'fixedFields.customer',
  //       header: 'Customer',
  //       cell: ({ row }) =>
  //         typeof row.original.fixedFields.customer === 'object' && row.original.fixedFields.customer
  //           ? row.original.fixedFields.customer.fixedFields.name
  //           : 'No Customer',
  //     },
  //     {
  //       accessorKey: 'fixedFields.assignee',
  //       header: 'Assignee',
  //       cell: ({ row }) =>
  //         typeof row.original.fixedFields.assignee === 'object' && row.original.fixedFields.assignee
  //           ? row.original.fixedFields.assignee.name
  //           : 'Unassigned',
  //     },
  //     {
  //       accessorKey: 'fixedFields.priority',
  //       header: 'Priority',
  //       cell: ({ row }) => (
  //         <span
  //           className={`px-2 py-0.5 text-xs font-semibold rounded-full ${row.original.fixedFields.priority === 'high'
  //             ? 'bg-red-100 text-red-600'
  //             : row.original.fixedFields.priority === 'medium'
  //               ? 'bg-yellow-100 text-yellow-600'
  //               : 'bg-gray-100 text-gray-600'
  //             }`}
  //         >
  //           {row.original.fixedFields.priority || 'N/A'}
  //         </span>
  //       ),
  //     },
  //     {
  //       accessorKey: 'fixedFields.status',
  //       header: 'Status',
  //       cell: ({ row }) => (
  //         <span
  //           className={`px-2 py-1 text-xs font-semibold rounded-sm ${row.original.fixedFields.status === 'completed'
  //             ? 'bg-green-100 text-green-600'
  //             : row.original.fixedFields.status === 'in-progress'
  //               ? 'bg-yellow-100 text-yellow-600'
  //               : 'bg-gray-100 text-gray-600'
  //             }`}
  //         >
  //           {row.original.fixedFields.status || 'N/A'}
  //         </span>
  //       ),
  //     },
  //     {
  //       accessorKey: 'fixedFields.dueDate',
  //       header: 'Due Date',
  //       cell: ({ row }) =>
  //         row.original.fixedFields.dueDate
  //           ? new Date(row.original.fixedFields.dueDate).toLocaleDateString()
  //           : 'N/A',
  //     },
  //     // {
  //     //   id: 'actions',
  //     //   header: 'Actions',
  //     //   cell: ({ row }) => (
  //     //     <Button variant="outline" size="sm" onClick={() => setEditingJob(row.original)}>
  //     //       <FilePenLine className="h-4 w-4" />
  //     //     </Button>
  //     //   ),
  //     // },

  //   ],
  //   [clients, users]
  // );

  const columns: ColumnDef<Job>[] = useMemo(
    () => [
      {
        accessorKey: 'fixedFields.title',
        header: 'Title',
      },
      {
        accessorKey: 'fixedFields.customer.fixedFields.name',
        header: 'Customer',
        cell: ({ row }) => row.original.fixedFields.customer?.fixedFields?.name || 'N/A',
      },
      {
        accessorKey: 'fixedFields.assignee.name',
        header: 'Assignee',
        cell: ({ row }) => row.original.fixedFields.assignee?.name || 'N/A',
      },
      {
        accessorKey: 'fixedFields.status',
        header: 'Status',
      },
      {
        accessorKey: 'fixedFields.priority',
        header: 'Priority',
      },
      {
        accessorKey: 'fixedFields.dueDate',
        header: 'Due Date',
        cell: ({ row }) => row.original.fixedFields.dueDate ? new Date(row.original.fixedFields.dueDate).toLocaleDateString() : 'N/A',
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Link to={`/jobs/${row.original._id}`}>
              <Button variant="ghost" size="icon">
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={() => handleEdit(row.original)}>
              <FilePenLine className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => handleDelete(row.original._id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleEdit] // Add handleEdit if it's defined as useCallback
  );


  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete job');
      }

      setJobs((prevJobs) => prevJobs.filter((job) => job._id !== id));
      setError(null);
    } catch (err: any) {
      console.error('Delete error:', err);
      setError(err.message || 'Failed to delete job');
    }
  };

  const table = useReactTable({
    data: paginatedJobs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const inputStyle = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900';
  const labelStyle = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
        <header className="flex justify-between items-center mb-8 pb-4 border-b">
          <h1 className="text-2xl font-bold text-gray-800">Jobs</h1>
        </header>
        <div className="max-w-full mx-auto">
          {error && <div className="text-red-500 mb-4">{error}</div>}
          <div className="mb-8 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="search" className={labelStyle}>
                Search Jobs
              </label>
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, client, assignee, or custom fields..."
                className={inputStyle}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setSearchTerm('')}
              >
                Clear Search
              </Button>
              <Button
                onClick={() => {
                  setEditingJob(null);
                  setShowForm(true);
                }}
              >
                Add New Job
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
                      {error || 'No jobs found!'}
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

          {/* Job Form Dialog */}
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogContent className="max-w-6xl">
              <DialogHeader>
                <DialogTitle>{editingJob ? 'Edit Job' : 'Add Job'}</DialogTitle>
                <DialogDescription>
                  {editingJob ? 'Update the job details below.' : 'Fill in the details to add a new job.'}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[70vh] pr-2">
                <form onSubmit={handleSubmitJob} className="space-y-6">
                  <div className="grid gap-6 mb-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <label htmlFor="title" className={labelStyle}>
                        Title <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="title"
                        value={fixedFields.title}
                        onChange={(e) => setFixedFields({ ...fixedFields, title: e.target.value })}
                        placeholder="e.g., Laptop Repair"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label htmlFor="customer" className={labelStyle}>
                          Customer <span className="text-red-500">*</span>
                        </label>
                        <Select
                          value={fixedFields.customer}
                          onValueChange={(value) => setFixedFields({ ...fixedFields, customer: value })}
                          disabled={!!editingJob}
                          required
                        >
                          <SelectTrigger className={inputStyle}>
                            <SelectValue placeholder="Select Customer" />
                          </SelectTrigger>
                          <SelectContent>
                            {clients.map((c) => (
                              <SelectItem key={c._id} value={c._id}>
                                {c.fixedFields.name} {c.fixedFields.company ? `(${c.fixedFields.company})` : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {!editingJob && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowCustomerForm(true)}
                          className="mb-2"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <label htmlFor="assignee" className={labelStyle}>
                        Assignee <span className="text-red-500">*</span>
                      </label>
                      <Select
                        value={fixedFields.assignee}
                        onValueChange={(value) => setFixedFields({ ...fixedFields, assignee: value })}
                        required
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue placeholder="Select Assignee" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {users.map((u) => (
                            <SelectItem key={u._id} value={u._id}>
                              {u.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="status" className={labelStyle}>
                        Status
                      </label>
                      <Select
                        value={fixedFields.status}
                        onValueChange={(value) => setFixedFields({ ...fixedFields, status: value as any })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="priority" className={labelStyle}>
                        Priority
                      </label>
                      <Select
                        value={fixedFields.priority}
                        onValueChange={(value) => setFixedFields({ ...fixedFields, priority: value as any })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="serviceType" className={labelStyle}>
                        Service Type
                      </label>
                      <Select
                        value={fixedFields.serviceType}
                        onValueChange={(value) => setFixedFields({ ...fixedFields, serviceType: value as any })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Carried by User">Carried by User</SelectItem>
                          <SelectItem value="Courier">Courier</SelectItem>
                          <SelectItem value="On Site">On Site</SelectItem>
                          <SelectItem value="Pickup">Pickup</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="jobType" className={labelStyle}>
                        Job Type
                      </label>
                      <Select
                        value={fixedFields.jobType}
                        onValueChange={(value) => setFixedFields({ ...fixedFields, jobType: value as any })}
                      >
                        <SelectTrigger className={inputStyle}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AMC">AMC</SelectItem>
                          <SelectItem value="Free">Free</SelectItem>
                          <SelectItem value="No Warranty">No Warranty</SelectItem>
                          <SelectItem value="Return">Return</SelectItem>
                          <SelectItem value="Warranty">Warranty</SelectItem>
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
                      <label htmlFor="referredBy" className={labelStyle}>
                        Referred By
                      </label>
                      <Input
                        id="referredBy"
                        value={fixedFields.referredBy}
                        onChange={(e) => setFixedFields({ ...fixedFields, referredBy: e.target.value })}
                        placeholder="e.g., John Doe"
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="dueDate" className={labelStyle}>
                        Due Date
                      </label>
                      <Input
                        type="date"
                        id="dueDate"
                        value={fixedFields.dueDate}
                        onChange={(e) => setFixedFields({ ...fixedFields, dueDate: e.target.value })}
                        className={inputStyle}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="description" className={labelStyle}>
                        Description
                      </label>
                      <textarea
                        id="description"
                        value={fixedFields.description}
                        onChange={(e) => setFixedFields({ ...fixedFields, description: e.target.value })}
                        placeholder="Provide full details..."
                        className={`${inputStyle} min-h-[80px]`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="comments" className={labelStyle}>
                        Comments
                      </label>
                      <textarea
                        id="comments"
                        value={fixedFields.comments.join('\n')}
                        onChange={(e) => setFixedFields({ ...fixedFields, comments: e.target.value.split('\n').filter(Boolean) })}
                        placeholder="Enter comments (one per line)..."
                        className={`${inputStyle} min-h-[80px]`}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className={labelStyle}>Service Info</label>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label htmlFor="serviceInfo-service" className={labelStyle}>
                            Service
                          </label>
                          <Input
                            id="serviceInfo-service"
                            value={fixedFields.serviceInfo.service || ''}
                            onChange={(e) => handleServiceInfoChange('service', e.target.value)}
                            placeholder="e.g., Screen Replacement"
                            className={inputStyle}
                          />
                        </div>
                        <div>
                          <label htmlFor="serviceInfo-tags" className={labelStyle}>
                            Tags
                          </label>
                          <Input
                            id="serviceInfo-tags"
                            value={fixedFields.serviceInfo.tags?.join(',') || ''}
                            onChange={(e) => handleServiceInfoChange('tags', e.target.value.split(',').filter(Boolean))}
                            placeholder="e.g., urgent, hardware"
                            className={inputStyle}
                          />
                        </div>
                        <div>
                          <label htmlFor="serviceInfo-remarks" className={labelStyle}>
                            Remarks
                          </label>
                          <Input
                            id="serviceInfo-remarks"
                            value={fixedFields.serviceInfo.remarks || ''}
                            onChange={(e) => handleServiceInfoChange('remarks', e.target.value)}
                            placeholder="e.g., Customer reported issue"
                            className={inputStyle}
                          />
                        </div>
                      </div>
                    </div>
                    {customFields.map((field) => (
                      <div key={field._id} className="flex flex-col gap-2">
                        <label htmlFor={`custom-${field.name}`} className={labelStyle}>
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {field.type === 'string' && (
                          <Input
                            type="text"
                            id={`custom-${field.name}`}
                            value={customFieldsState[field.name] as string || ''}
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
                            value={customFieldsState[field.name] as number || ''}
                            onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'date' && (
                          <Input
                            type="date"
                            id={`custom-${field.name}`}
                            value={customFieldsState[field.name] ? new Date(customFieldsState[field.name] as string).toISOString().split('T')[0] : ''}
                            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'dropdown' && field.options && (
                          <Select
                            value={customFieldsState[field.name] as string || ''}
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
                      </div>
                    ))}

                    {tempCustomFields.map((field) => (
                      <div key={field.id} className="md:col-span-3 flex items-center gap-2">
                        <Input
                          type="text"
                          value={field.name}
                          onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value, 'job')}
                          placeholder="Field Name"
                          className={inputStyle}
                        />
                        <Input
                          type="text"
                          value={field.label}
                          onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value, 'job')}
                          placeholder="Field Label"
                          className={inputStyle}
                        />
                        <Select
                          value={field.type}
                          onValueChange={(value) => handleTempFieldChange(field.id, 'type', value as any, 'job')}
                        >
                          <SelectTrigger className={inputStyle}>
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
                            onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','), 'job')}
                            placeholder="e.g., Option1,Option2"
                            className={inputStyle}
                          />
                        )}
                        <Select
                          value={field.required.toString()}
                          onValueChange={(value) => handleTempFieldChange(field.id, 'required', value, 'job')}
                        >
                          <SelectTrigger className={inputStyle}>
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
                          onClick={() => handleRemoveCustomField(field.id, 'job')}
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
                        onClick={() => handleAddCustomField('job')}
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
                    <Button type="submit">{editingJob ? 'Update Job' : 'Add Job'}</Button>
                  </DialogFooter>
                </form>
              </div>
            </DialogContent>
          </Dialog>

          {/* Customer Form Dialog */}
          <Dialog open={showCustomerForm} onOpenChange={setShowCustomerForm}>
            <DialogContent className="max-w-6xl">
              <DialogHeader>
                <DialogTitle>Add Customer</DialogTitle>
                <DialogDescription>
                  Fill in the customer details below.
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[70vh] pr-2">
                <form onSubmit={handleSubmitCustomer} className="space-y-6">
                  <div className="grid gap-6 mb-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <label htmlFor="name" className={labelStyle}>
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="name"
                        value={customerFixedFields.name}
                        onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, name: e.target.value })}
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
                        value={customerFixedFields.email}
                        onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, email: e.target.value })}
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
                        value={customerFixedFields.phone}
                        onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, phone: e.target.value })}
                        placeholder="e.g., +1234567890"
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="company" className={labelStyle}>
                        Company
                      </label>
                      <Input
                        id="company"
                        value={customerFixedFields.company}
                        onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, company: e.target.value })}
                        placeholder="e.g., Acme Corp"
                        className={inputStyle}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="address" className={labelStyle}>
                        Address
                      </label>
                      <Input
                        id="address"
                        value={customerFixedFields.address}
                        onChange={(e) => setCustomerFixedFields({ ...customerFixedFields, address: e.target.value })}
                        placeholder="e.g., 123 Main St"
                        className={inputStyle}
                      />
                    </div>
                    {customerCustomFields.map((field) => (
                      <div key={field._id} className="flex flex-col gap-2">
                        <label htmlFor={`custom-${field.name}`} className={labelStyle}>
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {field.type === 'string' && (
                          <Input
                            type="text"
                            id={`custom-${field.name}`}
                            value={customerCustomFieldsState[field.name] as string | undefined || ''}
                            onChange={(e) => handleCustomerCustomFieldChange(field.name, e.target.value)}
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'number' && (
                          <Input
                            type="number"
                            id={`custom-${field.name}`}
                            value={customerCustomFieldsState[field.name] as number | undefined || ''}
                            onChange={(e) => handleCustomerCustomFieldChange(field.name, Number(e.target.value))}
                            placeholder={`Enter ${field.label}`}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'date' && (
                          <Input
                            type="date"
                            id={`custom-${field.name}`}
                            value={customerCustomFieldsState[field.name] ? new Date(customerCustomFieldsState[field.name] as string).toISOString().split('T')[0] : ''}
                            onChange={(e) => handleCustomerCustomFieldChange(field.name, e.target.value)}
                            className={inputStyle}
                            required={field.required}
                          />
                        )}
                        {field.type === 'dropdown' && field.options && (
                          <Select
                            value={customerCustomFieldsState[field.name] as string | undefined || ''}
                            onValueChange={(value) => handleCustomerCustomFieldChange(field.name, value)}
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
                            value={customerCustomFieldsState[field.name]?.toString() || 'false'}
                            onValueChange={(value) => handleCustomerCustomFieldChange(field.name, value === 'true')}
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
                      </div>
                    ))}
                    {customerTempCustomFields.map((field) => (
                      <div key={field.id} className="md:col-span-3 flex items-center gap-2">
                        <Input
                          type="text"
                          value={field.name}
                          onChange={(e) => handleTempFieldChange(field.id, 'name', e.target.value, 'customer')}
                          placeholder="Field Name"
                          className={inputStyle}
                        />
                        <Input
                          type="text"
                          value={field.label}
                          onChange={(e) => handleTempFieldChange(field.id, 'label', e.target.value, 'customer')}
                          placeholder="Field Label"
                          className={inputStyle}
                        />
                        <Select
                          value={field.type}
                          onValueChange={(value) => handleTempFieldChange(field.id, 'type', value as any, 'customer')}
                        >
                          <SelectTrigger className={inputStyle}>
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
                            onChange={(e) => handleTempFieldChange(field.id, 'options', e.target.value.split(','), 'customer')}
                            placeholder="e.g., Option1,Option2"
                            className={inputStyle}
                          />
                        )}
                        <Select
                          value={field.required.toString()}
                          onValueChange={(value) => handleTempFieldChange(field.id, 'required', value, 'customer')}
                        >
                          <SelectTrigger className={inputStyle}>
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
                          onClick={() => handleRemoveCustomField(field.id, 'customer')}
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
                        onClick={() => handleAddCustomField('customer')}
                        className="flex items-center gap-2"
                      >
                        <Plus className="h-4 w-4" /> Add Custom Field
                      </Button>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleCloseCustomerForm}>
                      Cancel
                    </Button>
                    <Button type="submit">Add Customer</Button>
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