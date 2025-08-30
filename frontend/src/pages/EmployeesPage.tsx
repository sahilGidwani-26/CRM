import { useState, useCallback, useEffect, useContext } from "react";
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
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { FilePenLine, Trash2 } from "lucide-react";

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

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/employees`;

export default function EmployeesPage() {
  const { token, tenant } = useContext(AuthContext);
  const tenantId = tenant?.id;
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
  const [searchQuery, setSearchQuery] = useState("");

  const mockDepartments = ["Sales", "Marketing", "IT", "HR", "Operations", "Finance"];
  const mockRoles = ["admin", "sales", "technician"];

  useEffect(() => {
    const fetchData = async () => {
      if (!token || !tenantId) return;
      try {
        const employeesResponse = await fetch(`${API_BASE_URL}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "x-tenant-id": tenantId,
          },
        });
        if (!employeesResponse.ok) {
          throw new Error(`HTTP error! status: ${employeesResponse.status}`);
        }
        const employeesData = await employeesResponse.json();
        setEmployees(employeesData.data || []);

        const jobsResponse = await fetch(`http://localhost:5000/api/jobs`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "x-tenant-id": tenantId,
          },
        });
        if (!jobsResponse.ok) {
          throw new Error(`HTTP error! status: ${jobsResponse.status}`);
        }
        const jobsData = await jobsResponse.json();
        const jobsByEmployee = (jobsData.data || []).reduce((acc: { [key: string]: Job[] }, job: Job) => {
          if (job.assignedTo) {
            acc[job.assignedTo] = acc[job.assignedTo] || [];
            acc[job.assignedTo].push(job);
          }
          return acc;
        }, {});
        setEmployeeJobs(jobsByEmployee);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token, tenantId]);

  const handleAddEmployee = useCallback(async () => {
    if (!token || !tenantId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "x-tenant-id": tenantId,
        },
        body: JSON.stringify({
          name: employeeName,
          email: employeeEmail,
          phone: employeePhone,
          department: employeeDepartment,
          role: employeeRole,
          joiningDate: employeeJoiningDate,
          status: employeeStatus,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const newEmployee = await response.json();
      setEmployees((prev) => [...prev, newEmployee.data]);
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error("Error adding employee:", error);
    }
  }, [
    employeeName,
    employeeEmail,
    employeePhone,
    employeeDepartment,
    employeeRole,
    employeeJoiningDate,
    employeeStatus,
    token,
    tenantId,
  ]);

  const handleUpdateEmployee = useCallback(async () => {
    if (!editingEmployee || !token || !tenantId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/update/${editingEmployee.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "x-tenant-id": tenantId,
        },
        body: JSON.stringify({
          name: employeeName,
          email: employeeEmail,
          phone: employeePhone,
          department: employeeDepartment,
          role: employeeRole,
          joiningDate: employeeJoiningDate,
          status: employeeStatus,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const updatedEmployee = await response.json();
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === editingEmployee.id ? updatedEmployee.data : emp))
      );
      setShowForm(false);
      setEditingEmployee(null);
      resetForm();
    } catch (error) {
      console.error("Error updating employee:", error);
    }
  }, [
    editingEmployee,
    employeeName,
    employeeEmail,
    employeePhone,
    employeeDepartment,
    employeeRole,
    employeeJoiningDate,
    employeeStatus,
    token,
    tenantId,
  ]);

  const handleDeleteEmployee = useCallback(async (id: string) => {
    if (!token || !tenantId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/delete/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-tenant-id": tenantId,
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    } catch (error) {
      console.error("Error deleting employee:", error);
    }
  }, [token, tenantId]);

  const resetForm = () => {
    setEmployeeName("");
    setEmployeeEmail("");
    setEmployeePhone("");
    setEmployeeDepartment("");
    setEmployeeRole("");
    setEmployeeJoiningDate("");
    setEmployeeStatus("Active");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployee) {
      handleUpdateEmployee();
    } else {
      handleAddEmployee();
    }
  };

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
      setEmployeeRole(editingEmployee.role || "");
      setEmployeeJoiningDate(editingEmployee.joiningDate || "");
      setEmployeeStatus(editingEmployee.status || "Active");
      setShowForm(true);
    }
  }, [editingEmployee]);

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Employees</h1>
      </div>
      <div className="flex gap-4 mb-[30px]">
        <div className="flex-1">
          <Input placeholder="Search employee by name" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}></Input>
        </div>
        <div>
          <Button variant="outline" onClick={() => {setSearchQuery("")}}>
          Clear Search
        </Button>
        </div>
        <div>
          <Button onClick={() => { setShowForm(true); setEditingEmployee(null); resetForm(); }}>
          Add Employee
        </Button>
        </div>
      </div>
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingEmployee ? "Edit Employee" : "Add Employee"}</DialogTitle>
            <DialogDescription>
              {editingEmployee
                ? "Update the employee details below."
                : "Enter the details for the new employee below."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="employeeName" className="block text-sm font-medium">
                Name
              </label>
              <Input
                id="employeeName"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder="Enter name"
                required
              />
            </div>
            <div>
              <label htmlFor="employeeEmail" className="block text-sm font-medium">
                Email
              </label>
              <Input
                id="employeeEmail"
                type="email"
                value={employeeEmail}
                onChange={(e) => setEmployeeEmail(e.target.value)}
                placeholder="Enter email"
                required
              />
            </div>
            <div>
              <label htmlFor="employeePhone" className="block text-sm font-medium">
                Phone
              </label>
              <Input
                id="employeePhone"
                value={employeePhone}
                onChange={(e) => setEmployeePhone(e.target.value)}
                placeholder="Enter phone number"
              />
            </div>
            <div>
              <label htmlFor="employeeDepartment" className="block text-sm font-medium">
                Department
              </label>
              <Select
                value={employeeDepartment}
                onValueChange={setEmployeeDepartment}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {mockDepartments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="employeeRole" className="block text-sm font-medium">
                Role
              </label>
              <Select
                value={employeeRole}
                onValueChange={setEmployeeRole}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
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
              <label htmlFor="employeeJoiningDate" className="block text-sm font-medium">
                Joining Date
              </label>
              <Input
                id="employeeJoiningDate"
                type="date"
                value={employeeJoiningDate}
                onChange={(e) => setEmployeeJoiningDate(e.target.value)}
                placeholder="Select joining date"
              />
            </div>
            <div>
              <label htmlFor="employeeStatus" className="block text-sm font-medium">
                Status
              </label>
              <Select
                value={employeeStatus}
                onValueChange={(value) => setEmployeeStatus(value as Employee["status"])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                  <SelectItem value="Terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>

            </div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingEmployee ? "Update" : "Add"} Employee</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {employees.length === 0 ? (
          <p className="text-center col-span-full">No employees found</p>
        ) : (
          employees.map((employee) => (
            <div
              key={employee.id}
              className="border rounded-lg p-4 bg-white shadow-sm flex flex-col"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">{employee.name}</h3>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ${employee.status === "Active"
                    ? "bg-green-100 text-green-800"
                    : employee.status === "On Leave"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                    }`}
                >
                  {employee.status || "N/A"}
                </span>
              </div>
              <div className="text-gray-600 mb-2 text-sm flex-grow">
                <p>
                  <strong>{employee.role || "N/A"}</strong>, {employee.department || "N/A"}
                </p>
                <p className="text-gray-500">{employee.email}</p>
                <p className="text-gray-500">
                  {typeof employee.phone === "string"
                    ? employee.phone
                    : employee.phone?.primary || "N/A"}
                </p>
              </div>
              <div className="text-xs text-gray-500 mb-4 pt-3 border-t">
                Joined:{" "}
                {employee.joiningDate
                  ? new Date(employee.joiningDate).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })
                  : "N/A"}
              </div>
              <div className="text-xs text-gray-500 mb-4">
                <strong>Assigned Jobs:</strong>
                <ul className="list-disc list-inside mt-1">
                  {Array.isArray(employeeJobs[employee.id]) && employeeJobs[employee.id].length > 0 ? (
                    employeeJobs[employee.id].map((job) => (
                      <li key={job.id}>
                        {job.title} ({job.status}, Due:{" "}
                        {new Date(job.dueDate).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                        )
                      </li>
                    ))
                  ) : (
                    <li key={`${employee.id}-no-jobs`}>No jobs assigned</li>
                  )}
                </ul>
              </div>
              <div className="flex justify-end items-center mt-auto pt-3 border-t">
                <div className="flex gap-2">
                  <Button
                    onClick={() => setEditingEmployee(employee)}
                    variant="outline"
                    size="sm"
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDeleteEmployee(employee.id)}
                    variant="destructive"
                    size="sm"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div> */}
      <div className="rounded-xl px-[10px] border border-gray-200">
        <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Assigned Jobs</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredEmployees.map((emp) => (
            <TableRow key={emp.id}>
              <TableCell>{emp.name}</TableCell>
              <TableCell>{emp.email}</TableCell>
              <TableCell>{typeof emp.phone === "string"
                ? emp.phone
                : emp.phone?.primary || "N/A"}</TableCell>
              <TableCell>{emp.department}</TableCell>
              <TableCell>{emp.role}</TableCell>
              <TableCell>{emp.joiningDate
                ? new Date(emp.joiningDate).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })
                : "N/A"}</TableCell>
              <TableCell>
                {Array.isArray(employeeJobs[emp.id]) && employeeJobs[emp.id].length > 0 ? (
                  <ul>
                    {employeeJobs[emp.id].map(job => (
                      <li key={job.id}>
                        {job.title} ({job.status}, Due: {new Date(job.dueDate).toLocaleDateString()});
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span>No Jobs Assigned</span>
                )}
              </TableCell>
              <TableCell className="flex flex-row gap-3">
                <Button 
                  variant="outline"
                  onClick={() => setEditingEmployee(emp)}
                  size="sm">
                  <FilePenLine className="h-4 w-4" />
                </Button>
                <Button variant="outline"
                  onClick={() => handleDeleteEmployee(emp.id)}
                  size="sm">
                  <Trash2 size={18} />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}