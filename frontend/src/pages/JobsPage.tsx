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
import {FilePenLine, Plus} from "lucide-react";
import debounce from "lodash.debounce";
import {toast} from "react-toastify";

// Define interfaces
interface CustomField {
  _id: string;
  name: string;
  label: string;
  type: "string" | "number" | "date" | "dropdown" | "boolean";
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
  jobNumber?: string;
  tenantId: string;
  fixedFields: {
    customer: Customer | string | null;
    source: string;
    referredBy?: string;
    serviceType: "Carried by User" | "Courier" | "On Site" | "Pickup";
    jobType: "AMC" | "Free" | "No Warranty" | "Return" | "Warranty";
    assignee: User | string | null;
    status: "open" | "in-progress" | "completed";
    title: string;
    description?: string;
    priority: "low" | "medium" | "high";
    dueDate?: string;
    comments?: string[];
    serviceInfo?: ServiceInfo;
  };
  customFields: Record<string, string | number | boolean | string[]>;
  createdAt: string;
  updatedAt: string;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/jobs`;
const CUSTOM_FIELDS_URL = `${
  import.meta.env.VITE_API_URL
}/api/custom-fields?module=jobs`;
const USERS_API_URL = `${import.meta.env.VITE_API_URL}/api/employees`;
const CLIENTS_API_URL = `${import.meta.env.VITE_API_URL}/api/customers`;

export default function JobsPage() {
  const {token} = useContext(AuthContext);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [showCustomerForm, setShowCustomerForm] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [clients, setClients] = useState<Customer[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [customerCustomFields, setCustomerCustomFields] = useState<
    CustomField[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterCustomer, setFilterCustomer] = useState<string>("");

  // Job Form States (split for performance)
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [customer, setCustomer] = useState("");
  const [source, setSource] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [serviceType, setServiceType] =
    useState<Job["fixedFields"]["serviceType"]>("On Site");
  const [jobType, setJobType] =
    useState<Job["fixedFields"]["jobType"]>("Warranty");
  const [assignee, setAssignee] = useState("");
  const [status, setStatus] = useState<Job["fixedFields"]["status"]>("open");
  const [priority, setPriority] =
    useState<Job["fixedFields"]["priority"]>("medium");
  const [dueDate, setDueDate] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const [serviceInfo, setServiceInfo] = useState<ServiceInfo>({});
  const [customFieldsState, setCustomFieldsState] = useState<
    Record<string, string | number | boolean | string[]>
  >({});

  // Customer Form States
  const [customerFixedFields, setCustomerFixedFields] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    company: "",
  });
  const [customerCustomFieldsState, setCustomerCustomFieldsState] = useState<
    Record<string, string | number | boolean | string[]>
  >({});

  // Debounced state updates
  const debouncedSetTitle = useCallback(
    debounce((value: string) => setTitle(value), 300),
    []
  );
  const debouncedSetDescription = useCallback(
    debounce((value: string) => setDescription(value), 300),
    []
  );
  const debouncedSetSource = useCallback(
    debounce((value: string) => setSource(value), 300),
    []
  );
  const debouncedSetReferredBy = useCallback(
    debounce((value: string) => setReferredBy(value), 300),
    []
  );
  const debouncedSetComments = useCallback(
    debounce((value: string[]) => setComments(value), 300),
    []
  );
  // const debouncedSetServiceInfo = useCallback(
  //   debounce((newInfo: ServiceInfo) => setServiceInfo(newInfo), 300),
  //   []
  // );

  const debouncedSetServiceInfo = useCallback(
    debounce((newInfo: ServiceInfo) => setServiceInfo(newInfo), 300),
    []
  );

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError("No authentication token available");
        return;
      }
      try {
        const [
          jobsResponse,
          usersResponse,
          clientsResponse,
          customFieldsResponse,
          customerCustomFieldsResponse,
        ] = await Promise.all([
          fetch(API_BASE_URL, {headers: {Authorization: `Bearer ${token}`}}),
          fetch(USERS_API_URL, {headers: {Authorization: `Bearer ${token}`}}),
          fetch(CLIENTS_API_URL, {headers: {Authorization: `Bearer ${token}`}}),
          fetch(CUSTOM_FIELDS_URL, {
            headers: {Authorization: `Bearer ${token}`},
          }),
          fetch(
            `${
              import.meta.env.VITE_API_URL
            }/api/custom-fields?module=customers`,
            {
              headers: {Authorization: `Bearer ${token}`},
            }
          ),
        ]);

        if (!jobsResponse.ok)
          throw new Error(
            (await jobsResponse.json()).message || "Failed to fetch jobs"
          );
        const jobsData = await jobsResponse.json();
        setJobs(
          jobsData.jobs?.filter(
            (j: Job) => j && j._id && j.tenantId && j.fixedFields?.title
          ) || []
        );

        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(
            usersData.data?.filter((u: User) => u && u._id && u.name) || []
          );
        } else {
          console.error("Failed to fetch users:", await usersResponse.text());
          setUsers([]);
        }

        if (clientsResponse.ok) {
          const clientsData = await clientsResponse.json();
          setClients(
            clientsData.customers?.filter(
              (c: Customer) => c && c._id && c.fixedFields?.name
            ) || []
          );
        } else {
          console.error(
            "Failed to fetch clients:",
            await clientsResponse.text()
          );
          setClients([]);
        }

        if (customFieldsResponse.ok) {
          const customFieldsData = await customFieldsResponse.json();
          setCustomFields(
            customFieldsData.fields?.filter(
              (f: CustomField) => f && f._id && f.name && f.label
            ) || []
          );
        } else {
          console.error(
            "Failed to fetch job custom fields:",
            await customFieldsResponse.text()
          );
          setCustomFields([]);
        }

        if (customerCustomFieldsResponse.ok) {
          const customerCustomFieldsData =
            await customerCustomFieldsResponse.json();
          setCustomerCustomFields(
            customerCustomFieldsData.fields?.filter(
              (f: CustomField) => f && f._id && f.name && f.label
            ) || []
          );
        } else {
          console.error(
            "Failed to fetch customer custom fields:",
            await customerCustomFieldsResponse.text()
          );
          setCustomerCustomFields([]);
        }

        setError(null);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        setError(error.message || "Failed to load data");
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    if (editingJob) {
      setTitle(editingJob.fixedFields.title || "");
      setDescription(editingJob.fixedFields.description || "");
      setCustomer(
        typeof editingJob.fixedFields.customer === "string"
          ? editingJob.fixedFields.customer
          : editingJob.fixedFields.customer?._id || ""
      );
      setSource(editingJob.fixedFields.source || "");
      setReferredBy(editingJob.fixedFields.referredBy || "");
      setServiceType(editingJob.fixedFields.serviceType || "On Site");
      setJobType(editingJob.fixedFields.jobType || "Warranty");
      setAssignee(
        typeof editingJob.fixedFields.assignee === "string"
          ? editingJob.fixedFields.assignee
          : editingJob.fixedFields.assignee?._id || ""
      );
      setStatus(editingJob.fixedFields.status || "open");
      setPriority(editingJob.fixedFields.priority || "medium");
      setDueDate(
        editingJob.fixedFields.dueDate
          ? new Date(editingJob.fixedFields.dueDate).toISOString().split("T")[0]
          : ""
      );
      setComments(editingJob.fixedFields.comments || []);
      setServiceInfo(editingJob.fixedFields.serviceInfo || {});
      setCustomFieldsState(editingJob.customFields || {});
      setShowForm(true);
    } else {
      setTitle("");
      setDescription("");
      setCustomer("");
      setSource("");
      setReferredBy("");
      setServiceType("On Site");
      setJobType("Warranty");
      setAssignee("");
      setStatus("open");
      setPriority("medium");
      setDueDate("");
      setComments([]);
      setServiceInfo({});
      setCustomFieldsState({});
    }
  }, [editingJob]);

  const handleCloseForm = useCallback(() => {
    setEditingJob(null);
    setShowForm(false);
  }, []);

  const handleCloseCustomerForm = useCallback(() => {
    setShowCustomerForm(false);
    setCustomerFixedFields({
      name: "",
      email: "",
      phone: "",
      address: "",
      company: "",
    });
    setCustomerCustomFieldsState({});
  }, []);

  const handleCustomerCustomFieldChange = useCallback(
    (fieldName: string, value: string | number | boolean | string[]) => {
      setCustomerCustomFieldsState((prev) => ({
        ...prev,
        [fieldName]: value,
      }));
    },
    []
  );

  const handleSubmitJob = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!title.trim() || !customer || !assignee) {
        toast.warn("Title, Customer, and Assignee are required.");
        return;
      }

      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      let errorMessage = "";
      if (!objectIdRegex.test(customer))
        errorMessage += "Invalid customer selected. ";
      if (!objectIdRegex.test(assignee))
        errorMessage += "Invalid assignee selected. ";
      if (errorMessage) {
        toast.info(
          `${errorMessage}Please choose valid options from the lists.`
        );
        return;
      }

      const requiredFields = customFields.filter((field) => field.required);
      for (const field of requiredFields) {
        if (!customFieldsState[field.name]) {
          toast.info(`${field.label} is required.`);
          return;
        }
      }

      const jobData = {
        fixedFields: {
          title,
          description: description || undefined,
          customer,
          source: source || undefined,
          referredBy: referredBy || undefined,
          serviceType,
          jobType,
          assignee,
          status,
          priority,
          dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
          comments: comments.length ? comments : undefined,
          serviceInfo: Object.keys(serviceInfo).length
            ? serviceInfo
            : undefined,
        },
        customFields: customFieldsState,
      };

      try {
        const url = editingJob
          ? `${API_BASE_URL}/${editingJob._id}`
          : API_BASE_URL;
        const method = editingJob ? "PUT" : "POST";
        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(jobData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          toast.error(errorData.message || "Failed to save job");
          throw new Error(errorData.message || "Failed to save job");
        }
        const savedJobResponse = await response.json();
        const savedJob: Job = savedJobResponse.data;
        toast.success(savedJobResponse.message || "Job saved successfully");

        if (editingJob) {
          setJobs((prev) =>
            prev.map((j) => (j._id === savedJob._id ? savedJob : j))
          );
        } else {
          setJobs((prev) => [savedJob, ...prev]);
        }
        handleCloseForm();
      } catch (error: any) {
        console.error("Error saving job:", error);
        toast.error(error.message || "Failed to save job.");
      }
    },
    [
      title,
      description,
      customer,
      source,
      referredBy,
      serviceType,
      jobType,
      assignee,
      status,
      priority,
      dueDate,
      comments,
      serviceInfo,
      customFieldsState,
      editingJob,
      token,
      customFields,
      handleCloseForm,
    ]
  );

  const handleSubmitCustomer = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!customerFixedFields.name.trim()) {
        toast.warn("Customer Name is required.");
        return;
      }

      const requiredFields = customerCustomFields.filter(
        (field) => field.required
      );
      for (const field of requiredFields) {
        if (!customerCustomFieldsState[field.name]) {
          toast.warn(`${field.label} is required.`);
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
        const response = await fetch(CLIENTS_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(customerData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          toast.error(errorData.message || "Failed to save customer");
          throw new Error(errorData.message || "Failed to save customer");
        }
        const savedCustomerResponse = await response.json();
        const savedCustomer: Customer = savedCustomerResponse.data;
        toast.success(savedCustomerResponse.message || "Customer saved successfully");

        setClients((prev) => [savedCustomer, ...prev]);
        setCustomer(savedCustomer._id);
        handleCloseCustomerForm();
      } catch (error: any) {
        console.error("Error saving customer:", error);
        toast.error(error.message || "Failed to save customer.");
      }
    },
    [
      customerFixedFields,
      customerCustomFieldsState,
      token,
      customerCustomFields,
      handleCloseCustomerForm,
    ]
  );

  const handleCustomFieldChange = useCallback(
    (fieldName: string, value: string | number | boolean | string[]) => {
      setCustomFieldsState((prev) => ({
        ...prev,
        [fieldName]: value,
      }));
    },
    []
  );

  const handleServiceInfoChange = useCallback(
    (field: keyof ServiceInfo, value: string | string[]) => {
      debouncedSetServiceInfo({...serviceInfo, [field]: value});
    },
    [serviceInfo, debouncedSetServiceInfo]
  );

  const filteredJobs = useMemo(() => {
    let result = jobs;
    if (filterCustomer) {
      result = result.filter((job) => {
        const custId =
          typeof job.fixedFields.customer === "string"
            ? job.fixedFields.customer
            : job.fixedFields.customer?._id;
        return custId === filterCustomer;
      });
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter((job) => {
        const title = job.fixedFields.title || "";
        const jobNumber = job.jobNumber || job._id.slice(-6).toUpperCase();
        const clientName =
          typeof job.fixedFields.customer === "string"
            ? clients.find((c) => c._id === job.fixedFields.customer)
                ?.fixedFields?.name || ""
            : job.fixedFields.customer?.fixedFields?.name || "";
        const clientPhone =
          typeof job.fixedFields.customer === "string"
            ? clients.find((c) => c._id === job.fixedFields.customer)
                ?.fixedFields?.phone || ""
            : job.fixedFields.customer?.fixedFields?.phone || "";
        const assigneeName =
          typeof job.fixedFields.assignee === "string"
            ? users.find((u) => u._id === job.fixedFields.assignee)?.name || ""
            : job.fixedFields.assignee?.name || "";
        const customFieldValues = Object.values(job.customFields || {})
          .join(" ")
          .toLowerCase();
        return (
          title.toLowerCase().includes(lowerCaseSearchTerm) ||
          clientName.toLowerCase().includes(lowerCaseSearchTerm) ||
          assigneeName.toLowerCase().includes(lowerCaseSearchTerm) ||
          customFieldValues.includes(lowerCaseSearchTerm) ||
          jobNumber.toLowerCase().includes(lowerCaseSearchTerm) ||
          clientPhone.toLowerCase().includes(lowerCaseSearchTerm)
        );
      });
    }
    return result.sort((a, b) => {
      const statusOrder = {completed: 3, "in-progress": 2, open: 1};
      return (
        statusOrder[b.fixedFields.status] - statusOrder[a.fixedFields.status] ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }, [jobs, filterCustomer, searchTerm, clients, users]);

  const selectedCustomer = useMemo(
    () => clients.find((c) => c._id === customer),
    [clients, customer]
  );

  const columns = useMemo<ColumnDef<Job>[]>(
    () => [
      {
        accessorKey: "jobNumber",
        header: "Job Number",
        cell: ({row}) =>
          row.original.jobNumber || row.original._id.slice(-6).toUpperCase(),
      },
      {
        accessorKey: "fixedFields.title",
        header: "Title",
      },
      {
        header: "Customer Name",
        cell: ({row}) => {
          const job = row.original;
          const customer =
            typeof job.fixedFields.customer === "string"
              ? clients.find((c) => c._id === job.fixedFields.customer)
              : job.fixedFields.customer;
          return customer?.fixedFields.name || "N/A";
        },
      },
      {
        header: "Customer Number",
        cell: ({row}) => {
          const job = row.original;
          const customer =
            typeof job.fixedFields.customer === "string"
              ? clients.find((c) => c._id === job.fixedFields.customer)
              : job.fixedFields.customer;
          return customer?.fixedFields.phone || "N/A";
        },
      },
      {
        header: "Assignee",
        cell: ({row}) => {
          const job = row.original;
          const assignee =
            typeof job.fixedFields.assignee === "string"
              ? users.find((u) => u._id === job.fixedFields.assignee)
              : job.fixedFields.assignee;
          return assignee?.name || "N/A";
        },
      },
      {
        accessorKey: "fixedFields.status",
        header: "Status",
      },
      {
        accessorKey: "fixedFields.priority",
        header: "Priority",
      },
      {
        accessorKey: "fixedFields.dueDate",
        header: "Due Date",
        cell: ({row}) =>
          row.original.fixedFields.dueDate
            ? new Date(row.original.fixedFields.dueDate).toLocaleDateString()
            : "N/A",
      },
      // ...customFields.map((field) => ({
      //   header: field.label,
      //   cell: ({ row }: { row: { original: Job } }) => {
      //     const value = row.original.customFields[field.name];
      //     if (Array.isArray(value)) return value.join(', ');
      //     return value?.toString() || 'N/A';
      //   },
      // })),
      {
        header: "Actions",
        id: "actions",
        cell: ({row}) => (
          <Button
            variant="ghost"
            onClick={() => setEditingJob(row.original)}
          >
            <FilePenLine className="h-4 w-4" />
          </Button>
        ),
      },
    ],
    [clients, users, customFields]
  );

  const table = useReactTable({
    data: filteredJobs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

  if (error) return <div className="text-red-500 p-4">{error}</div>;

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Jobs</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label
              htmlFor="search"
              className={labelStyle}
            >
              Search Jobs
            </label>
            <Input
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, customer name, phone, job number..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label
              htmlFor="filterCustomer"
              className={labelStyle}
            >
              Customer
            </label>
            <Select
              value={filterCustomer}
              onValueChange={setFilterCustomer}
            >
              <SelectTrigger className={inputStyle}>
                <SelectValue placeholder="All Customers" />
              </SelectTrigger>

              <SelectContent>
                {clients.map((c) => (
                  <SelectItem
                    key={c._id}
                    value={c._id}
                  >
                    {c.fixedFields.name} - {c.fixedFields.phone || "N/A"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={() => {
              setEditingJob(null);
              setShowForm(true);
            }}
          >
            Add New Job
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="bg-gray-50 text-gray-900 font-medium"
                    >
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
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="hover:bg-gray-50"
                  >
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
                    No jobs found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Job Form Dialog */}
        <Dialog
          open={showForm}
          onOpenChange={setShowForm}
        >
          <DialogContent className="min-w-[800px]">
            <DialogHeader>
              <DialogTitle>{editingJob ? "Edit Job" : "Add Job"}</DialogTitle>
              <DialogDescription>
                Fill in the job details below.
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[70vh] pr-2">
              <form
                onSubmit={handleSubmitJob}
                className="space-y-6"
              >
                <div className="grid gap-6 mb-4 md:grid-cols-3">
                  {editingJob && (
                    <div>
                      <label className={labelStyle}>Job Number</label>
                      <Input
                        value={
                          editingJob.jobNumber ||
                          editingJob._id.slice(-6).toUpperCase()
                        }
                        disabled
                        className={inputStyle}
                      />
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="title"
                      className={labelStyle}
                    >
                      Title <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => debouncedSetTitle(e.target.value)}
                      placeholder="e.g., Laptop Repair"
                      className={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="customer"
                      className={labelStyle}
                    >
                      Customer Name <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={customer}
                      onValueChange={setCustomer}
                    >
                      <SelectTrigger className={inputStyle}>
                        <SelectValue placeholder="Select Customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem
                            key={client._id}
                            value={client._id}
                          >
                            {client.fixedFields.name} -{" "}
                            {client.fixedFields.phone || "N/A"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      onClick={() => setShowCustomerForm(true)}
                      variant="outline"
                      className="mt-2"
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add New Customer
                    </Button>
                  </div>
                  {selectedCustomer && (
                    <div>
                      <label className={labelStyle}>Customer Ph. No.</label>
                      <Input
                        value={selectedCustomer.fixedFields.phone || "N/A"}
                        disabled
                        className={inputStyle}
                      />
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="assignee"
                      className={labelStyle}
                    >
                      Assignee <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={assignee}
                      onValueChange={setAssignee}
                    >
                      <SelectTrigger className={inputStyle}>
                        <SelectValue placeholder="Select Assignee" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem
                            key={user._id}
                            value={user._id}
                          >
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label
                      htmlFor="status"
                      className={labelStyle}
                    >
                      Status
                    </label>
                    <Select
                      value={status}
                      onValueChange={(value) =>
                        setStatus(value as Job["fixedFields"]["status"])
                      }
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
                    <label
                      htmlFor="priority"
                      className={labelStyle}
                    >
                      Priority
                    </label>
                    <Select
                      value={priority}
                      onValueChange={(value) =>
                        setPriority(value as Job["fixedFields"]["priority"])
                      }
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
                    <label
                      htmlFor="serviceType"
                      className={labelStyle}
                    >
                      Service Type
                    </label>
                    <Select
                      value={serviceType}
                      onValueChange={(value) =>
                        setServiceType(
                          value as Job["fixedFields"]["serviceType"]
                        )
                      }
                    >
                      <SelectTrigger className={inputStyle}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Carried by User">
                          Carried by User
                        </SelectItem>
                        <SelectItem value="Courier">Courier</SelectItem>
                        <SelectItem value="On Site">On Site</SelectItem>
                        <SelectItem value="Pickup">Pickup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label
                      htmlFor="jobType"
                      className={labelStyle}
                    >
                      Job Type
                    </label>
                    <Select
                      value={jobType}
                      onValueChange={(value) =>
                        setJobType(value as Job["fixedFields"]["jobType"])
                      }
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
                    <label
                      htmlFor="source"
                      className={labelStyle}
                    >
                      Source
                    </label>
                    <Input
                      id="source"
                      value={source}
                      onChange={(e) => debouncedSetSource(e.target.value)}
                      placeholder="e.g., Website"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="referredBy"
                      className={labelStyle}
                    >
                      Referred By
                    </label>
                    <Input
                      id="referredBy"
                      value={referredBy}
                      onChange={(e) => debouncedSetReferredBy(e.target.value)}
                      placeholder="e.g., John Doe"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="dueDate"
                      className={labelStyle}
                    >
                      Due Date
                    </label>
                    <Input
                      type="date"
                      id="dueDate"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className={inputStyle}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="description"
                      className={labelStyle}
                    >
                      Description
                    </label>
                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) => debouncedSetDescription(e.target.value)}
                      placeholder="Provide full details..."
                      className={`${inputStyle} min-h-[80px]`}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="comments"
                      className={labelStyle}
                    >
                      Comments
                    </label>
                    <textarea
                      id="comments"
                      value={comments.join("\n")}
                      onChange={(e) =>
                        debouncedSetComments(
                          e.target.value.split("\n").filter(Boolean)
                        )
                      }
                      placeholder="Enter comments (one per line)..."
                      className={`${inputStyle} min-h-[80px]`}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className={labelStyle}>Service Info</label>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="serviceInfo-service"
                          className={labelStyle}
                        >
                          Service
                        </label>
                        <Input
                          id="serviceInfo-service"
                          value={serviceInfo.service || ""}
                          onChange={(e) =>
                            handleServiceInfoChange("service", e.target.value)
                          }
                          placeholder="e.g., Screen Replacement"
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="serviceInfo-tags"
                          className={labelStyle}
                        >
                          Tags
                        </label>
                        <Input
                          id="serviceInfo-tags"
                          value={serviceInfo.tags?.join(",") || ""}
                          onChange={(e) =>
                            handleServiceInfoChange(
                              "tags",
                              e.target.value.split(",").filter(Boolean)
                            )
                          }
                          placeholder="e.g., urgent, hardware"
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="serviceInfo-remarks"
                          className={labelStyle}
                        >
                          Remarks
                        </label>
                        <Input
                          id="serviceInfo-remarks"
                          value={serviceInfo.remarks || ""}
                          onChange={(e) =>
                            handleServiceInfoChange("remarks", e.target.value)
                          }
                          placeholder="e.g., Customer reported issue"
                          className={inputStyle}
                        />
                      </div>
                    </div>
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
                            (customFieldsState[field.name] as string) || ""
                          }
                          onChange={(e) =>
                            handleCustomFieldChange(field.name, e.target.value)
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
                            (customFieldsState[field.name] as number) || ""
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
                            handleCustomFieldChange(field.name, e.target.value)
                          }
                          className={inputStyle}
                          required={field.required}
                        />
                      )}
                      {field.type === "dropdown" && field.options && (
                        <Select
                          value={
                            (customFieldsState[field.name] as string) || ""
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
                            customFieldsState[field.name]?.toString() || "false"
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
                    {editingJob ? "Update Job" : "Add Job"}
                  </Button>
                </DialogFooter>
              </form>
            </div>
          </DialogContent>
        </Dialog>

        {/* Customer Form Dialog */}
        <Dialog
          open={showCustomerForm}
          onOpenChange={setShowCustomerForm}
        >
          <DialogContent className="max-w-6xl">
            <DialogHeader>
              <DialogTitle>Add Customer</DialogTitle>
              <DialogDescription>
                Fill in the customer details below.
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[70vh] pr-2">
              <form
                onSubmit={handleSubmitCustomer}
                className="space-y-6"
              >
                <div className="grid gap-6 mb-4 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="name"
                      className={labelStyle}
                    >
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="name"
                      value={customerFixedFields.name}
                      onChange={(e) =>
                        setCustomerFixedFields({
                          ...customerFixedFields,
                          name: e.target.value,
                        })
                      }
                      placeholder="e.g., John Doe"
                      className={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className={labelStyle}
                    >
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      value={customerFixedFields.email}
                      onChange={(e) =>
                        setCustomerFixedFields({
                          ...customerFixedFields,
                          email: e.target.value,
                        })
                      }
                      placeholder="e.g., john.doe@example.com"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className={labelStyle}
                    >
                      Phone
                    </label>
                    <Input
                      id="phone"
                      type="tel"
                      value={customerFixedFields.phone}
                      onChange={(e) =>
                        setCustomerFixedFields({
                          ...customerFixedFields,
                          phone: e.target.value,
                        })
                      }
                      placeholder="e.g., +1234567890"
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="company"
                      className={labelStyle}
                    >
                      Company
                    </label>
                    <Input
                      id="company"
                      value={customerFixedFields.company}
                      onChange={(e) =>
                        setCustomerFixedFields({
                          ...customerFixedFields,
                          company: e.target.value,
                        })
                      }
                      placeholder="e.g., Acme Corp"
                      className={inputStyle}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="address"
                      className={labelStyle}
                    >
                      Address
                    </label>
                    <Input
                      id="address"
                      value={customerFixedFields.address}
                      onChange={(e) =>
                        setCustomerFixedFields({
                          ...customerFixedFields,
                          address: e.target.value,
                        })
                      }
                      placeholder="e.g., 123 Main St"
                      className={inputStyle}
                    />
                  </div>
                  {customerCustomFields.map((field) => (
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
                            (customerCustomFieldsState[field.name] as
                              | string
                              | undefined) || ""
                          }
                          onChange={(e) =>
                            handleCustomerCustomFieldChange(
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
                            (customerCustomFieldsState[field.name] as
                              | number
                              | undefined) || ""
                          }
                          onChange={(e) =>
                            handleCustomerCustomFieldChange(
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
                            customerCustomFieldsState[field.name]
                              ? new Date(
                                  customerCustomFieldsState[
                                    field.name
                                  ] as string
                                )
                                  .toISOString()
                                  .split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            handleCustomerCustomFieldChange(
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
                            (customerCustomFieldsState[field.name] as
                              | string
                              | undefined) || ""
                          }
                          onValueChange={(value) =>
                            handleCustomerCustomFieldChange(field.name, value)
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
                            customerCustomFieldsState[field.name]?.toString() ||
                            "false"
                          }
                          onValueChange={(value) =>
                            handleCustomerCustomFieldChange(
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
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCloseCustomerForm}
                  >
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
  );
}