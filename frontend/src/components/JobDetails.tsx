// import { useEffect, useState, useContext } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { AuthContext } from '../contexts/AuthContext';
// import { Loader2, Save, Edit, X } from 'lucide-react';
// import { Button } from './ui/button';
// import { Label } from './ui/label';
// import { Input } from './ui/input';
// import { Textarea } from './ui/textarea';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

// // Interfaces (updated to match JobsPage.tsx)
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
//     customer: Customer | null;
//     source: string;
//     referredBy?: string;
//     serviceType: 'Carried by User' | 'Courier' | 'On Site' | 'Pickup';
//     jobType: 'AMC' | 'Free' | 'No Warranty' | 'Return' | 'Warranty';
//     assignee: User | null;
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

// const API_BASE_URL = 'http://localhost:5000/api/jobs';
// const USERS_API_URL = 'http://localhost:5000/api/employees/';
// const CLIENTS_API_URL = 'http://localhost:5000/api/customers';
// const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=jobs';

// export default function JobDetails() {
//   const { id } = useParams<{ id: string }>();
//   const { token } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const [job, setJob] = useState<Job | null>(null);
//   const [editMode, setEditMode] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   // Form states (customer and assignee are string IDs or null)
//   const [fixedFields, setFixedFields] = useState<{
//     customer: string | null;
//     source: string;
//     referredBy?: string;
//     serviceType: Job['fixedFields']['serviceType'];
//     jobType: Job['fixedFields']['jobType'];
//     assignee: string | null;
//     status: Job['fixedFields']['status'];
//     title: string;
//     description?: string;
//     priority: Job['fixedFields']['priority'];
//     dueDate?: string;
//     comments?: string[];
//     serviceInfo?: ServiceInfo;
//   }>({
//     customer: null,
//     source: '',
//     referredBy: '',
//     serviceType: 'On Site',
//     jobType: 'Warranty',
//     assignee: null,
//     status: 'open',
//     title: '',
//     description: '',
//     priority: 'medium',
//     dueDate: '',
//     comments: [],
//     serviceInfo: {},
//   });
//   const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});

//   // Supporting data
//   const [users, setUsers] = useState<User[]>([]);
//   const [clients, setClients] = useState<Customer[]>([]);
//   const [customFields, setCustomFields] = useState<CustomField[]>([]);

//   useEffect(() => {
//     const fetchData = async () => {
//       if (!token || !id) {
//         setError('Invalid access');
//         setLoading(false);
//         return;
//       }

//       try {
//         const [jobResponse, usersResponse, clientsResponse, customFieldsResponse] = await Promise.all([
//           fetch(`${API_BASE_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
//           fetch(USERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           fetch(CLIENTS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
//           fetch(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
//         ]);

//         if (!jobResponse.ok) throw new Error((await jobResponse.json()).message || 'Failed to fetch job');
//         const jobData = await jobResponse.json();
//         setJob(jobData.job);
//         setFixedFields({
//           ...jobData.job.fixedFields,
//           customer: jobData.job.fixedFields.customer?._id || null,
//           assignee: jobData.job.fixedFields.assignee?._id || null,
//         });
//         setCustomFieldsState(jobData.job.customFields || {});

//         const usersData = await usersResponse.json();
//         setUsers(usersData.data?.filter((u: User) => u && u._id && u.name) || []);

//         const clientsData = await clientsResponse.json();
//         setClients(clientsData.customers?.filter((c: Customer) => c && c._id && c.fixedFields?.name) || []);

//         const customFieldsData = await customFieldsResponse.json();
//         setCustomFields(customFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);

//         setError(null);
//       } catch (err: any) {
//         setError(err.message || 'Failed to load job details');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, [id, token]);

//   const handleFixedFieldChange = (field: keyof typeof fixedFields, value: any) => {
//     setFixedFields((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleCustomFieldChange = (name: string, value: any) => {
//     setCustomFieldsState((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleServiceInfoChange = (field: keyof ServiceInfo, value: any) => {
//     setFixedFields((prev) => ({
//       ...prev,
//       serviceInfo: { ...prev.serviceInfo, [field]: value },
//     }));
//   };

//   const handleUpdate = async () => {
//     try {
//       const payload = {
//         fixedFields: {
//           ...fixedFields,
//           customer: fixedFields.customer,
//           assignee: fixedFields.assignee,
//         },
//         customFields: customFieldsState,
//       };

