// src/pages/CustomersPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Customer interface
interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: "Active" | "Inactive" | "Lead";
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/customers";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterStatus, setFilterStatus] = useState<Customer["status"] | "All">(
    "All"
  );
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCompany, setCustomerCompany] = useState("");
  const [customerStatus, setCustomerStatus] =
    useState<Customer["status"]>("Active");

  // Fetch customers on mount
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch");
        const data: Customer[] = await response.json();
        setCustomers(data);
      } catch (error) {
        console.error("Error fetching customers:", error);
      }
    };
    fetchCustomers();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingCustomer) {
      setCustomerName(editingCustomer.name);
      setCustomerEmail(editingCustomer.email);
      setCustomerPhone(editingCustomer.phone);
      setCustomerCompany(editingCustomer.company);
      setCustomerStatus(editingCustomer.status);
      setShowForm(true);
    } else {
      // Reset form
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCustomerCompany("");
      setCustomerStatus("Active");
    }
  }, [editingCustomer]);

  const handleCloseForm = () => {
    setEditingCustomer(null);
    setShowForm(false);
  };

  const handleSubmitCustomer = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!customerName.trim() || !customerEmail.trim()) {
        alert("Customer Name and Email are required.");
        return;
      }

      const customerData = {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        company: customerCompany,
        status: customerStatus,
      };

      try {
        const url = editingCustomer
          ? `${API_BASE_URL}/${editingCustomer.id}`
          : API_BASE_URL;
        const method = editingCustomer ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(customerData),
        });

        if (!response.ok) throw new Error("Failed to save customer");
        const savedCustomer: Customer = await response.json();

        if (editingCustomer) {
          setCustomers((prev) =>
            prev.map((c) => (c.id === savedCustomer.id ? savedCustomer : c))
          );
        } else {
          setCustomers((prev) => [savedCustomer, ...prev]);
        }

        handleCloseForm();
      } catch (error) {
        console.error("Error saving customer:", error);
        alert("Failed to save customer.");
      }
    },
    [
      editingCustomer,
      customerName,
      customerEmail,
      customerPhone,
      customerCompany,
      customerStatus,
    ]
  );

  const handleDeleteCustomer = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this customer?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setCustomers((prev) => prev.filter((c) => c.id !== id));
          if (editingCustomer?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting customer:", error);
          alert("Failed to delete customer.");
        }
      }
    },
    [editingCustomer]
  );

  const filteredAndSearchedCustomers = useMemo(() => {
    return customers
      .filter((customer) => {
        if (filterStatus === "All") return true;
        return customer.status === filterStatus;
      })
      .filter((customer) => {
        const term = searchTerm.toLowerCase();
        return (
          customer.name.toLowerCase().includes(term) ||
          customer.email.toLowerCase().includes(term) ||
          customer.company.toLowerCase().includes(term)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [customers, filterStatus, searchTerm]);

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
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Customers
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, company..."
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
                setFilterStatus(e.target.value as Customer["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Lead">Lead</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingCustomer(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Customer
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
                    {editingCustomer ? "Edit Customer" : "Add Customer"}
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
                <form onSubmit={handleSubmitCustomer} className="p-4 md:p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="customerName" className={labelStyle}>
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="customerName"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="customerEmail" className={labelStyle}>
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="customerEmail"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="customerPhone" className={labelStyle}>
                        Phone
                      </label>
                      <input
                        type="tel"
                        id="customerPhone"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="customerCompany" className={labelStyle}>
                        Company
                      </label>
                      <input
                        type="text"
                        id="customerCompany"
                        value={customerCompany}
                        onChange={(e) => setCustomerCompany(e.target.value)}
                        className={inputStyle}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="customerStatus" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="customerStatus"
                        value={customerStatus}
                        onChange={(e) =>
                          setCustomerStatus(
                            e.target.value as Customer["status"]
                          )
                        }
                        className={inputStyle}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Lead">Lead</option>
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
                      {editingCustomer ? "Update Customer" : "Add Customer"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Customer List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedCustomers.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No customers found!</p>
              <p>Adjust your filters or add a new customer.</p>
            </div>
          ) : (
            filteredAndSearchedCustomers.map((customer) => (
              <div
                key={customer.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingCustomer?.id === customer.id
                    ? "ring-2 ring-gray-900"
                    : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {customer.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      customer.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : customer.status === "Lead"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {customer.status}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-4 flex-grow">
                  <p>{customer.company}</p>
                  <p className="text-gray-500">{customer.email}</p>
                  <p className="text-gray-500">{customer.phone}</p>
                </div>
                <div className="flex justify-end items-center mt-auto pt-3 border-t">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingCustomer(customer)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(customer.id)}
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
