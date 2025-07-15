// src/pages/JobsPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Job interface
interface Job {
  id: string;
  title: string;
  description: string;
  status: "Scheduled" | "In Progress" | "Completed" | "Cancelled";
  priority: "Low" | "Medium" | "High";
  dueDate: string; // YYYY-MM-DD format
  assignedTo: string; // Could later be linked to employee ID
  customerId: string; // Could later be linked to customer ID
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/jobs";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterStatus, setFilterStatus] = useState<Job["status"] | "All">(
    "All"
  );
  const [filterPriority, setFilterPriority] = useState<Job["priority"] | "All">(
    "All"
  );
  const [filterAssignedTo, setFilterAssignedTo] = useState<string | "All">(
    "All"
  );
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobStatus, setJobStatus] = useState<Job["status"]>("Scheduled");
  const [jobPriority, setJobPriority] = useState<Job["priority"]>("Medium");
  const [jobDueDate, setJobDueDate] = useState("");
  const [jobAssignedTo, setJobAssignedTo] = useState("");
  const [jobCustomerId, setJobCustomerId] = useState("");

  const mockEmployees = [
    "Clark Kent",
    "Lois Lane",
    "Bruce Wayne",
    "Selina Kyle",
  ];

  // Fetch jobs on mount
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch jobs");
        const data: Job[] = await response.json();
        setJobs(data);
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    };
    fetchJobs();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingJob) {
      setJobTitle(editingJob.title);
      setJobDescription(editingJob.description);
      setJobStatus(editingJob.status);
      setJobPriority(editingJob.priority);
      setJobDueDate(editingJob.dueDate);
      setJobAssignedTo(editingJob.assignedTo);
      setJobCustomerId(editingJob.customerId);
      setShowForm(true);
    } else {
      setJobTitle("");
      setJobDescription("");
      setJobStatus("Scheduled");
      setJobPriority("Medium");
      setJobDueDate("");
      setJobAssignedTo("");
      setJobCustomerId("");
    }
  }, [editingJob]);

  const handleCloseForm = () => {
    setEditingJob(null);
    setShowForm(false);
  };

  const handleSubmitJob = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!jobTitle.trim()) {
        alert("Job Title is required.");
        return;
      }

      const jobData = {
        title: jobTitle,
        description: jobDescription,
        status: jobStatus,
        priority: jobPriority,
        dueDate: jobDueDate,
        assignedTo: jobAssignedTo,
        customerId: jobCustomerId,
      };

      try {
        const url = editingJob
          ? `${API_BASE_URL}/${editingJob.id}`
          : API_BASE_URL;
        const method = editingJob ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(jobData),
        });

        if (!response.ok) throw new Error("Failed to save job");
        const savedJob: Job = await response.json();

        if (editingJob) {
          setJobs((prev) =>
            prev.map((j) => (j.id === savedJob.id ? savedJob : j))
          );
        } else {
          setJobs((prev) => [savedJob, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving job:", error);
        alert("Failed to save job.");
      }
    },
    [
      editingJob,
      jobTitle,
      jobDescription,
      jobStatus,
      jobPriority,
      jobDueDate,
      jobAssignedTo,
      jobCustomerId,
    ]
  );

  const handleDeleteJob = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this job?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setJobs((prev) => prev.filter((j) => j.id !== id));
          if (editingJob?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting job:", error);
          alert("Failed to delete job.");
        }
      }
    },
    [editingJob]
  );

  const filteredAndSearchedJobs = useMemo(() => {
    let result = jobs;

    if (filterStatus !== "All") {
      result = result.filter((job) => job.status === filterStatus);
    }
    if (filterPriority !== "All") {
      result = result.filter((job) => job.priority === filterPriority);
    }
    if (filterAssignedTo !== "All") {
      result = result.filter((job) => job.assignedTo === filterAssignedTo);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (job) =>
          job.title.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.description.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.assignedTo.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.customerId.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      const statusOrder = {
        "In Progress": 4,
        Scheduled: 3,
        Completed: 2,
        Cancelled: 1,
      };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }
      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      if (dateA !== dateB) return dateA - dateB;
      const priorityOrder = { High: 3, Medium: 2, Low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [jobs, filterStatus, filterPriority, filterAssignedTo, searchTerm]);

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";
  const primaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 bg-gray-900 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-200 text-gray-800 hover:bg-gray-300";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Jobs</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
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
              placeholder="Search by title, customer..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className={labelStyle}>
              Status
            </label>
            <select
              id="filterStatus"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as Job["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterPriority" className={labelStyle}>
              Priority
            </label>
            <select
              id="filterPriority"
              value={filterPriority}
              onChange={(e) =>
                setFilterPriority(e.target.value as Job["priority"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterAssignedTo" className={labelStyle}>
              Assigned To
            </label>
            <select
              id="filterAssignedTo"
              value={filterAssignedTo}
              onChange={(e) =>
                setFilterAssignedTo(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Employees</option>
              {mockEmployees.map((employee) => (
                <option key={employee} value={employee}>
                  {employee}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("All");
                setFilterPriority("All");
                setFilterAssignedTo("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingJob(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Job
            </button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10">
            <div className="relative p-4 w-full max-w-2xl max-h-full">
              {/* Modal content */}
              <div className="relative bg-white rounded-lg shadow-sm">
                {/* Modal header */}
                <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {editingJob ? "Edit Job" : "Add Job"}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                  >
                    <svg
                      className="w-3 h-3"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 14 14"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                      />
                    </svg>
                    <span className="sr-only">Close modal</span>
                  </button>
                </div>
                {/* Modal body */}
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
                        onChange={(e) =>
                          setJobStatus(e.target.value as Job["status"])
                        }
                        className={inputStyle}
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="jobPriority" className={labelStyle}>
                        Priority
                      </label>
                      <select
                        id="jobPriority"
                        value={jobPriority}
                        onChange={(e) =>
                          setJobPriority(e.target.value as Job["priority"])
                        }
                        className={inputStyle}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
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
                      <label htmlFor="jobAssignedTo" className={labelStyle}>
                        Assigned To
                      </label>
                      <select
                        id="jobAssignedTo"
                        value={jobAssignedTo}
                        onChange={(e) => setJobAssignedTo(e.target.value)}
                        className={inputStyle}
                      >
                        <option value="">Select Employee</option>
                        {mockEmployees.map((employee) => (
                          <option key={employee} value={employee}>
                            {employee}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="jobCustomerId" className={labelStyle}>
                        Customer ID / Name
                      </label>
                      <input
                        type="text"
                        id="jobCustomerId"
                        value={jobCustomerId}
                        onChange={(e) => setJobCustomerId(e.target.value)}
                        placeholder="e.g., Customer ABC"
                        className={inputStyle}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button type="submit" className={primaryButton}>
                      {editingJob ? "Update Job" : "Add Job"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Job List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedJobs.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No jobs found!</p>
              <p>Adjust your filters or add a new job.</p>
            </div>
          ) : (
            filteredAndSearchedJobs.map((job) => (
              <div
                key={job.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingJob?.id === job.id ? "ring-2 ring-gray-900" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {job.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      job.priority === "High"
                        ? "bg-red-100 text-red-800"
                        : job.priority === "Medium"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {job.priority}
                  </span>
                </div>
                <p className="text-gray-600 mb-4 text-sm flex-grow">
                  {job.description || "No description provided."}
                </p>
                <div className="text-xs text-gray-500 mb-2">
                  <p>
                    <strong>Assigned To:</strong> {job.assignedTo || "N/A"}
                  </p>
                  <p>
                    <strong>Customer:</strong> {job.customerId || "N/A"}
                  </p>
                  <p>
                    <strong>Due:</strong>{" "}
                    {job.dueDate
                      ? new Date(job.dueDate).toLocaleDateString("en-US", {
                          timeZone: "UTC",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-md ${
                      job.status === "Completed"
                        ? "bg-green-100 text-green-800"
                        : job.status === "In Progress"
                        ? "bg-blue-100 text-blue-800"
                        : job.status === "Scheduled"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {job.status}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingJob(job)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="h-8 px-3 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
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
  );
}
