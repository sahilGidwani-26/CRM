// src/pages/EmployeesPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Employee interface
interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  joiningDate: string; // YYYY-MM-DD
  status: "Active" | "On Leave" | "Terminated";
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/employees";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterDepartment, setFilterDepartment] = useState<string | "All">(
    "All"
  );
  const [filterRole, setFilterRole] = useState<string | "All">("All");
  const [filterStatus, setFilterStatus] = useState<Employee["status"] | "All">(
    "All"
  );
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [employeeName, setEmployeeName] = useState("");
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [employeePhone, setEmployeePhone] = useState("");
  const [employeeDepartment, setEmployeeDepartment] = useState("");
  const [employeeRole, setEmployeeRole] = useState("");
  const [employeeJoiningDate, setEmployeeJoiningDate] = useState("");
  const [employeeStatus, setEmployeeStatus] =
    useState<Employee["status"]>("Active");

  const mockDepartments = [
    "Sales",
    "Marketing",
    "IT",
    "HR",
    "Operations",
    "Finance",
  ];
  const mockRoles = [
    "Manager",
    "Specialist",
    "Analyst",
    "Technician",
    "Coordinator",
    "Director",
  ];

  // Fetch employees on mount
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch employees");
        const data: Employee[] = await response.json();
        setEmployees(data);
      } catch (error) {
        console.error("Error fetching employees:", error);
      }
    };
    fetchEmployees();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingEmployee) {
      setEmployeeName(editingEmployee.name);
      setEmployeeEmail(editingEmployee.email);
      setEmployeePhone(editingEmployee.phone);
      setEmployeeDepartment(editingEmployee.department);
      setEmployeeRole(editingEmployee.role);
      setEmployeeJoiningDate(editingEmployee.joiningDate);
      setEmployeeStatus(editingEmployee.status);
      setShowForm(true);
    } else {
      setEmployeeName("");
      setEmployeeEmail("");
      setEmployeePhone("");
      setEmployeeDepartment("");
      setEmployeeRole("");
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
      if (
        !employeeName.trim() ||
        !employeeEmail.trim() ||
        !employeeDepartment.trim() ||
        !employeeRole.trim() ||
        !employeeJoiningDate.trim()
      ) {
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
        const url = editingEmployee
          ? `${API_BASE_URL}/${editingEmployee.id}`
          : API_BASE_URL;
        const method = editingEmployee ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employeeData),
        });

        if (!response.ok) throw new Error("Failed to save employee");
        const savedEmployee: Employee = await response.json();

        if (editingEmployee) {
          setEmployees((prev) =>
            prev.map((emp) =>
              emp.id === savedEmployee.id ? savedEmployee : emp
            )
          );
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
    ]
  );

  const handleDeleteEmployee = useCallback(
    async (id: string) => {
      if (
        window.confirm("Are you sure you want to delete this employee record?")
      ) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setEmployees((prev) => prev.filter((emp) => emp.id !== id));
          if (editingEmployee?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting employee:", error);
          alert("Failed to delete employee.");
        }
      }
    },
    [editingEmployee]
  );

  const filteredAndSearchedEmployees = useMemo(() => {
    let result = employees;

    if (filterDepartment !== "All") {
      result = result.filter((emp) => emp.department === filterDepartment);
    }
    if (filterRole !== "All") {
      result = result.filter((emp) => emp.role === filterRole);
    }
    if (filterStatus !== "All") {
      result = result.filter((emp) => emp.status === filterStatus);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (emp) =>
          emp.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          emp.email.toLowerCase().includes(lowerCaseSearchTerm) ||
          emp.department.toLowerCase().includes(lowerCaseSearchTerm) ||
          emp.role.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      const statusOrder = { Active: 3, "On Leave": 2, Terminated: 1 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }
      const nameCompare = a.name.localeCompare(b.name);
      if (nameCompare !== 0) return nameCompare;
      return (
        new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime()
      );
    });
  }, [employees, filterDepartment, filterRole, filterStatus, searchTerm]);

  // Reusable styles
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
        <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Employees
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterDepartment" className={labelStyle}>
              Department
            </label>
            <select
              id="filterDepartment"
              value={filterDepartment}
              onChange={(e) =>
                setFilterDepartment(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Departments</option>
              {mockDepartments.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterRole" className={labelStyle}>
              Role
            </label>
            <select
              id="filterRole"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as string | "All")}
              className={inputStyle}
            >
              <option value="All">All Roles</option>
              {mockRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className={labelStyle}>
              Status
            </label>
            <select
              id="filterStatus"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as Employee["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterDepartment("All");
                setFilterRole("All");
                setFilterStatus("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingEmployee(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Employee
            </button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10">
            <div className="relative p-4 w-full max-w-3xl max-h-full">
              {/* Modal content */}
              <div className="relative bg-white rounded-lg shadow-sm">
                {/* Modal header */}
                <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {editingEmployee ? "Edit Employee" : "Add Employee"}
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
                <form onSubmit={handleSubmitEmployee} className="p-4 md:p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="employeeName" className={labelStyle}>
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="employeeName"
                        value={employeeName}
                        onChange={(e) => setEmployeeName(e.target.value)}
                        placeholder="e.g., Jane Doe"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="employeeEmail" className={labelStyle}>
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="employeeEmail"
                        value={employeeEmail}
                        onChange={(e) => setEmployeeEmail(e.target.value)}
                        placeholder="e.g., jane.doe@example.com"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="employeePhone" className={labelStyle}>
                        Phone
                      </label>
                      <input
                        type="tel"
                        id="employeePhone"
                        value={employeePhone}
                        onChange={(e) => setEmployeePhone(e.target.value)}
                        placeholder="e.g., 555-123-4567"
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="employeeDepartment"
                        className={labelStyle}
                      >
                        Department <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="employeeDepartment"
                        value={employeeDepartment}
                        onChange={(e) => setEmployeeDepartment(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Department</option>
                        {mockDepartments.map((dep) => (
                          <option key={dep} value={dep}>
                            {dep}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="employeeRole" className={labelStyle}>
                        Role <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="employeeRole"
                        value={employeeRole}
                        onChange={(e) => setEmployeeRole(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Role</option>
                        {mockRoles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="employeeJoiningDate"
                        className={labelStyle}
                      >
                        Joining Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="employeeJoiningDate"
                        value={employeeJoiningDate}
                        onChange={(e) => setEmployeeJoiningDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="employeeStatus" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="employeeStatus"
                        value={employeeStatus}
                        onChange={(e) =>
                          setEmployeeStatus(
                            e.target.value as Employee["status"]
                          )
                        }
                        className={inputStyle}
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Terminated">Terminated</option>
                      </select>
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
                      {editingEmployee ? "Update Employee" : "Add Employee"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Employee List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedEmployees.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">
                No employee records found!
              </p>
              <p>Adjust your filters or add a new employee.</p>
            </div>
          ) : (
            filteredAndSearchedEmployees.map((employee) => (
              <div
                key={employee.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingEmployee?.id === employee.id
                    ? "ring-2 ring-gray-900"
                    : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {employee.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      employee.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : employee.status === "On Leave"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {employee.status}
                  </span>
                </div>
                <div className="text-gray-600 mb-2 text-sm flex-grow">
                  <p>
                    <strong>{employee.role}</strong>, {employee.department}
                  </p>
                  <p className="text-gray-500">{employee.email}</p>
                  <p className="text-gray-500">{employee.phone}</p>
                </div>
                <div className="text-xs text-gray-500 mb-4 pt-3 border-t">
                  Joined:{" "}
                  {new Date(employee.joiningDate).toLocaleDateString("en-US", {
                    timeZone: "UTC",
                  })}
                </div>
                <div className="flex justify-end items-center mt-auto pt-3 border-t">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingEmployee(employee)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteEmployee(employee.id)}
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