//       const response = await fetch(`${API_BASE_URL}/${id}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//         body: JSON.stringify(payload),
//       });

//       if (!response.ok) throw new Error((await response.json()).message || 'Failed to update job');

//       const updatedData = await response.json();
//       setJob(updatedData.job);
//       setFixedFields({
//         ...updatedData.job.fixedFields,
//         customer: updatedData.job.fixedFields.customer?._id || null,
//         assignee: updatedData.job.fixedFields.assignee?._id || null,
//       });
//       setCustomFieldsState(updatedData.job.customFields);
//       setEditMode(false);
//       setError(null);
//     } catch (err: any) {
//       setError(err.message || 'Failed to update job');
//     }
//   };

//   if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
//   if (error) return <div className="p-8 text-red-500">Error: {error}</div>;
//   if (!job) return <div className="p-8">Job not found</div>;

//   return (
//     <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-bold">Job: {job.fixedFields.title}</h1>
//         <div className="flex gap-2">
//           {editMode ? (
//             <>
//               <Button variant="outline" onClick={() => setEditMode(false)}>
//                 <X className="mr-2 h-4 w-4" /> Cancel
//               </Button>
//               <Button onClick={handleUpdate}>
//                 <Save className="mr-2 h-4 w-4" /> Save Changes
//               </Button>
//             </>
//           ) : (
//             <Button onClick={() => setEditMode(true)}>
//               <Edit className="mr-2 h-4 w-4" /> Edit Job
//             </Button>
//           )}
//           <Button variant="outline" onClick={() => navigate('/jobs')}>Back to Jobs</Button>
//         </div>
//       </div>

//       {editMode ? (
//         <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           {/* Fixed Fields */}
//           <div className="flex flex-col gap-2">
//             <Label htmlFor="title">Title *</Label>
//             <Input
//               id="title"
//               value={fixedFields.title}
//               onChange={(e) => handleFixedFieldChange('title', e.target.value)}
//               placeholder="Job Title"
//             />
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="description">Description</Label>
//             <Textarea
//               id="description"
//               value={fixedFields.description || ''}
//               onChange={(e) => handleFixedFieldChange('description', e.target.value)}
//               placeholder="Job Description"
//             />
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="customer">Customer *</Label>
//             <Select
//               value={fixedFields.customer ?? undefined}
//               onValueChange={(value) => handleFixedFieldChange('customer', value || null)}
//             >
//               <SelectTrigger>
//                 <SelectValue placeholder="Select Customer" />
//               </SelectTrigger>
//               <SelectContent>
//                 {clients.map((client) => (
//                   <SelectItem key={client._id} value={client._id}>
//                     {client.fixedFields.name}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="source">Source *</Label>
//             <Input
//               id="source"
//               value={fixedFields.source}
//               onChange={(e) => handleFixedFieldChange('source', e.target.value)}
//               placeholder="Source"
//             />
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="referredBy">Referred By</Label>
//             <Input
//               id="referredBy"
//               value={fixedFields.referredBy || ''}
//               onChange={(e) => handleFixedFieldChange('referredBy', e.target.value)}
//               placeholder="Referred By"
//             />
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="serviceType">Service Type *</Label>
//             <Select
//               value={fixedFields.serviceType}
//               onValueChange={(value) => handleFixedFieldChange('serviceType', value as Job['fixedFields']['serviceType'])}
//             >
//               <SelectTrigger>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Carried by User">Carried by User</SelectItem>
//                 <SelectItem value="Courier">Courier</SelectItem>
//                 <SelectItem value="On Site">On Site</SelectItem>
//                 <SelectItem value="Pickup">Pickup</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="jobType">Job Type *</Label>
//             <Select
//               value={fixedFields.jobType}
//               onValueChange={(value) => handleFixedFieldChange('jobType', value as Job['fixedFields']['jobType'])}
//             >
//               <SelectTrigger>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="AMC">AMC</SelectItem>
//                 <SelectItem value="Free">Free</SelectItem>
//                 <SelectItem value="No Warranty">No Warranty</SelectItem>
//                 <SelectItem value="Return">Return</SelectItem>
//                 <SelectItem value="Warranty">Warranty</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="assignee">Assignee *</Label>
//             <Select
//               value={fixedFields.assignee ?? undefined}
//               onValueChange={(value) => handleFixedFieldChange('assignee', value || null)}
//             >
//               <SelectTrigger>
//                 <SelectValue placeholder="Select Assignee" />
//               </SelectTrigger>
//               <SelectContent>
//                 {users.map((user) => (
//                   <SelectItem key={user._id} value={user._id}>
//                     {user.name}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="status">Status *</Label>
//             <Select
//               value={fixedFields.status}
//               onValueChange={(value) => handleFixedFieldChange('status', value as Job['fixedFields']['status'])}
//             >
//               <SelectTrigger>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="open">Open</SelectItem>
//                 <SelectItem value="in-progress">In Progress</SelectItem>
//                 <SelectItem value="completed">Completed</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="priority">Priority</Label>
//             <Select
//               value={fixedFields.priority}
//               onValueChange={(value) => handleFixedFieldChange('priority', value as Job['fixedFields']['priority'])}
//             >
//               <SelectTrigger>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="low">Low</SelectItem>
//                 <SelectItem value="medium">Medium</SelectItem>
//                 <SelectItem value="high">High</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col gap-2">
//             <Label htmlFor="dueDate">Due Date</Label>
//             <Input
//               type="date"
//               id="dueDate"
//               value={fixedFields.dueDate ? new Date(fixedFields.dueDate).toISOString().split('T')[0] : ''}
//               onChange={(e) => handleFixedFieldChange('dueDate', e.target.value)}
//             />
//           </div>

