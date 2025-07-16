// src/pages/QuotationsPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Quotation interface
interface Quotation {
  id: string;
  quoteId: string;
  customerName: string;
  issueDate: string; // YYYY-MM-DD
  validUntil: string; // YYYY-MM-DD
  amount: number;
  status: "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";
  items: string; // Simple string for now
  preparedBy: string;
  notes?: string;
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/quotations";

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(
    null
  );
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterStatus, setFilterStatus] = useState<Quotation["status"] | "All">(
    "All"
  );
  const [filterPreparedBy, setFilterPreparedBy] = useState<string | "All">(
    "All"
  );
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [quoteId, setQuoteId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [status, setStatus] = useState<Quotation["status"]>("Draft");
  const [items, setItems] = useState("");
  const [preparedBy, setPreparedBy] = useState("");
  const [notes, setNotes] = useState("");

  const mockEmployees = [
    "Clark Kent",
    "Lois Lane",
    "Bruce Wayne",
    "Selina Kyle",
  ];

  // Fetch quotations on mount
  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch quotations");
        const data: Quotation[] = await response.json();
        setQuotations(data);
      } catch (error) {
        console.error("Error fetching quotations:", error);
      }
    };
    fetchQuotations();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingQuotation) {
      setQuoteId(editingQuotation.quoteId);
      setCustomerName(editingQuotation.customerName);
      setIssueDate(editingQuotation.issueDate);
      setValidUntil(editingQuotation.validUntil);
      setAmount(editingQuotation.amount.toString());
      setStatus(editingQuotation.status);
      setItems(editingQuotation.items);
      setPreparedBy(editingQuotation.preparedBy);
      setNotes(editingQuotation.notes || "");
      setShowForm(true);
    } else {
      setQuoteId("");
      setCustomerName("");
      setIssueDate("");
      setValidUntil("");
      setAmount("");
      setStatus("Draft");
      setItems("");
      setPreparedBy("");
      setNotes("");
    }
  }, [editingQuotation]);

  const handleCloseForm = () => {
    setEditingQuotation(null);
    setShowForm(false);
  };

  const handleSubmitQuotation = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !quoteId.trim() ||
        !customerName.trim() ||
        !issueDate.trim() ||
        !validUntil.trim() ||
        !amount.trim() ||
        !items.trim() ||
        !preparedBy.trim()
      ) {
        alert(
          "All required fields must be filled: Quote ID, Customer, Dates, Amount, Items, and Prepared By."
        );
        return;
      }

      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum <= 0) {
        alert("Amount must be a positive number.");
        return;
      }

      const quotationData = {
        quoteId,
        customerName,
        issueDate,
        validUntil,
        amount: amountNum,
        status,
        items,
        preparedBy,
        notes,
      };

      try {
        const url = editingQuotation
          ? `${API_BASE_URL}/${editingQuotation.id}`
          : API_BASE_URL;
        const method = editingQuotation ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(quotationData),
        });

        if (!response.ok) throw new Error("Failed to save quotation");
        const savedQuotation: Quotation = await response.json();

        if (editingQuotation) {
          setQuotations((prev) =>
            prev.map((q) => (q.id === savedQuotation.id ? savedQuotation : q))
          );
        } else {
          setQuotations((prev) => [savedQuotation, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving quotation:", error);
        alert("Failed to save quotation.");
      }
    },
    [
      editingQuotation,
      quoteId,
      customerName,
      issueDate,
      validUntil,
      amount,
      status,
      items,
      preparedBy,
      notes,
    ]
  );

  const handleDeleteQuotation = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this quotation?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setQuotations((prev) => prev.filter((q) => q.id !== id));
          if (editingQuotation?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting quotation:", error);
          alert("Failed to delete quotation.");
        }
      }
    },
    [editingQuotation]
  );

  const filteredAndSearchedQuotations = useMemo(() => {
    let result = quotations;

    if (filterStatus !== "All") {
      result = result.filter((q) => q.status === filterStatus);
    }
    if (filterPreparedBy !== "All") {
      result = result.filter((q) => q.preparedBy === filterPreparedBy);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (q) =>
          q.quoteId.toLowerCase().includes(lowerCaseSearchTerm) ||
          q.customerName.toLowerCase().includes(lowerCaseSearchTerm) ||
          q.items.toLowerCase().includes(lowerCaseSearchTerm) ||
          q.preparedBy.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      const statusOrder = {
        Draft: 5,
        Sent: 4,
        Accepted: 3,
        Expired: 2,
        Rejected: 1,
      };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }
      const validUntilA = new Date(a.validUntil).getTime();
      const validUntilB = new Date(b.validUntil).getTime();
      if (validUntilA !== validUntilB) return validUntilA - validUntilB;
      return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime();
    });
  }, [quotations, filterStatus, filterPreparedBy, searchTerm]);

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
        <h1 className="text-2xl font-bold text-gray-800">Quotations</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Quotations
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by quote ID, customer..."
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
                setFilterStatus(e.target.value as Quotation["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterPreparedBy" className={labelStyle}>
              Prepared By
            </label>
            <select
              id="filterPreparedBy"
              value={filterPreparedBy}
              onChange={(e) =>
                setFilterPreparedBy(e.target.value as string | "All")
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
                setFilterPreparedBy("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingQuotation(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Quotation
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
                    {editingQuotation ? "Edit Quotation" : "Add Quotation"}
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
                <form onSubmit={handleSubmitQuotation} className="p-4 md:p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="quoteId" className={labelStyle}>
                        Quote ID <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="quoteId"
                        value={quoteId}
                        onChange={(e) => setQuoteId(e.target.value)}
                        placeholder="e.g., QTN-2024-001"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="customerName" className={labelStyle}>
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="customerName"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g., Acme Corp"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="issueDate" className={labelStyle}>
                        Issue Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="issueDate"
                        value={issueDate}
                        onChange={(e) => setIssueDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="validUntil" className={labelStyle}>
                        Valid Until <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="validUntil"
                        value={validUntil}
                        onChange={(e) => setValidUntil(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="amount" className={labelStyle}>
                        Amount ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="e.g., 1500.00"
                        className={inputStyle}
                        step="0.01"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="status" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="status"
                        value={status}
                        onChange={(e) =>
                          setStatus(e.target.value as Quotation["status"])
                        }
                        className={inputStyle}
                      >
                        <option value="Draft">Draft</option>
                        <option value="Sent">Sent</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="items" className={labelStyle}>
                        Items/Description{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="items"
                        value={items}
                        onChange={(e) => setItems(e.target.value)}
                        placeholder="e.g., 2x Product A, 1x Service Pack B"
                        className={`${inputStyle} min-h-[60px]`}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="preparedBy" className={labelStyle}>
                        Prepared By <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="preparedBy"
                        value={preparedBy}
                        onChange={(e) => setPreparedBy(e.target.value)}
                        className={inputStyle}
                        required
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
                      <label htmlFor="notes" className={labelStyle}>
                        Notes
                      </label>
                      <textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Any additional notes..."
                        className={`${inputStyle} min-h-[60px]`}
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
                      {editingQuotation ? "Update Quotation" : "Add Quotation"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quotation List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedQuotations.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No quotations found!</p>
              <p>Adjust your filters or add a new quotation.</p>
            </div>
          ) : (
            filteredAndSearchedQuotations.map((quotation) => (
              <div
                key={quotation.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingQuotation?.id === quotation.id
                    ? "ring-2 ring-gray-900"
                    : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {quotation.quoteId}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      quotation.status === "Accepted"
                        ? "bg-green-100 text-green-800"
                        : quotation.status === "Sent"
                        ? "bg-blue-100 text-blue-800"
                        : quotation.status === "Draft"
                        ? "bg-gray-100 text-gray-800"
                        : quotation.status === "Expired"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {quotation.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  Customer: <strong>{quotation.customerName}</strong>
                </p>
                <p className="text-gray-600 mb-2 text-sm flex-grow">
                  Items: {quotation.items}
                </p>
                <div className="text-xs text-gray-500 mb-4">
                  <p>
                    <strong>Issued:</strong>{" "}
                    {new Date(quotation.issueDate).toLocaleDateString("en-US", {
                      timeZone: "UTC",
                    })}
                  </p>
                  <p>
                    <strong>Valid Until:</strong>{" "}
                    {new Date(quotation.validUntil).toLocaleDateString(
                      "en-US",
                      { timeZone: "UTC" }
                    )}
                  </p>
                  <p>
                    <strong>Prepared By:</strong> {quotation.preparedBy}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span className="text-lg font-bold text-gray-900">
                    ${quotation.amount.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingQuotation(quotation)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteQuotation(quotation.id)}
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
