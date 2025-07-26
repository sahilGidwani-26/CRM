import { useState, useCallback, useMemo, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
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
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Define the Employee interface
interface Employee {
  id: string;
  name: string;
  email: string;
  phone?: string | { primary: string; secondary?: string };
  department?: string;
  role?: "admin" | "sales" | "technician";
  joiningDate?: string;
  status?: "Active" | "On Leave" | "Terminated";
  createdAt?: string;
}

interface Job {
  id: string;
  title: string;
  status: "open" | "in-progress" | "completed";
  dueDate: string;
  assignedTo?: string;
}

const API_BASE_URL = "http://localhost:5000/api/employee";

export default function EmployeesPage() {
  const { token, subdomain } = useContext(AuthContext);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [employeeJobs, setEmployeeJobs] = useState<{ [key: string]: Job[] }>({});

  // Form States
  const [employeeName, setEmployeeName] = useState("");
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [employeePhone, setEmployeePhone] = useState("");
  const [employeeDepartment, setEmployeeDepartment] = useState("");
  const [employeeRole, setEmployeeRole] = useState("");
  const [employeeJoiningDate, setEmployeeJoiningDate] = useState("");
  const [employeeStatus, setEmployeeStatus] = useState<Employee["status"]>("Active");

  const mockDepartments = ["Sales", "Marketing", "IT", "HR", "Operations", "Finance"];
  const mockRoles = ["admin", "sales", "technician"];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const employeesResponse = await fetch(`${API_BASE_URL}/getemployee`, {
          headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
        });
        if (!employeesResponse.ok) throw new Error("Failed to fetch employees");
        const employeesData = await employeesResponse.json();
        const normalizedEmployees = (employeesData.data || []).map((emp: any) => ({
          ...emp,
          id: emp._id,
          phone: typeof emp.phone === "object" && emp.phone?.primary ? emp.phone.primary : emp.phone || undefined,
        }));
        setEmployees(normalizedEmployees);

        const jobsResponse = await fetch("http://localhost:5000/api/tasks", {
          headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
        });
        if (!jobsResponse.ok) throw new Error("Failed to fetch jobs");
        const jobsData = await jobsResponse.json();
        const jobsByEmployee = Array.isArray(jobsData.data)
          ? jobsData.data.reduce((acc: { [key: string]: Job[] }, job: Job) => {
            if (job.assignedTo) {
              acc[job.assignedTo] = acc[job.assignedTo] || [];
              acc[job.assignedTo].push({ id: job.id, title: job.title, status: job.status, dueDate: job.dueDate });
            }
            return acc;
          }, {})
          : {};
        setEmployeeJobs(jobsByEmployee);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token, subdomain]);

  useEffect(() => {
    if (editingEmployee) {
      setEmployeeName(editingEmployee.name);
      setEmployeeEmail(editingEmployee.email);
      setEmployeePhone(
        typeof editingEmployee.phone === "string"
          ? editingEmployee.phone
          : editingEmployee.phone?.primary || ""
      );
      setEmployeeDepartment(editingEmployee.department || "");
      setEmployeeRole(editingEmployee.role || "sales");
      setEmployeeJoiningDate(editingEmployee.joiningDate?.split("T")[0] || "");
      setEmployeeStatus(editingEmployee.status || "Active");
      setShowForm(true);
    } else {
      setEmployeeName("");
      setEmployeeEmail("");
      setEmployeePhone("");
      setEmployeeDepartment("");
      setEmployeeRole("sales");
      setEmployeeJoiningDate("");
      setEmployeeStatus("Active");
    }
  }, [editingEmployee]);

  const handleCloseForm = () => {
    setEditingEmployee(null);
    setShowForm(false);
  };

  const handleSubmitEmployee = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!employeeName.trim() || !employeeEmail.trim() || !employeeDepartment.trim() || !employeeRole.trim() || !employeeJoiningDate.trim()) {
        alert("Name, Email, Department, Role, and Joining Date are required.");
        return;
      }

      const employeeData = {
        name: employeeName,
        email: employeeEmail,
        phone: employeePhone,
        department: employeeDepartment,
        role: employeeRole,
        joiningDate: employeeJoiningDate,
        status: employeeStatus,
      };

      try {
        const url = editingEmployee ? `${API_BASE_URL}/${editingEmployee.id}` : API_BASE_URL;
        const method = editingEmployee ? "PUT" : "POST";
        const body = editingEmployee ? employeeData : { ...employeeData, password: "default123" };

        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "x-tenant-subdomain": subdomain,
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) throw new Error("Failed to save employee");
        const savedEmployee: Employee = await response.json();

        if (editingEmployee) {
          setEmployees((prev) => prev.map((emp) => (emp.id === savedEmployee.id ? savedEmployee : emp)));
        } else {
          setEmployees((prev) => [savedEmployee, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving employee:", error);
        alert("Failed to save employee.");
      }
    },
    [
      editingEmployee,
      employeeName,
      employeeEmail,
      employeePhone,
      employeeDepartment,
      employeeRole,
      employeeJoiningDate,
      employeeStatus,
      token,
      subdomain,
    ]
  );

  const handleDeleteEmployee = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this employee record?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}`, "x-tenant-subdomain": subdomain },
          });
          if (!response.ok) throw new Error("Failed to delete");
          setEmployees((prev) => prev.filter((emp) => emp.id !== id));
          setEmployeeJobs((prev) => {
            const newJobs = { ...prev };
            delete newJobs[id];
            return newJobs;
          });
          if (editingEmployee?.id === id) handleCloseForm();
        } catch (error) {
          console.error("Error deleting employee:", error);
          alert("Failed to delete employee.");
        }
      }
    },
    [editingEmployee, token, subdomain]
  );

  const [searchTerm, setSearchTerm] = useState<string>("");

  const filteredAndSearchedEmployees = useMemo(() => {
    let result = employees;

    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (emp) =>
          emp.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          emp.email.toLowerCase().includes(lowerCaseSearchTerm) ||
          (emp.department && emp.department.toLowerCase().includes(lowerCaseSearchTerm)) ||
          (emp.role && emp.role.toLowerCase().includes(lowerCaseSearchTerm)) ||
          (emp.phone &&
            (typeof emp.phone === "string"
              ? emp.phone.toLowerCase()
              : emp.phone.primary.toLowerCase()
            ).includes(lowerCaseSearchTerm))
      );
    }

    return result.sort((a, b) => a.name.localeCompare(b.name));
  }, [employees, searchTerm]);

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
      </header>
      <div className="max-w-full mx-auto">
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Search Employees</label>
            <Input
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email..."
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setSearchTerm("")} variant="outline">Clear Search</Button>
            <Button onClick={() => { setEditingEmployee(null); setShowForm(true); }} variant="default">Add New Employee</Button>
          </div>
        </div>

        {showForm && (
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingEmployee ? "Edit Employee" : "Add Employee"}</DialogTitle>
                <DialogDescription>
                  {editingEmployee
                    ? "Update the employee's details below."
                    : "Fill in the details to add a new employee."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitEmployee} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="employeeName" className="block text-sm font-medium text-gray-700">Full Name <span className="text-red-500">*</span></label>
                    <Input type="text" id="employeeName" value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} placeholder="e.g., Jane Doe" required />
                  </div>
                  <div>
                    <label htmlFor="employeeEmail" className="block text-sm font-medium text-gray-700">Email <span className="text-red-500">*</span></label>
                    <Input type="email" id="employeeEmail" value={employeeEmail} onChange={(e) => setEmployeeEmail(e.target.value)} placeholder="e.g., jane.doe@example.com" required />
                  </div>
                  <div>
                    <label htmlFor="employeePhone" className="block text-sm font-medium text-gray-700">Phone</label>
                    <Input type="tel" id="employeePhone" value={employeePhone} onChange={(e) => setEmployeePhone(e.target.value)} placeholder="e.g., 555-123-4567" />
                  </div>
                  <div>
                    <label htmlFor="employeeDepartment" className="block text-sm font-medium text-gray-700">Department <span className="text-red-500">*</span></label>
                    <Select value={employeeDepartment} onValueChange={setEmployeeDepartment} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockDepartments.map((dep) => (
                          <SelectItem key={dep} value={dep}>
                            {dep}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label htmlFor="employeeRole" className="block text-sm font-medium text-gray-700">Role <span className="text-red-500">*</span></label>
                    <Select value={employeeRole} onValueChange={setEmployeeRole} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Role" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockRoles.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label htmlFor="employeeJoiningDate" className="block text-sm font-medium text-gray-700">Joining Date <span className="text-red-500">*</span></label>
                    <Input type="date" id="employeeJoiningDate" value={employeeJoiningDate} onChange={(e) => setEmployeeJoiningDate(e.target.value)} required />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="employeeStatus" className="block text-sm font-medium text-gray-700">Status</label>
                    <Select value={employeeStatus} onValueChange={(value: "Active" | "On Leave" | "Terminated") => setEmployeeStatus(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="Active" value="Active">Active</SelectItem>
                        <SelectItem key="On Leave" value="On Leave">On Leave</SelectItem>
                        <SelectItem key="Terminated" value="Terminated">Terminated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCloseForm}>Cancel</Button>
                  <Button type="submit">{editingEmployee ? "Update Employee" : "Add Employee"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        <h2 className="text-xl font-bold text-gray-800 mb-4">Employee List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedEmployees.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No employee records found!</p>
              <p>Adjust your search or add a new employee.</p>
            </div>
          ) : (
            filteredAndSearchedEmployees.map((employee) => (
              <div key={employee.id} className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${editingEmployee?.id === employee.id ? "ring-2 ring-gray-900" : ""}`}>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">{employee.name}</h3>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${employee.status === "Active" ? "bg-green-100 text-green-800" : employee.status === "On Leave" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}>
                    {employee.status || "N/A"}
                  </span>
                </div>
                <div className="text-gray-600 mb-2 text-sm flex-grow">
                  <p><strong>{employee.role || "N/A"}</strong>, {employee.department || "N/A"}</p>
                  <p className="text-gray-500">{employee.email}</p>
                  <p className="text-gray-500">
                    {typeof employee.phone === "string"
                      ? employee.phone
                      : employee.phone?.primary || "N/A"}
                  </p>
                </div>
                <div className="text-xs text-gray-500 mb-4 pt-3 border-t">
                  Joined: {employee.joiningDate ? new Date(employee.joiningDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "N/A"}
                </div>
                <div className="text-xs text-gray-500 mb-4">
                  <strong>Assigned Jobs:</strong>
                  <ul className="list-disc list-inside mt-1">
                    {Array.isArray(employeeJobs[employee.id]) && employeeJobs[employee.id].length > 0 ? (
                      employeeJobs[employee.id].map((job) => (
                        <li key={job.id}>{job.title} ({job.status}, Due: {new Date(job.dueDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })})</li>
                      ))
                    ) : (
                      <li key={`${employee.id}-no-jobs`}>No jobs assigned</li>
                    )}
                  </ul>
                </div>
                <div className="flex justify-end items-center mt-auto pt-3 border-t">
                  <div className="flex gap-2">
                    <Button onClick={() => setEditingEmployee(employee)} variant="outline" size="sm">Edit</Button>
                    <Button onClick={() => handleDeleteEmployee(employee.id)} variant="destructive" size="sm">Delete</Button>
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