//           {/* Service Info */}
//           <div className="col-span-2">
//             <h3 className="text-xl font-semibold mb-4">Service Info</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="flex flex-col gap-2">
//                 <Label htmlFor="service">Service</Label>
//                 <Input
//                   id="service"
//                   value={fixedFields.serviceInfo?.service || ''}
//                   onChange={(e) => handleServiceInfoChange('service', e.target.value)}
//                 />
//               </div>
//               <div className="flex flex-col gap-2">
//                 <Label htmlFor="tags">Tags (comma-separated)</Label>
//                 <Input
//                   id="tags"
//                   value={fixedFields.serviceInfo?.tags?.join(', ') || ''}
//                   onChange={(e) => handleServiceInfoChange('tags', e.target.value.split(', ').map((t) => t.trim()))}
//                 />
//               </div>
//               <div className="flex flex-col gap-2 col-span-2">
//                 <Label htmlFor="remarks">Remarks</Label>
//                 <Textarea
//                   id="remarks"
//                   value={fixedFields.serviceInfo?.remarks || ''}
//                   onChange={(e) => handleServiceInfoChange('remarks', e.target.value)}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Custom Fields */}
//           <div className="col-span-2">
//             <h3 className="text-xl font-semibold mb-4">Custom Fields</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {customFields.map((field) => (
//                 <div key={field._id} className="flex flex-col gap-2">
//                   <Label htmlFor={`custom-${field.name}`}>
//                     {field.label} {field.required && <span className="text-red-500">*</span>}
//                   </Label>
//                   {field.type === 'string' && (
//                     <Input
//                       id={`custom-${field.name}`}
//                       value={customFieldsState[field.name] as string | undefined || ''}
//                       onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                       required={field.required}
//                     />
//                   )}
//                   {field.type === 'number' && (
//                     <Input
//                       type="number"
//                       id={`custom-${field.name}`}
//                       value={customFieldsState[field.name] as number | undefined || ''}
//                       onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
//                       required={field.required}
//                     />
//                   )}
//                   {field.type === 'date' && (
//                     <Input
//                       type="date"
//                       id={`custom-${field.name}`}
//                       value={
//                         customFieldsState[field.name]
//                           ? new Date(customFieldsState[field.name] as string).toISOString().split('T')[0]
//                           : ''
//                       }
//                       onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
//                       required={field.required}
//                     />
//                   )}
//                   {field.type === 'dropdown' && field.options && (
//                     <Select
//                       value={customFieldsState[field.name] as string | undefined || ''}
//                       onValueChange={(value) => handleCustomFieldChange(field.name, value)}
//                       required={field.required}
//                     >
//                       <SelectTrigger>
//                         <SelectValue placeholder={`Select ${field.label}`} />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {field.options.map((opt) => (
//                           <SelectItem key={opt} value={opt}>
//                             {opt}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   )}
//                   {field.type === 'boolean' && (
//                     <Select
//                       value={(customFieldsState[field.name] ?? false).toString()}
//                       onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
//                       required={field.required}
//                     >
//                       <SelectTrigger>
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent>
//                         <SelectItem value="true">Yes</SelectItem>
//                         <SelectItem value="false">No</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   )}
//                 </div>
//               ))}
//             </div>
//           </div>
//         </form>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           {/* View Mode: Display Fixed Fields */}
//           <div>
//             <p><strong>Title:</strong> {job.fixedFields.title}</p>
//             <p><strong>Description:</strong> {job.fixedFields.description || 'N/A'}</p>
//             <p><strong>Customer:</strong> {job.fixedFields.customer?.fixedFields?.name || 'N/A'}</p>
//             <p><strong>Source:</strong> {job.fixedFields.source}</p>
//             <p><strong>Referred By:</strong> {job.fixedFields.referredBy || 'N/A'}</p>
//             <p><strong>Service Type:</strong> {job.fixedFields.serviceType}</p>
//             <p><strong>Job Type:</strong> {job.fixedFields.jobType}</p>
//             <p><strong>Assignee:</strong> {job.fixedFields.assignee?.name || 'N/A'}</p>
//             <p><strong>Status:</strong> {job.fixedFields.status}</p>
//             <p><strong>Priority:</strong> {job.fixedFields.priority}</p>
//             <p><strong>Due Date:</strong> {job.fixedFields.dueDate ? new Date(job.fixedFields.dueDate).toLocaleDateString() : 'N/A'}</p>
//           </div>

