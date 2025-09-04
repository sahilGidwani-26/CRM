import {useState, useCallback, useEffect, useContext} from "react";
import {AuthContext} from "../contexts/AuthContext";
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
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {FilePenLine, Trash2} from "lucide-react";
import {toast} from "react-toastify";

interface Employee {
  id: string;
  name: string;
  email: string;
  phone?: string | {primary: string; secondary?: string};
  department?: string;
  role?: "admin" | "sales" | "technician";
  joiningDate?: string;
  status?: "Active" | "On Leave" | "Terminated";
  createdAt?: string;

  dob?: string;
  aadharNumber?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    branch: string;
    ifscCode: string;
  };
  jobTitle?: string;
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
  const {token, tenant} = useContext(AuthContext);
  const tenantId = tenant?.id;
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [employeeJobs, setEmployeeJobs] = useState<{[key: string]: Job[]}>({});

  // Form States
  const [employeeName, setEmployeeName] = useState("");
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [employeePhone, setEmployeePhone] = useState({
    primary: "",
    secondary: "",
  });
  const [employeeDepartment, setEmployeeDepartment] = useState("");
  const [employeeRole, setEmployeeRole] = useState("");
  const [employeeJoiningDate, setEmployeeJoiningDate] = useState("");
  const [employeeStatus, setEmployeeStatus] =
    useState<Employee["status"]>("Active");
  const [searchQuery, setSearchQuery] = useState("");
  const [employeeAddress, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });
  const [employeeBankDetails, setBankDetails] = useState({
    accountName: "",
    accountNumber: "",
    bankName: "",
    branch: "",
    ifscCode: "",
  });
  const [employeeDob, setDob] = useState("");
  const [employeeAadharNumber, setAadharNumber] = useState("");
  const [employeeJobTitle, setJobTitle] = useState("");
  const [employeePassword, setPassword] = useState("");

  // Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null
  );

  const mockDepartments = [
    "Sales",
    "Marketing",
    "IT",
    "HR",
    "Operations",
    "Finance",
  ];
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
          toast.error("Failed to fetch employees");
          throw new Error(`HTTP error! status: ${employeesResponse.status}`);
        }

        const employeesData = await employeesResponse.json();
        setEmployees(
          (employeesData.data || []).map((e: any) => ({
            ...e,
            id: e.id || e._id,
          }))
        );

        const jobsResponse = await fetch(
          `${import.meta.env.VITE_API_URL}/api/jobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "x-tenant-id": tenantId,
            },
          }
        );
        if (!jobsResponse.ok) {
          toast.error(`Failed to fetch jobs`);
          throw new Error(`HTTP error! status: ${jobsResponse.status}`);
        }
        const jobsData = await jobsResponse.json();
        const jobsByEmployee = (jobsData.data || []).reduce(
          (acc: {[key: string]: Job[]}, job: Job) => {
            if (job.assignedTo) {
              acc[job.assignedTo] = acc[job.assignedTo] || [];
              acc[job.assignedTo].push(job);
            }
            return acc;
          },
          {}
        );
        setEmployeeJobs(jobsByEmployee);
      } catch (error) {
        toast.error("Error fetching data");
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
          aadharNumber: employeeAadharNumber,
          dob: employeeDob,
          address: employeeAddress,
          bankDetails: employeeBankDetails,
          password: employeePassword,
          jobTitle: employeeJobTitle,
          department: employeeDepartment,
          role: employeeRole,
          joiningDate: employeeJoiningDate,
          status: employeeStatus,
        }),
      });
      if (!response.ok) {
        toast.error("Failed to add employee");
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const newEmployee = await response.json();
      setEmployees((prev) => [...prev, newEmployee.employee]);
      toast.success(newEmployee.message || "Employee added successfully!");
      setShowForm(false);
      resetForm();
    } catch (error: any) {
      toast.error(error.message || "Error adding employee");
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
      const response = await fetch(
        `${API_BASE_URL}/update/${editingEmployee.id}`,
        {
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
        }
      );
      if (!response.ok) {
        toast.error("Failed to update employee");
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const updatedEmployee = await response.json();
      toast.success(updatedEmployee.message || "Employee updated successfully!");
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === editingEmployee.id ? updatedEmployee.employee : emp
        )
      );
      setShowForm(false);
      setEditingEmployee(null);
      resetForm();
    } catch (error: any) {
      toast.error(error.message || "Error updating employee");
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

  const handleDeleteEmployee = useCallback(
    async (id: string) => {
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
          toast.error("Failed to delete employee");
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        setEmployees((prev) => prev.filter((emp) => emp.id !== id));
        toast.success("Employee deleted successfully!");
      } catch (error: any) {
        console.error("Error deleting employee:", error);
        toast.error(error.message || "Error deleting employee");
      }
    },
    [token, tenantId]
  );

  const resetForm = () => {
    setEmployeeName("");
    setEmployeeEmail("");
    setEmployeePhone({primary: "", secondary: ""});
    setEmployeeDepartment("");
    setEmployeeRole("");
    setEmployeeJoiningDate("");
    setEmployeeStatus("Active");
    setAddress({street: "", city: "", state: "", postalCode: "", country: ""});
    setBankDetails({
      accountName: "",
      accountNumber: "",
      bankName: "",
      branch: "",
      ifscCode: "",
    });
    setDob("");
    setAadharNumber("");
    setJobTitle("");
    setPassword("");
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
          ? {primary: editingEmployee.phone, secondary: ""}
          : {
              primary: editingEmployee.phone?.primary || "",
              secondary: editingEmployee.phone?.secondary || "",
            }
      );
      setEmployeeDepartment(editingEmployee.department || "");
      setEmployeeRole(editingEmployee.role || "");
      setEmployeeJoiningDate(editingEmployee.joiningDate || "");
      setEmployeeStatus(editingEmployee.status || "Active");
      setDob(editingEmployee.dob || "");
      setAadharNumber(editingEmployee.aadharNumber || "");
      setAddress(
        editingEmployee.address || {
          street: "",
          city: "",
          state: "",
          postalCode: "",
          country: "",
        }
      );
      setBankDetails(
        editingEmployee.bankDetails || {
          accountName: "",
          accountNumber: "",
          bankName: "",
          branch: "",
          ifscCode: "",
        }
      );
      setJobTitle(editingEmployee.jobTitle || "");
      setShowForm(true);
    }
  }, [editingEmployee]);

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteClick = (id: string) => {
    setSelectedEmployeeId(id);
    setShowDeleteModal(true);
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Employees</h1>
      </div>
      <div className="flex gap-4 mb-[30px]">
        <div className="flex-1">
          <Input
            placeholder="Search employee by name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          ></Input>
        </div>
        <div>
          <Button
            variant="outline"
            onClick={() => {
              setSearchQuery("");
            }}
          >
            Clear Search
          </Button>
        </div>
        <div>
          <Button
            onClick={() => {
              setShowForm(true);
              setEditingEmployee(null);
              resetForm();
            }}
          >
            Add Employee
          </Button>
        </div>
      </div>
      <Dialog
        open={showForm}
        onOpenChange={setShowForm}
      >
        <DialogContent className="min-w-[800px]">
          <DialogHeader>
            <DialogTitle>
              {editingEmployee ? "Edit Employee" : "Add Employee"}
            </DialogTitle>
            <DialogDescription>
              {editingEmployee
                ? "Update the employee details below."
                : "Enter the details for the new employee below."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="employeeName"
                  className="block text-sm font-medium"
                >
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
                <label
                  htmlFor="employeeEmail"
                  className="block text-sm font-medium"
                >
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
              {/* Phone */}
              <div>
                <label
                  htmlFor="employeePhone"
                  className="block text-sm font-medium"
                >
                  Phone
                </label>
                <Input
                  id="employeePhone"
                  value={employeePhone.primary}
                  onChange={(e) =>
                    setEmployeePhone({
                      ...employeePhone,
                      primary: e.target.value,
                    })
                  }
                  placeholder="Enter phone number"
                />
              </div>
              {/* Secondary Phone */}
              <div>
                <label className="block text-sm font-medium">
                  Secondary Phone
                </label>
                <Input
                  value={employeePhone.secondary}
                  onChange={(e) =>
                    setEmployeePhone({
                      ...employeePhone,
                      secondary: e.target.value,
                    })
                  }
                  placeholder="Enter secondary phone"
                />
              </div>
              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  value={employeeDob}
                  onChange={(e) => setDob(e.target.value)}
                  placeholder="Select DOB"
                />
              </div>
              {/* Aadhar Number */}
              <div>
                <label className="block text-sm font-medium">
                  Aadhar Number
                </label>
                <Input
                  value={employeeAadharNumber}
                  onChange={(e) => setAadharNumber(e.target.value)}
                  placeholder="Enter Aadhar number"
                />
              </div>
              {/* Job Title */}
              <div>
                <label
                  htmlFor="employeeJobTitle"
                  className="block text-sm font-medium"
                >
                  Job Title
                </label>
                <Select
                  value={employeeJobTitle}
                  onValueChange={setJobTitle}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select job title" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockRoles.map((role) => (
                      <SelectItem
                        key={role}
                        value={role}
                      >
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Employee Department */}
              <div>
                <label
                  htmlFor="employeeDepartment"
                  className="block text-sm font-medium"
                >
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
                      <SelectItem
                        key={dept}
                        value={dept}
                      >
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Employee Password */}
              <div>
                <label className="block text-sm font-medium">Password</label>
                <Input
                  type="password"
                  value={employeePassword}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
            </div>
            {/* Bank Details */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-[10px]">
              <div>
                <label className="block text-sm font-medium">
                  Account Name
                </label>
                <Input
                  value={employeeBankDetails.accountName}
                  onChange={(e) =>
                    setBankDetails({
                      ...employeeBankDetails,
                      accountName: e.target.value,
                    })
                  }
                  placeholder="Enter account name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Account Number
                </label>
                <Input
                  value={employeeBankDetails.accountNumber}
                  onChange={(e) =>
                    setBankDetails({
                      ...employeeBankDetails,
                      accountNumber: e.target.value,
                    })
                  }
                  placeholder="Enter account number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Bank Name</label>
                <Input
                  value={employeeBankDetails.bankName}
                  onChange={(e) =>
                    setBankDetails({
                      ...employeeBankDetails,
                      bankName: e.target.value,
                    })
                  }
                  placeholder="Enter bank name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Branch</label>
                <Input
                  value={employeeBankDetails.branch}
                  onChange={(e) =>
                    setBankDetails({
                      ...employeeBankDetails,
                      branch: e.target.value,
                    })
                  }
                  placeholder="Enter branch"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">IFSC Code</label>
                <Input
                  value={employeeBankDetails.ifscCode}
                  onChange={(e) =>
                    setBankDetails({
                      ...employeeBankDetails,
                      ifscCode: e.target.value,
                    })
                  }
                  placeholder="Enter IFSC code"
                />
              </div>
            </div>

            {/* Address Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-[10px]">
              <div>
                <label className="block text-sm font-medium">Street</label>
                <Input
                  value={employeeAddress.street}
                  onChange={(e) =>
                    setAddress({...employeeAddress, street: e.target.value})
                  }
                  placeholder="Enter street"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">City</label>
                <Input
                  value={employeeAddress.city}
                  onChange={(e) =>
                    setAddress({...employeeAddress, city: e.target.value})
                  }
                  placeholder="Enter city"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">State</label>
                <Input
                  value={employeeAddress.state}
                  onChange={(e) =>
                    setAddress({...employeeAddress, state: e.target.value})
                  }
                  placeholder="Enter state"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Postal Code</label>
                <Input
                  value={employeeAddress.postalCode}
                  onChange={(e) =>
                    setAddress({...employeeAddress, postalCode: e.target.value})
                  }
                  placeholder="Enter postal code"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Country</label>
                <Input
                  value={employeeAddress.country}
                  onChange={(e) =>
                    setAddress({...employeeAddress, country: e.target.value})
                  }
                  placeholder="Enter country"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-[10px]">
              <div>
                <label
                  htmlFor="employeeRole"
                  className="block text-sm font-medium"
                >
                  Role
                </label>
                <Select
                  value={employeeRole}
                  onValueChange={setEmployeeRole}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder="Select role"
                      className="w-full"
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {mockRoles.map((role) => (
                      <SelectItem
                        key={role}
                        value={role}
                      >
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label
                  htmlFor="employeeJoiningDate"
                  className="block text-sm font-medium"
                >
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
                <label
                  htmlFor="employeeStatus"
                  className="block text-sm font-medium"
                >
                  Status
                </label>
                <Select
                  value={employeeStatus}
                  onValueChange={(value) =>
                    setEmployeeStatus(value as Employee["status"])
                  }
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
            </div>
            <DialogFooter className="col-span-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingEmployee ? "Update" : "Add"} Employee
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <div className="rounded-xl px-[10px] border border-gray-200">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Job Title</TableHead>
              <TableHead>Assigned Jobs</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((emp) => (
              <TableRow key={emp.id}>
                <TableCell>{emp.name}</TableCell>
                <TableCell>{emp.email}</TableCell>
                <TableCell>
                  {typeof emp.phone === "string"
                    ? emp.phone
                    : emp.phone?.primary || "N/A"}
                </TableCell>
                <TableCell>{emp.department}</TableCell>
                <TableCell>{emp.role}</TableCell>
                {/* <TableCell>{emp.joiningDate
                  ? new Date(emp.joiningDate).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })
                  : "N/A"}</TableCell> */}
                <TableCell>{emp.jobTitle}</TableCell>
                <TableCell>
                  {Array.isArray(employeeJobs[emp.id]) &&
                  employeeJobs[emp.id].length > 0 ? (
                    <ul>
                      {employeeJobs[emp.id].map((job) => (
                        <li key={job.id}>
                          {job.title} ({job.status}, Due:{" "}
                          {new Date(job.dueDate).toLocaleDateString()})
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
                    size="sm"
                  >
                    <FilePenLine className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDeleteClick(emp.id)}
                    size="sm"
                  >
                    <Trash2 size={18} />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {showDeleteModal && (
        <Dialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
        >
          <DialogContent className="min-w-[400px]">
            <DialogHeader>
              <DialogTitle>Confirm Delete</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this employee?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                onClick={() => {
                  if (selectedEmployeeId)
                    handleDeleteEmployee(selectedEmployeeId);
                  setShowDeleteModal(false);
                }}
              >
                Confirm
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
