import React, { useCallback, useMemo, useEffect, useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

// Error Boundary Component
// class ErrorBoundary {
//   children: React.ReactNode;
// }
// interface Props {
//   hasError: boolean;
// }

// class ErrorBoundary extends React.Component<ErrorBoundary, Props> {
//   state = { hasError: false };

//   static getDerivedStateFromError(error: any) {
//     console.log(error);
//     return { hasError: true };
//   }

//   render() {
//     if (this.state.hasError) {
//       return <h1>Something went wrong</h1>;
//     }
//     return this.props.children;
//   }
// }

// Define interfaces
interface DeviceInfo {
  deviceType: "Laptop" | "Desktop" | "All in One" | "Monitor" | "Projector" | "CCTV" | "Motherboard" | "Printer";
  deviceBrand: string;
  deviceModel: string;
  serialNumber: string;
  accessories?: string;
  storageLocation?: string;
  devicePassword?: string;
}

interface ServiceInfo {
  service?: string;
  tags?: string[];
  hardwareConfigurations?: string;
  remarks?: string;
}

interface Job {
  id: string;
  customer: string | { _id: string; customerName: string; email: string; phone: string; address: string; gstNumber?: string; companyName?: string; status?: string };
  source: string;
  referredBy?: string;
  serviceType: "Carried by User" | "Courier" | "On Site" | "Pickup";
  jobType: "AMC" | "Free" | "No Warranty" | "Return" | "Warranty";
  assignee: string | { _id: string; name: string; email: string; jobTitle: string; department: string; role: string };
  deviceInfo: DeviceInfo;
  serviceInfo: ServiceInfo;
  status: "open" | "in-progress" | "completed";
  createdAt?: string;
  title?: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  dueDate?: string;
  comments?: string[];
}

interface Employee {
  _id: string; // Changed to _id to match API response
  name: string;
}

interface Customer {
  _id: string; // Changed to _id to match API response
  customerName: string;
}

const API_BASE_URL = "http://localhost:5000/api/jobs";
const EMPLOYEE_API_URL = "http://localhost:5000/api/employee";
const CUSTOMER_API_URL = "http://localhost:5000/api/customers";

export default function JobsPage() {
  const { token, subdomain } = useContext(AuthContext);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Form States
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobStatus, setJobStatus] = useState<Job["status"]>("open");
  const [jobPriority, setJobPriority] = useState<Job["priority"]>("medium");
  const [jobDueDate, setJobDueDate] = useState("");
  const [customer, setCustomer] = useState("");
  const [source, setSource] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [serviceType, setServiceType] = useState<Job["serviceType"]>("On Site");
  const [jobType, setJobType] = useState<Job["jobType"]>("Warranty");
  const [assignee, setAssignee] = useState("");
  const [deviceType, setDeviceType] = useState<DeviceInfo["deviceType"]>("Laptop");
  const [deviceBrand, setDeviceBrand] = useState("");
  const [deviceModel, setDeviceModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [accessories, setAccessories] = useState("");
  const [storageLocation, setStorageLocation] = useState("");
  const [devicePassword, setDevicePassword] = useState("");
  const [service, setService] = useState("");
  const [tags, setTags] = useState("");
  const [hardwareConfigurations, setHardwareConfigurations] = useState("");
  const [remarks, setRemarks] = useState("");
  const [jobComments, setJobComments] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const jobsResponse = await fetch(API_BASE_URL, {
          headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
        });
        if (!jobsResponse.ok) throw new Error("Failed to fetch jobs");
        const jobsData = await jobsResponse.json();
        const normalizedJobs = (jobsData.data || []).map((job: any) => ({
          id: job._id,
          // Always use _id for customer, fallback to empty string
          customer: typeof job.customer === "object" ? job.customer._id : job.customer || "",
          source: job.source || "",
          referredBy: job.referredBy,
          serviceType: job.serviceType,
          jobType: job.jobType,
          // Always use _id for assignee, fallback to empty string
          assignee: typeof job.assignee === "object" ? job.assignee._id : job.assignee || "",
          deviceInfo: job.deviceInfo,
          serviceInfo: job.serviceInfo,
          status: job.status || "open",
          createdAt: job.createdAt,
          title: job.title || `Job ${job._id.slice(-6)}`,
          description: job.description || "",
          priority: job.priority || "medium",
          dueDate: job.dueDate,
          comments: job.comments || [],
        }));
        setJobs(normalizedJobs);

        const employeesResponse = await fetch(`${EMPLOYEE_API_URL}/getemployee`, {
          headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
        });
        if (employeesResponse.ok) {
          const employeesData = await employeesResponse.json();
          setEmployees(employeesData.data?.map((emp: any) => ({ _id: emp._id, name: emp.name })) || []);
        }

        const customersResponse = await fetch(CUSTOMER_API_URL, {
          headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
        });
        if (customersResponse.ok) {
          const customersData = await customersResponse.json();
          setCustomers(customersData.data?.map((cust: any) => ({ _id: cust.id, customerName: cust.customerName })) || []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token, subdomain]);

  useEffect(() => {
    if (editingJob) {
      setJobTitle(editingJob.title || "");
      setJobDescription(editingJob.description || "");
      setJobStatus(editingJob.status);
      setJobPriority(editingJob.priority || "medium");
      setJobDueDate(editingJob.dueDate ? new Date(editingJob.dueDate).toISOString().split("T")[0] : "");
      // Fix: Ensure customer is always an ObjectId or empty string
      setCustomer(
        typeof editingJob.customer === "string"
          ? editingJob.customer
          : editingJob.customer._id || ""
      );
      setSource(editingJob.source || "");
      setReferredBy(editingJob.referredBy || "");
      setServiceType(editingJob.serviceType);
      setJobType(editingJob.jobType);
      // Fix: Ensure assignee is always an ObjectId or empty string
      setAssignee(
        typeof editingJob.assignee === "string"
          ? editingJob.assignee
          : editingJob.assignee._id || ""
      );
      setDeviceType(editingJob.deviceInfo.deviceType);
      setDeviceBrand(editingJob.deviceInfo.deviceBrand);
      setDeviceModel(editingJob.deviceInfo.deviceModel);
      setSerialNumber(editingJob.deviceInfo.serialNumber);
      setAccessories(editingJob.deviceInfo.accessories || "");
      setStorageLocation(editingJob.deviceInfo.storageLocation || "");
      setDevicePassword(editingJob.deviceInfo.devicePassword || "");
      setService(editingJob.serviceInfo.service || "");
      setTags(editingJob.serviceInfo.tags?.join(",") || "");
      setHardwareConfigurations(editingJob.serviceInfo.hardwareConfigurations || "");
      setRemarks(editingJob.serviceInfo.remarks || "");
      setJobComments(editingJob.comments?.join("\n") || "");
      setShowForm(true);
    } else {
      setJobTitle("");
      setJobDescription("");
      setJobStatus("open");
      setJobPriority("medium");
      setJobDueDate("");
      setCustomer("");
      setSource("");
      setReferredBy("");
      setServiceType("On Site");
      setJobType("Warranty");
      setAssignee("");
      setDeviceType("Laptop");
      setDeviceBrand("");
      setDeviceModel("");
      setSerialNumber("");
      setAccessories("");
      setStorageLocation("");
      setDevicePassword("");
      setService("");
      setTags("");
      setHardwareConfigurations("");
      setRemarks("");
      setJobComments("");
    }
  }, [editingJob]);

  const handleCloseForm = () => {
    setEditingJob(null);
    setShowForm(false);
  };

  const handleSubmitJob = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !jobTitle.trim() ||
        !customer || // Ensure customer is not empty
        !source.trim() ||
        !assignee ||
        !deviceBrand.trim() ||
        !deviceModel.trim() ||
        !serialNumber.trim()
      ) {
        alert("Job Title, Customer, Source, Assignee, Device Brand, Device Model, and Serial Number are required.");
        return;
      }

      // Fix: Validate that customer is a valid ObjectId (24-character hex string)
      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      if (!objectIdRegex.test(customer)) {
        alert("Invalid customer selected. Please choose a valid customer from the list.");
        return;
      }

      const jobData = {
        title: jobTitle,
        description: jobDescription || undefined,
        status: jobStatus,
        priority: jobPriority,
        dueDate: jobDueDate ? new Date(jobDueDate).toISOString() : undefined,
        customer, // Send customer as ObjectId string
        source,
        referredBy: referredBy || undefined,
        serviceType,
        jobType,
        assignee,
        deviceInfo: {
          deviceType,
          deviceBrand,
          deviceModel,
          serialNumber,
          accessories: accessories || undefined,
          storageLocation: storageLocation || undefined,
          devicePassword: devicePassword || undefined,
        },
        serviceInfo: {
          service: service || undefined,
          tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : undefined,
          hardwareConfigurations: hardwareConfigurations || undefined,
          remarks: remarks || undefined,
        },
        comments: jobComments ? jobComments.split("\n").map((c) => c.trim()).filter(Boolean) : undefined,
      };

      try {
        const url = editingJob ? `${API_BASE_URL}/${editingJob.id}` : API_BASE_URL;
        const method = editingJob ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "x-tenant-subdomain": subdomain,
          },
          body: JSON.stringify(jobData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to save job");
        }
        const savedJobResponse = await response.json();
        const savedJob: Job = {
          id: savedJobResponse.data._id || savedJobResponse.data.id,
          customer: savedJobResponse.data.customer._id || savedJobResponse.data.customer || "",
          source: savedJobResponse.data.source || "",
          referredBy: savedJobResponse.data.referredBy,
          serviceType: savedJobResponse.data.serviceType,
          jobType: savedJobResponse.data.jobType,
          assignee: savedJobResponse.data.assignee._id || savedJobResponse.data.assignee || "",
          deviceInfo: savedJobResponse.data.deviceInfo,
          serviceInfo: savedJobResponse.data.serviceInfo,
          status: savedJobResponse.data.status || "open",
          createdAt: savedJobResponse.data.createdAt,
          title: jobData.title,
          description: jobData.description,
          priority: jobData.priority,
          dueDate: jobData.dueDate,
          comments: jobData.comments,
        };

        if (editingJob) {
          setJobs((prev) => prev.map((j) => (j.id === savedJob.id ? savedJob : j)));
        } else {
          setJobs((prev) => [savedJob, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving job:", error);
        alert(error instanceof Error ? error.message : "Failed to save job.");
      }
    },
    [
      editingJob,
      jobTitle,
      jobDescription,
      jobStatus,
      jobPriority,
      jobDueDate,
      customer,
      source,
      referredBy,
      serviceType,
      jobType,
      assignee,
      deviceType,
      deviceBrand,
      deviceModel,
      serialNumber,
      accessories,
      storageLocation,
      devicePassword,
      service,
      tags,
      hardwareConfigurations,
      remarks,
      jobComments,
      token,
      subdomain,
    ]
  );

  const handleDeleteJob = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this job?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
          });
          if (!response.ok) throw new Error("Failed to delete");
          setJobs((prev) => prev.filter((j) => j.id !== id));
          if (editingJob?.id === id) handleCloseForm();
        } catch (error) {
          console.error("Error deleting job:", error);
          alert("Failed to delete job.");
        }
      }
    },
    [editingJob, token, subdomain]
  );

  const [searchTerm, setSearchTerm] = useState<string>("");
  const filteredAndSearchedJobs = useMemo(() => {
    let result = jobs || [];

    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();
    if (lowerCaseSearchTerm) {
      result = result.filter((job) => {
        const title = job.title || "";
        const assigneeName =
          typeof job.assignee === "string"
            ? employees.find((e) => e._id === job.assignee)?.name || ""
            : job.assignee.name || "";
        // Fix: Use _id for customer lookup
        const customerName =
          typeof job.customer === "string"
            ? customers.find((c) => c._id === job.customer)?.customerName || ""
            : job.customer.customerName || "";
        return (
          title.toLowerCase().includes(lowerCaseSearchTerm) ||
          assigneeName.toLowerCase().includes(lowerCaseSearchTerm) ||
          customerName.toLowerCase().includes(lowerCaseSearchTerm)
        );
      });
    }

    return result.sort((a, b) => {
      const statusOrder = { "in-progress": 4, open: 3, completed: 2 };
      if (statusOrder[a.status] !== statusOrder[b.status]) return statusOrder[b.status] - statusOrder[a.status];
      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      return dateA - dateB;
    });
  }, [jobs, searchTerm, employees, customers]);

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";
  const primaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 bg-gray-900 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-200 text-gray-800 hover:bg-gray-300";

  return (
    <>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
        <header className="flex justify-between items-center mb-8 pb-4 border-b">
          <h1 className="text-2xl font-bold text-gray-800">Jobs / Tickets</h1>
        </header>
        <div className="max-w-full mx-auto">
          <div className="mb-8 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="search" className={labelStyle}>
                Search Jobs
              </label>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, employee, customer..."
                className={inputStyle}
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setSearchTerm("")} className={secondaryButton}>
                Clear Search
              </button>
              <button onClick={() => { setEditingJob(null); setShowForm(true); }} className={primaryButton}>
                Add New Job
              </button>
            </div>
          </div>

          {showForm && (
            <div
              className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10"
              role="dialog"
              aria-labelledby="modal-title"
              aria-describedby="modal-description"
            >
              <div className="relative p-4 w-full max-w-2xl max-h-full">
                <div className="relative bg-white rounded-lg shadow-sm">
                  <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t">
                    <h3 id="modal-title" className="text-xl font-semibold text-gray-900">
                      {editingJob ? "Edit Job" : "Add Job"}
                    </h3>
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                    >
                      <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                      </svg>
                      <span className="sr-only">Close modal</span>
                    </button>
                  </div>
                  <p id="modal-description" className="sr-only">
                    {editingJob ? "Update the job details below." : "Fill in the details to add a new job."}
                  </p>
                  <form onSubmit={handleSubmitJob} className="p-4 md:p-5">
                    <div className="grid gap-6 mb-4 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <label htmlFor="jobTitle" className={labelStyle}>
                          Job Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="jobTitle"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          placeholder="e.g., HVAC Maintenance"
                          className={inputStyle}
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="jobDescription" className={labelStyle}>
                          Description
                        </label>
                        <textarea
                          id="jobDescription"
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                          placeholder="Provide a detailed description..."
                          className={`${inputStyle} min-h-[80px]`}
                        />
                      </div>
                      <div>
                        <label htmlFor="jobStatus" className={labelStyle}>
                          Status
                        </label>
                        <select
                          id="jobStatus"
                          value={jobStatus}
                          onChange={(e) => setJobStatus(e.target.value as Job["status"])}
                          className={inputStyle}
                        >
                          <option value="open">Open</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="jobPriority" className={labelStyle}>
                          Priority
                        </label>
                        <select
                          id="jobPriority"
                          value={jobPriority}
                          onChange={(e) => setJobPriority(e.target.value as Job["priority"])}
                          className={inputStyle}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="jobDueDate" className={labelStyle}>
                          Due Date
                        </label>
                        <input
                          type="date"
                          id="jobDueDate"
                          value={jobDueDate}
                          onChange={(e) => setJobDueDate(e.target.value)}
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label htmlFor="customer" className={labelStyle}>
                          Customer <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="customer"
                          value={customer}
                          onChange={(e) => setCustomer(e.target.value)}
                          className={inputStyle}
                          required
                        >
                          <option value="">Select Customer</option>
                          {customers.map((cust) => (
                            <option key={cust._id} value={cust._id}>
                              {cust.customerName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="source" className={labelStyle}>
                          Source <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="source"
                          value={source}
                          onChange={(e) => setSource(e.target.value)}
                          placeholder="e.g., Website"
                          className={inputStyle}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="referredBy" className={labelStyle}>
                          Referred By
                        </label>
                        <input
                          type="text"
                          id="referredBy"
                          value={referredBy}
                          onChange={(e) => setReferredBy(e.target.value)}
                          placeholder="e.g., John Doe"
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label htmlFor="serviceType" className={labelStyle}>
                          Service Type <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="serviceType"
                          value={serviceType}
                          onChange={(e) => setServiceType(e.target.value as Job["serviceType"])}
                          className={inputStyle}
                          required
                        >
                          <option value="Carried by User">Carried by User</option>
                          <option value="Courier">Courier</option>
                          <option value="On Site">On Site</option>
                          <option value="Pickup">Pickup</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="jobType" className={labelStyle}>
                          Job Type <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="jobType"
                          value={jobType}
                          onChange={(e) => setJobType(e.target.value as Job["jobType"])}
                          className={inputStyle}
                          required
                        >
                          <option value="AMC">AMC</option>
                          <option value="Free">Free</option>
                          <option value="No Warranty">No Warranty</option>
                          <option value="Return">Return</option>
                          <option value="Warranty">Warranty</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="assignee" className={labelStyle}>
                          Assignee <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="assignee"
                          value={assignee}
                          onChange={(e) => setAssignee(e.target.value)}
                          className={inputStyle}
                          required
                        >
                          <option value="">Unassigned</option>
                          {employees.map((emp) => (
                            <option key={emp._id} value={emp._id}>
                              {emp.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="deviceType" className={labelStyle}>
                          Device Type <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="deviceType"
                          value={deviceType}
                          onChange={(e) => setDeviceType(e.target.value as DeviceInfo["deviceType"])}
                          className={inputStyle}
                          required
                        >
                          <option value="Laptop">Laptop</option>
                          <option value="Desktop">Desktop</option>
                          <option value="All in One">All in One</option>
                          <option value="Monitor">Monitor</option>
                          <option value="Projector">Projector</option>
                          <option value="CCTV">CCTV</option>
                          <option value="Motherboard">Motherboard</option>
                          <option value="Printer">Printer</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="deviceBrand" className={labelStyle}>
                          Device Brand <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="deviceBrand"
                          value={deviceBrand}
                          onChange={(e) => setDeviceBrand(e.target.value)}
                          placeholder="e.g., Dell"
                          className={inputStyle}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="deviceModel" className={labelStyle}>
                          Device Model <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="deviceModel"
                          value={deviceModel}
                          onChange={(e) => setDeviceModel(e.target.value)}
                          placeholder="e.g., Inspiron 15"
                          className={inputStyle}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="serialNumber" className={labelStyle}>
                          Serial Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="serialNumber"
                          value={serialNumber}
                          onChange={(e) => setSerialNumber(e.target.value)}
                          placeholder="e.g., SN123456789"
                          className={inputStyle}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="accessories" className={labelStyle}>
                          Accessories
                        </label>
                        <input
                          type="text"
                          id="accessories"
                          value={accessories}
                          onChange={(e) => setAccessories(e.target.value)}
                          placeholder="e.g., Charger"
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label htmlFor="storageLocation" className={labelStyle}>
                          Storage Location
                        </label>
                        <input
                          type="text"
                          id="storageLocation"
                          value={storageLocation}
                          onChange={(e) => setStorageLocation(e.target.value)}
                          placeholder="e.g., Warehouse A"
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label htmlFor="devicePassword" className={labelStyle}>
                          Device Password
                        </label>
                        <input
                          type="text"
                          id="devicePassword"
                          value={devicePassword}
                          onChange={(e) => setDevicePassword(e.target.value)}
                          placeholder="e.g., pass123"
                          className={inputStyle}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="service" className={labelStyle}>
                          Service
                        </label>
                        <input
                          type="text"
                          id="service"
                          value={service}
                          onChange={(e) => setService(e.target.value)}
                          placeholder="e.g., Repair"
                          className={inputStyle}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="tags" className={labelStyle}>
                          Tags
                        </label>
                        <input
                          type="text"
                          id="tags"
                          value={tags}
                          onChange={(e) => setTags(e.target.value)}
                          placeholder="e.g., urgent, hardware"
                          className={inputStyle}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="hardwareConfigurations" className={labelStyle}>
                          Hardware Configurations
                        </label>
                        <input
                          type="text"
                          id="hardwareConfigurations"
                          value={hardwareConfigurations}
                          onChange={(e) => setHardwareConfigurations(e.target.value)}
                          placeholder="e.g., 8GB RAM, 512GB SSD"
                          className={inputStyle}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="remarks" className={labelStyle}>
                          Remarks
                        </label>
                        <input
                          type="text"
                          id="remarks"
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          placeholder="e.g., Customer reported slow performance"
                          className={inputStyle}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="jobComments" className={labelStyle}>
                          Comments
                        </label>
                        <textarea
                          id="jobComments"
                          value={jobComments}
                          onChange={(e) => setJobComments(e.target.value)}
                          placeholder="Add comments (one per line)..."
                          className={`${inputStyle} min-h-[80px]`}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                      <button type="button" onClick={handleCloseForm} className={secondaryButton}>
                        Cancel
                      </button>
                      <button type="submit" className={primaryButton}>
                        {editingJob ? "Edit Job" : "Add Job"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          <h2 className="text-xl font-bold text-gray-800 mb-4">Job List</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSearchedJobs.length === 0 ? (
              <div className="col-span-full text-center text-gray-600">
                <p className="text-xl font-bold mb-2">No Jobs Found!</p>
                <p className="text-sm">Adjust your search or add a new job.</p>
              </div>
            ) : (
              filteredAndSearchedJobs.map((job) => (
                <div
                  key={job.id}
                  className={`bg-white p-5 shadow-sm flex flex-col rounded-lg border border-gray-200 transition-all hover:shadow-md ${
                    editingJob?.id === job.id ? "ring-2 ring-gray-900" : ""
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-md font-bold text-gray-900 pr-2">{job.title || `Job ${job.id.slice(-6)}`}</h3>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        job.priority === "high" ? "bg-red-100 text-red-600" : job.priority === "medium" ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {job.priority || "medium"}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4 text-sm flex-grow">{job.description || "No description provided."}</p>
                  <div className="text-xs text-gray-600 mb-4">
                    <p>
                      <strong>Assigned To:</strong>{" "}
                      {typeof job.assignee === "string"
                        ? employees.find((e) => e._id === job.assignee)?.name || "Unassigned"
                        : job.assignee.name || "Unassigned"}
                    </p>
                    <p>
                      <strong>Customer:</strong>{" "}
                      {typeof job.customer === "string"
                        ? customers.find((c) => c._id === job.customer)?.customerName || "N/A"
                        : job.customer.customerName || "N/A"}
                    </p>
                    <p>
                      <strong>Due:</strong>{" "}
                      {job.dueDate ? new Date(job.dueDate).toLocaleString("en-US", { timeZone: "UTC" }) : "N/A"}
                    </p>
                  </div>
                  <div className="text-xs text-gray-600 mb-4">
                    <strong>Comments:</strong>
                    <ul className="list-disc list-inside mt-2">
                      {job.comments?.length ? (
                        job.comments.map((comment, index) => <li key={`job-${job.id}-comment-${index}`}>{comment}</li>)
                      ) : (
                        <li key={`job-${job.id}-no-comment`}>No comments</li>
                      )}
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-between items-center mt-4 pt-2 border-t">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-sm ${
                        job.status === "completed"
                          ? "bg-green-100 text-green-600"
                          : job.status === "in-progress"
                          ? "bg-blue-100 text-blue-600"
                          : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      {job.status}
                    </span>
                    <div className="flex gap-2">
                      <button onClick={() => setEditingJob(job)} className="h-8 px-3 py-1 text-sm bg-gray-100 hover:bg-blue-50 rounded-full">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id)}
                        className="h-8 px-3 py-1 text-sm bg-red-100 text-red-600 hover:bg-red-50 rounded-full"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}