//           {/* Service Info */}
//           <div>
//             <h3 className="text-xl font-semibold mb-2">Service Info</h3>
//             <p><strong>Service:</strong> {job.fixedFields.serviceInfo?.service || 'N/A'}</p>
//             <p><strong>Tags:</strong> {job.fixedFields.serviceInfo?.tags?.join(', ') || 'N/A'}</p>
//             <p><strong>Remarks:</strong> {job.fixedFields.serviceInfo?.remarks || 'N/A'}</p>
//           </div>

//           {/* Custom Fields */}
//           <div className="col-span-2">
//             <h3 className="text-xl font-semibold mb-2">Custom Fields</h3>
//             {Object.entries(job.customFields).length > 0 ? (
//               Object.entries(job.customFields).map(([key, value]) => (
//                 <p key={key}>
//                   <strong>{key}:</strong> {Array.isArray(value) ? value.join(', ') : value?.toString() || 'N/A'}
//                 </p>
//               ))
//             ) : (
//               <p>No custom fields</p>
//             )}
//           </div>

//           {/* Comments */}
//           <div className="col-span-2">
//             <h3 className="text-xl font-semibold mb-2">Comments</h3>
//             {job.fixedFields.comments?.length ? (
//               <ul className="list-disc pl-5">
//                 {job.fixedFields.comments.map((comment, index) => (
//                   <li key={index}>{comment}</li>
//                 ))}
//               </ul>
//             ) : (
//               <p>No comments</p>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Loader2, Save, Edit, X, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'react-toastify';

// Interfaces (unchanged)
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

