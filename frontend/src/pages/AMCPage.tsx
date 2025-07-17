// src/pages/AmcPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the AMC interface
interface AMC {
  id: string;
  contractId: string;
  customerName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: "Active" | "Expired" | "Pending" | "Cancelled";
  serviceFrequency: "Monthly" | "Quarterly" | "Half-Yearly" | "Annually";
  amount: number;
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/amc";

export default function AmcPage() {
  const [amcs, setAmcs] = useState<AMC[]>([]);
  const [editingAMC, setEditingAMC] = useState<AMC | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterStatus, setFilterStatus] = useState<AMC["status"] | "All">(
    "All"
  );
  const [filterFrequency, setFilterFrequency] = useState<
    AMC["serviceFrequency"] | "All"
  >("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [amcContractId, setAmcContractId] = useState("");
  const [amcCustomerName, setAmcCustomerName] = useState("");
  const [amcStartDate, setAmcStartDate] = useState("");
  const [amcEndDate, setAmcEndDate] = useState("");
  const [amcStatus, setAmcStatus] = useState<AMC["status"]>("Active");
  const [amcServiceFrequency, setAmcServiceFrequency] =
    useState<AMC["serviceFrequency"]>("Annually");
  const [amcAmount, setAmcAmount] = useState<string>("");

  // Fetch AMCs on mount
  useEffect(() => {
    const fetchAmcs = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch AMCs");
        const data: AMC[] = await response.json();
        setAmcs(data);
      } catch (error) {
        console.error("Error fetching AMCs:", error);
      }
    };
    fetchAmcs();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingAMC) {
      setAmcContractId(editingAMC.contractId);
      setAmcCustomerName(editingAMC.customerName);
      setAmcStartDate(editingAMC.startDate);
      setAmcEndDate(editingAMC.endDate);
      setAmcStatus(editingAMC.status);
      setAmcServiceFrequency(editingAMC.serviceFrequency);
      setAmcAmount(editingAMC.amount.toString());
      setShowForm(true);
    } else {
      setAmcContractId("");
      setAmcCustomerName("");
      setAmcStartDate("");
      setAmcEndDate("");
      setAmcStatus("Active");
      setAmcServiceFrequency("Annually");
      setAmcAmount("");
    }
  }, [editingAMC]);

  const handleCloseForm = () => {
    setEditingAMC(null);
    setShowForm(false);
  };

  const handleSubmitAMC = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !amcContractId.trim() ||
        !amcCustomerName.trim() ||
        !amcStartDate ||
        !amcEndDate ||
        !amcAmount.trim()
      ) {
        alert(
          "Contract ID, Customer Name, Start Date, End Date, and Amount are required."
        );
        return;
      }
      const amountNum = parseFloat(amcAmount);
      if (isNaN(amountNum) || amountNum <= 0) {
        alert("Amount must be a positive number.");
        return;
      }
      const amcData = {
        contractId: amcContractId,
        customerName: amcCustomerName,
        startDate: amcStartDate,
        endDate: amcEndDate,
        status: amcStatus,
        serviceFrequency: amcServiceFrequency,
        amount: amountNum,
      };
      try {
        const url = editingAMC
          ? `${API_BASE_URL}/${editingAMC.id}`
          : API_BASE_URL;
        const method = editingAMC ? "PUT" : "POST";
        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(amcData),
        });
        if (!response.ok) throw new Error("Failed to save AMC");
        const savedAMC: AMC = await response.json();
        if (editingAMC) {
          setAmcs((prev) =>
            prev.map((a) => (a.id === savedAMC.id ? savedAMC : a))
          );
        } else {
          setAmcs((prev) => [savedAMC, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving AMC:", error);
        alert("Failed to save AMC.");
      }
    },
    [
      editingAMC,
      amcContractId,
      amcCustomerName,
      amcStartDate,
      amcEndDate,
      amcStatus,
      amcServiceFrequency,
      amcAmount,
    ]
  );

  const handleDeleteAMC = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this AMC?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setAmcs((prev) => prev.filter((a) => a.id !== id));
          if (editingAMC?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting AMC:", error);
          alert("Failed to delete AMC.");
        }
      }
    },
    [editingAMC]
  );

  const filteredAndSearchedAMCs = useMemo(() => {
    let result = amcs;
    if (filterStatus !== "All") {
      result = result.filter((amc) => amc.status === filterStatus);
    }
    if (filterFrequency !== "All") {
      result = result.filter((amc) => amc.serviceFrequency === filterFrequency);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (amc) =>
          amc.contractId.toLowerCase().includes(lowerCaseSearchTerm) ||
          amc.customerName.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }
    return result.sort((a, b) => {
      const statusOrder = { Active: 4, Pending: 3, Expired: 2, Cancelled: 1 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }
      const dateA = new Date(a.endDate).getTime();
      const dateB = new Date(b.endDate).getTime();
      if (dateA !== dateB) return dateA - dateB;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [amcs, filterStatus, filterFrequency, searchTerm]);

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
        <h1 className="text-2xl font-bold text-gray-800">
          Annual Maintenance Contracts (AMCs)
        </h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search AMCs
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by contract ID, customer..."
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
                setFilterStatus(e.target.value as AMC["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterFrequency" className={labelStyle}>
              Service Frequency
            </label>
            <select
              id="filterFrequency"
              value={filterFrequency}
              onChange={(e) =>
                setFilterFrequency(
                  e.target.value as AMC["serviceFrequency"] | "All"
                )
              }
              className={inputStyle}
            >
              <option value="All">All Frequencies</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Half-Yearly">Half-Yearly</option>
              <option value="Annually">Annually</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("All");
                setFilterFrequency("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingAMC(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New AMC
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
                    {editingAMC ? "Edit AMC" : "Add AMC"}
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
                <form onSubmit={handleSubmitAMC} className="p-4 md:p-5">
                  <div className="grid gap-6 mb-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="amcContractId" className={labelStyle}>
                        Contract ID <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="amcContractId"
                        value={amcContractId}
                        onChange={(e) => setAmcContractId(e.target.value)}
                        placeholder="e.g., AMC-001"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="amcCustomerName" className={labelStyle}>
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="amcCustomerName"
                        value={amcCustomerName}
                        onChange={(e) => setAmcCustomerName(e.target.value)}
                        placeholder="e.g., Wayne Enterprises"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="amcStartDate" className={labelStyle}>
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="amcStartDate"
                        value={amcStartDate}
                        onChange={(e) => setAmcStartDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="amcEndDate" className={labelStyle}>
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="amcEndDate"
                        value={amcEndDate}
                        onChange={(e) => setAmcEndDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="amcStatus" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="amcStatus"
                        value={amcStatus}
                        onChange={(e) =>
                          setAmcStatus(e.target.value as AMC["status"])
                        }
                        className={inputStyle}
                      >
                        <option value="Active">Active</option>
                        <option value="Expired">Expired</option>
                        <option value="Pending">Pending</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="amcServiceFrequency"
                        className={labelStyle}
                      >
                        Service Frequency
                      </label>
                      <select
                        id="amcServiceFrequency"
                        value={amcServiceFrequency}
                        onChange={(e) =>
                          setAmcServiceFrequency(
                            e.target.value as AMC["serviceFrequency"]
                          )
                        }
                        className={inputStyle}
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Half-Yearly">Half-Yearly</option>
                        <option value="Annually">Annually</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="amcAmount" className={labelStyle}>
                        Amount <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="amcAmount"
                        value={amcAmount}
                        onChange={(e) => setAmcAmount(e.target.value)}
                        placeholder="e.g., 1200.00"
                        className={inputStyle}
                        step="0.01"
                        required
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
                      {editingAMC ? "Update AMC" : "Add AMC"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">AMC List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedAMCs.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No AMCs found!</p>
              <p>Adjust your filters or add a new AMC.</p>
            </div>
          ) : (
            filteredAndSearchedAMCs.map((amc) => (
              <div
                key={amc.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingAMC?.id === amc.id ? "ring-2 ring-gray-900" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {amc.contractId}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      amc.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : amc.status === "Pending"
                        ? "bg-blue-100 text-blue-800"
                        : amc.status === "Expired"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {amc.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  Customer: <strong>{amc.customerName}</strong>
                </p>
                <div className="text-xs text-gray-500 mb-4 flex-grow">
                  <p>
                    <strong>Frequency:</strong> {amc.serviceFrequency}
                  </p>
                  <p>
                    <strong>Starts:</strong>{" "}
                    {new Date(amc.startDate).toLocaleDateString("en-US", {
                      timeZone: "UTC",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  <p>
                    <strong>Ends:</strong>{" "}
                    {new Date(amc.endDate).toLocaleDateString("en-US", {
                      timeZone: "UTC",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span className="text-sm font-semibold text-gray-900">
                    Amount: ${amc.amount.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingAMC(amc)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAMC(amc.id)}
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