const API_BASE_URL = 'http://localhost:5000/api/jobs';
const USERS_API_URL = 'http://localhost:5000/api/employees/';
const CLIENTS_API_URL = 'http://localhost:5000/api/customers';
const CUSTOM_FIELDS_URL = 'http://localhost:5000/api/custom-fields?module=jobs';

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [fixedFields, setFixedFields] = useState<{
    customer: string | null;
    source: string;
    referredBy?: string;
    serviceType: Job['fixedFields']['serviceType'];
    jobType: Job['fixedFields']['jobType'];
    assignee: string | null;
    status: Job['fixedFields']['status'];
    title: string;
    description?: string;
    priority: Job['fixedFields']['priority'];
    dueDate?: string;
    comments?: string[];
    serviceInfo?: ServiceInfo;
  }>({
    customer: null,
    source: '',
    referredBy: '',
    serviceType: 'On Site',
    jobType: 'Warranty',
    assignee: null,
    status: 'open',
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    comments: [],
    serviceInfo: {},
  });
  const [customFieldsState, setCustomFieldsState] = useState<Record<string, any>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [clients, setClients] = useState<Customer[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!token || !id) {
        setError('Invalid access');
        setLoading(false);
        return;
      }

      try {
        const [jobResponse, usersResponse, clientsResponse, customFieldsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(USERS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(CLIENTS_API_URL, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(CUSTOM_FIELDS_URL, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!jobResponse.ok) throw new Error((await jobResponse.json()).message || 'Failed to fetch job');
        const jobData = await jobResponse.json();
        setJob(jobData.job);
        setFixedFields({
          ...jobData.job.fixedFields,
          customer: jobData.job.fixedFields.customer?._id || null,
          assignee: jobData.job.fixedFields.assignee?._id || null,
        });
        setCustomFieldsState(jobData.job.customFields || {});

        const usersData = await usersResponse.json();
        setUsers(usersData.data?.filter((u: User) => u && u._id && u.name) || []);

        const clientsData = await clientsResponse.json();
        setClients(clientsData.customers?.filter((c: Customer) => c && c._id && c.fixedFields?.name) || []);

        const customFieldsData = await customFieldsResponse.json();
        setCustomFields(customFieldsData.fields?.filter((f: CustomField) => f && f._id && f.name && f.label) || []);

        setError(null);
      } catch (err: any) {
        toast.error(err.message || 'Failed to load job details');
        setError(err.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  const handleFixedFieldChange = (field: keyof typeof fixedFields, value: any) => {
    setFixedFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleCustomFieldChange = (name: string, value: any) => {
    setCustomFieldsState((prev) => ({ ...prev, [name]: value }));
  };

  const handleServiceInfoChange = (field: keyof ServiceInfo, value: any) => {
    setFixedFields((prev) => ({
      ...prev,
      serviceInfo: { ...prev.serviceInfo, [field]: value },
    }));
  };

  const handleUpdate = async () => {
    try {
      const payload = {
        fixedFields: {
          ...fixedFields,
          customer: fixedFields.customer,
          assignee: fixedFields.assignee,
        },
        customFields: customFieldsState,
      };

      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error((await response.json()).message || 'Failed to update job');

      const updatedData = await response.json();
      toast.success(updatedData.message || 'Job updated successfully');
      setJob(updatedData.job);
      setFixedFields({
        ...updatedData.job.fixedFields,
        customer: updatedData.job.fixedFields.customer?._id || null,
        assignee: updatedData.job.fixedFields.assignee?._id || null,
      });
      setCustomFieldsState(updatedData.job.customFields);
      setEditMode(false);
      setError(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update job');
      setError(err.message || 'Failed to update job');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-lg font-medium text-gray-700">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-red-50 p-6 rounded-lg shadow-md max-w-md text-center">
          <p className="text-red-600 font-semibold">Error: {error}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate('/jobs')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <p className="text-gray-700 font-semibold">Job not found</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate('/jobs')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-2xl rounded-xl overflow-hidden">
          <div className="p-6 sm:p-8 bg-gradient-to-r from-blue-500 to-blue-700 text-white">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl sm:text-3xl font-bold">Job: {job.fixedFields.title}</h1>
              <div className="flex gap-2">
                {editMode ? (
                  <>
                    <Button
                      variant="outline"
                      className="bg-white text-blue-700 hover:bg-gray-100 border-white"
                      onClick={() => setEditMode(false)}
                    >
                      <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                    <Button
                      className="bg-green-500 hover:bg-green-600"
                      onClick={handleUpdate}
                    >
                      <Save className="mr-2 h-4 w-4" /> Save Changes
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
                      onClick={() => setEditMode(true)}
                    >
                      <Edit className="mr-2 h-4 w-4" /> Edit Job
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-white text-blue-700 hover:bg-gray-100 border-white"
                      onClick={() => navigate('/jobs')}
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {editMode ? (
              <form className="space-y-8">
                {/* Fixed Fields */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Job Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-gray-700 font-medium">Title *</Label>
                      <Input
                        id="title"
                        value={fixedFields.title}
                        onChange={(e) => handleFixedFieldChange('title', e.target.value)}
                        placeholder="Job Title"
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
                      <Textarea
                        id="description"
                        value={fixedFields.description || ''}
                        onChange={(e) => handleFixedFieldChange('description', e.target.value)}
                        placeholder="Job Description"
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customer" className="text-gray-700 font-medium">Customer *</Label>
                      <Select
                        value={fixedFields.customer ?? undefined}
                        onValueChange={(value) => handleFixedFieldChange('customer', value || null)}
                      >
                        <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                          <SelectValue placeholder="Select Customer" />
                        </SelectTrigger>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client._id} value={client._id}>
                              {client.fixedFields.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="source" className="text-gray-700 font-medium">Source *</Label>
                      <Input
                        id="source"
                        value={fixedFields.source}
                        onChange={(e) => handleFixedFieldChange('source', e.target.value)}
                        placeholder="Source"
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="referredBy" className="text-gray-700 font-medium">Referred By</Label>
                      <Input
                        id="referredBy"
                        value={fixedFields.referredBy || ''}
                        onChange={(e) => handleFixedFieldChange('referredBy', e.target.value)}
                        placeholder="Referred By"
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="serviceType" className="text-gray-700 font-medium">Service Type *</Label>
                      <Select
                        value={fixedFields.serviceType}
                        onValueChange={(value) => handleFixedFieldChange('serviceType', value as Job['fixedFields']['serviceType'])}
                      >
                        <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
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

                    <div className="space-y-2">
                      <Label htmlFor="jobType" className="text-gray-700 font-medium">Job Type *</Label>
                      <Select
                        value={fixedFields.jobType}
                        onValueChange={(value) => handleFixedFieldChange('jobType', value as Job['fixedFields']['jobType'])}
                      >
                        <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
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

                    <div className="space-y-2">
                      <Label htmlFor="assignee" className="text-gray-700 font-medium">Assignee *</Label>
                      <Select
                        value={fixedFields.assignee ?? undefined}
                        onValueChange={(value) => handleFixedFieldChange('assignee', value || null)}
                      >
                        <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                          <SelectValue placeholder="Select Assignee" />
                        </SelectTrigger>
                        <SelectContent>
                          {users.map((user) => (
                            <SelectItem key={user._id} value={user._id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status" className="text-gray-700 font-medium">Status *</Label>
                      <Select
                        value={fixedFields.status}
                        onValueChange={(value) => handleFixedFieldChange('status', value as Job['fixedFields']['status'])}
                      >
                        <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority" className="text-gray-700 font-medium">Priority</Label>
                      <Select
                        value={fixedFields.priority}
                        onValueChange={(value) => handleFixedFieldChange('priority', value as Job['fixedFields']['priority'])}
                      >
                        <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dueDate" className="text-gray-700 font-medium">Due Date</Label>
                      <Input
                        type="date"
                        id="dueDate"
                        value={fixedFields.dueDate ? new Date(fixedFields.dueDate).toISOString().split('T')[0] : ''}
                        onChange={(e) => handleFixedFieldChange('dueDate', e.target.value)}
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Service Info */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Service Info</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="service" className="text-gray-700 font-medium">Service</Label>
                      <Input
                        id="service"
                        value={fixedFields.serviceInfo?.service || ''}
                        onChange={(e) => handleServiceInfoChange('service', e.target.value)}
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tags" className="text-gray-700 font-medium">Tags (comma-separated)</Label>
                      <Input
                        id="tags"
                        value={fixedFields.serviceInfo?.tags?.join(', ') || ''}
                        onChange={(e) => handleServiceInfoChange('tags', e.target.value.split(', ').map((t) => t.trim()))}
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="remarks" className="text-gray-700 font-medium">Remarks</Label>
                      <Textarea
                        id="remarks"
                        value={fixedFields.serviceInfo?.remarks || ''}
                        onChange={(e) => handleServiceInfoChange('remarks', e.target.value)}
                        className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Custom Fields */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Custom Fields</h2>
                  {customFields.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {customFields.map((field) => (
                        <div key={field._id} className="space-y-2">
                          <Label htmlFor={`custom-${field.name}`} className="text-gray-700 font-medium">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </Label>
                          {field.type === 'string' && (
                            <Input
                              id={`custom-${field.name}`}
                              value={customFieldsState[field.name] as string | undefined || ''}
                              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                              required={field.required}
                              className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            />
                          )}
                          {field.type === 'number' && (
                            <Input
                              type="number"
                              id={`custom-${field.name}`}
                              value={customFieldsState[field.name] as number | undefined || ''}
                              onChange={(e) => handleCustomFieldChange(field.name, Number(e.target.value))}
                              required={field.required}
                              className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            />
                          )}
                          {field.type === 'date' && (
                            <Input
                              type="date"
                              id={`custom-${field.name}`}
                              value={
                                customFieldsState[field.name]
                                  ? new Date(customFieldsState[field.name] as string).toISOString().split('T')[0]
                                  : ''
                              }
                              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                              required={field.required}
                              className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            />
                          )}
                          {field.type === 'dropdown' && field.options && (
                            <Select
                              value={customFieldsState[field.name] as string | undefined || ''}
                              onValueChange={(value) => handleCustomFieldChange(field.name, value)}
                              required={field.required}
                            >
                              <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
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
                              value={(customFieldsState[field.name] ?? false).toString()}
                              onValueChange={(value) => handleCustomFieldChange(field.name, value === 'true')}
                              required={field.required}
                            >
                              <SelectTrigger className="border-gray-300 focus:ring-blue-500 focus:border-blue-500">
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
                    </div>
                  ) : (
                    <p className="text-gray-500">No custom fields available</p>
                  )}
                </div>
              </form>
            ) : (
              <div className="space-y-8">
                {/* Fixed Fields */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Job Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-600"><strong className="font-medium">Title:</strong> {job.fixedFields.title}</p>
                      <p className="text-gray-600"><strong className="font-medium">Description:</strong> {job.fixedFields.description || 'N/A'}</p>
                      <p className="text-gray-600"><strong className="font-medium">Customer:</strong> {job.fixedFields.customer?.fixedFields?.name || 'N/A'}</p>
                      <p className="text-gray-600"><strong className="font-medium">Source:</strong> {job.fixedFields.source}</p>
                      <p className="text-gray-600"><strong className="font-medium">Referred By:</strong> {job.fixedFields.referredBy || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600"><strong className="font-medium">Service Type:</strong> {job.fixedFields.serviceType}</p>
                      <p className="text-gray-600"><strong className="font-medium">Job Type:</strong> {job.fixedFields.jobType}</p>
                      <p className="text-gray-600"><strong className="font-medium">Assignee:</strong> {job.fixedFields.assignee?.name || 'N/A'}</p>
                      <p className="text-gray-600"><strong className="font-medium">Status:</strong> 
                        <span className={`inline-block px-2 py-1 rounded-full text-sm ${
                          job.fixedFields.status === 'open' ? 'bg-blue-100 text-blue-800' :
                          job.fixedFields.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {job.fixedFields.status}
                        </span>
                      </p>
                      <p className="text-gray-600"><strong className="font-medium">Priority:</strong> 
                        <span className={`inline-block px-2 py-1 rounded-full text-sm ${
                          job.fixedFields.priority === 'low' ? 'bg-green-100 text-green-800' :
                          job.fixedFields.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {job.fixedFields.priority}
                        </span>
                      </p>
                      <p className="text-gray-600"><strong className="font-medium">Due Date:</strong> {job.fixedFields.dueDate ? new Date(job.fixedFields.dueDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Service Info */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Service Info</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <p className="text-gray-600"><strong className="font-medium">Service:</strong> {job.fixedFields.serviceInfo?.service || 'N/A'}</p>
                    <p className="text-gray-600"><strong className="font-medium">Tags:</strong> 
                      {job.fixedFields.serviceInfo?.tags?.length ? (
                        job.fixedFields.serviceInfo.tags.map((tag, index) => (
                          <span key={index} className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm mr-2 mb-2">
                            {tag}
                          </span>
                        ))
                      ) : (
                        'N/A'
                      )}
                    </p>
                    <p className="text-gray-600 sm:col-span-2"><strong className="font-medium">Remarks:</strong> {job.fixedFields.serviceInfo?.remarks || 'N/A'}</p>
                  </div>
                </div>

                {/* Custom Fields */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Custom Fields</h2>
                  {Object.entries(job.customFields).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Object.entries(job.customFields).map(([key, value]) => (
                        <p key={key} className="text-gray-600">
                          <strong className="font-medium">{key}:</strong> {Array.isArray(value) ? value.join(', ') : value?.toString() || 'N/A'}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No custom fields</p>
                  )}
                </div>

                {/* Comments */}
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                  <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Comments</h2>
                  {job.fixedFields.comments?.length ? (
                    <ul className="space-y-4">
                      {job.fixedFields.comments.map((comment, index) => (
                        <li key={index} className="p-4 bg-white rounded-md shadow-sm text-gray-700">{comment}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500">No comments</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}