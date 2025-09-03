// src/pages/ExpensesPage.tsx
import { AuthContext } from "@/contexts/AuthContext";
import { useState, useCallback, useMemo, useEffect, useContext } from "react"

// Define the Expense interface
interface Expense {
  _id: string;
  date: string;
//import { useState, useCallback, useMemo, useEffect } from "react";
//import { useContext } from "react";
//import { AuthContext } from "../contexts/AuthContext";

// Define the Expense interface
//interface Expense {
//  id: string;
//  name: string;

  category: string;
  description?: string;
  amount: number;
  paymentType: 'cash' | 'card' | 'bank' | 'other';
  expenseDate: string;
  paidBy?: string;
  status?: "Pending" | "Approved" | "Reimbursed" | "Rejected" | "Paid";
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/expenses`;

export default function ExpensesPage() {
  const { token } = useContext(AuthContext);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterCategory, setFilterCategory] = useState<string | "All">("All");
  const [filterStatus, setFilterStatus] = useState<Expense["status"] | "All">(
    "All"
  );
  const [filterPaidBy, setFilterPaidBy] = useState<string | "All">("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [expensePaymentType, setExpensePaymentType] = useState("cash");
  const [expenseDate, setExpenseDate] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");
  const [expenseAmount, setExpenseAmount] = useState<string>("");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [expensePaidBy, setExpensePaidBy] = useState("");
  const [expenseStatus, setExpenseStatus] =
    useState<Expense["status"]>("Pending");
  const [expenseNotes, setExpenseNotes] = useState("");

  const mockCategories = [
    "Travel",
    "Office Supplies",
    "Software",
    "Meals & Entertainment",
    "Utilities",
    "Marketing",
    "Other",
  ];
  const mockPaidByOptions = [
    "Company",
    "Clark Kent",
    "Lois Lane",
    "Bruce Wayne",
  ];

  // Fetch expenses on mount
  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch expenses");
        const data: Expense[] = await response.json();
        setExpenses(data);
      } catch (error) {
        console.error("Error fetching expenses:", error);
      }
    };
    fetchExpenses();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingExpense) {
    setExpenseDate(editingExpense.expenseDate ?? "");
      setExpenseCategory(editingExpense.category);
      setExpenseAmount(editingExpense.amount.toString());
    setExpenseDescription(editingExpense.description ?? "");
    setExpensePaidBy(editingExpense.paidBy ?? "");
    setExpenseStatus(editingExpense.status ?? "Pending");
      setExpenseNotes(editingExpense.notes || "");
      setShowForm(true);
    } else {
      setExpenseDate("");
      setExpenseCategory("");
      setExpenseAmount("");
      setExpenseDescription("");
      setExpensePaidBy("");
      setExpenseStatus("Pending");
      setExpenseNotes("");
    }
  }, [editingExpense]);

  const handleCloseForm = () => {
    setEditingExpense(null);
    setShowForm(false);
  };

  const handleSubmitExpense = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !expenseDate.trim() ||
        !expenseCategory.trim() ||
        !expenseAmount.trim() ||
        !expenseDescription.trim() ||
        !expensePaidBy.trim()
      ) {
        alert("Date, Category, Amount, Description, and Paid By are required.");
        return;
      }
      const amountNum = parseFloat(expenseAmount);
      if (isNaN(amountNum) || amountNum <= 0) {
        alert("Amount must be a positive number.");
        return;
      }

      const expenseData = {
        name: expenseDescription, // Use description as name for now
        category: expenseCategory,
        amount: amountNum,
        description: expenseDescription,
        paymentType: expensePaymentType,
        expenseDate: new Date(expenseDate), // Ensure valid date
        paidBy: expensePaidBy,
        status: expenseStatus,
        notes: expenseNotes,
      };

      try {
        const url = editingExpense
          ? `${API_BASE_URL}/${editingExpense._id}`
          : API_BASE_URL;
        const method = editingExpense ? "PUT" : "POST";
        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(expenseData),
        });
        if (!response.ok) throw new Error("Failed to save expense");

        const data = await response.json();
        const savedExpense: Expense = data.result;

        // const responseData = await response.json();
        // const savedExpense: Expense = responseData.result;
        
        if (editingExpense) {
          setExpenses((prev) => 
            prev.map((exp) => (exp._id === savedExpense._id ? savedExpense : exp))
          );
        } else {
          setExpenses((prev) => [savedExpense, ...prev]);
        }
  // Reset form fields to default values
  setExpenseDate("");
  setExpenseCategory("");
  setExpenseAmount("");
  setExpenseDescription("");
  setExpensePaidBy("");
  setExpenseStatus("Pending");
  setExpenseNotes("");
  setExpensePaymentType("cash");
  handleCloseForm();
      } catch (error) {
        console.error("Error saving expense:", error);
        alert("Failed to save expense.");
      }
    },
    [
      editingExpense,
      expenseDate,
      expenseCategory,
      expenseAmount,
      expenseDescription,
      expensePaidBy,
      expenseStatus,
      expenseNotes,
    ]
  );

  const handleDeleteExpense = useCallback(
    async (id: string) => {
      if (
        window.confirm("Are you sure you want to delete this expense record?")
      ) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          });
          if (!response.ok) throw new Error("Failed to delete");
          setExpenses((prev) => prev.filter((exp) => exp._id !== id));
          if (editingExpense?._id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting expense:", error);
          alert("Failed to delete expense.");
        }
      }
    },
    [editingExpense]
  );

  const filteredAndSearchedExpenses = useMemo(() => {
    let result = expenses;

    if (filterCategory !== "All") {
      result = result.filter((exp) => exp.category === filterCategory);
    }
    if (filterStatus !== "All") {
      result = result.filter((exp) => exp.status === filterStatus);
    }
    if (filterPaidBy !== "All") {
      result = result.filter((exp) => exp.paidBy === filterPaidBy);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (exp) =>
          (exp.description ?? "").toLowerCase().includes(lowerCaseSearchTerm) ||
          exp.category.toLowerCase().includes(lowerCaseSearchTerm) ||
          (exp.paidBy ?? "").toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      const dateA = new Date(a.expenseDate ?? "").getTime();
      const dateB = new Date(b.expenseDate ?? "").getTime();
      if (dateA !== dateB) return dateB - dateA;

      const statusOrder: Record<string, number> = {
        Pending: 5,
        Approved: 4,
        Reimbursed: 3,
        Paid: 2,
        Rejected: 1,
      };
      const statusA = a.status ?? "Pending";
      const statusB = b.status ?? "Pending";
      if (statusOrder[statusA] !== statusOrder[statusB]) {
        return statusOrder[statusB] - statusOrder[statusA];
      }
      return b.amount - a.amount;
    });
  }, [expenses, filterCategory, filterStatus, filterPaidBy, searchTerm]);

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
        <h1 className="text-2xl font-bold text-gray-800">Expenses</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Expenses
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search description, category..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterCategory" className={labelStyle}>
              Category
            </label>
            <select
              id="filterCategory"
              value={filterCategory}
              onChange={(e) =>
                setFilterCategory(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Categories</option>
              {mockCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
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
                setFilterStatus(e.target.value as Expense["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Reimbursed">Reimbursed</option>
              <option value="Rejected">Rejected</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterPaidBy" className={labelStyle}>
              Paid By
            </label>
            <select
              id="filterPaidBy"
              value={filterPaidBy}
              onChange={(e) =>
                setFilterPaidBy(e.target.value as string | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Payers</option>
              {mockPaidByOptions.map((payer) => (
                <option key={payer} value={payer}>
                  {payer}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterCategory("All");
                setFilterStatus("All");
                setFilterPaidBy("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingExpense(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Expense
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
                    {editingExpense ? "Edit Expense" : "Add Expense"}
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
                <form onSubmit={handleSubmitExpense} className="p-4 md:p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="expensePaymentType" className={labelStyle}>
                        Payment Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="expensePaymentType"
                        value={expensePaymentType}
                        onChange={(e) => setExpensePaymentType(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="cash">Cash</option>
                        <option value="card">Card</option>
                        <option value="bank">Bank</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="expenseDate" className={labelStyle}>
                        Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="expenseDate"
                        value={expenseDate}
                        onChange={(e) => setExpenseDate(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="expenseCategory" className={labelStyle}>
                        Category <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="expenseCategory"
                        value={expenseCategory}
                        onChange={(e) => setExpenseCategory(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Category</option>
                        {mockCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="expenseAmount" className={labelStyle}>
                        Amount ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="expenseAmount"
                        value={expenseAmount}
                        onChange={(e) => setExpenseAmount(e.target.value)}
                        placeholder="e.g., 50.00"
                        className={inputStyle}
                        step="0.01"
                        required
                        min="0"
                      />
                    </div>
                    <div>
                      <label htmlFor="expensePaidBy" className={labelStyle}>
                        Paid By <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="expensePaidBy"
                        value={expensePaidBy}
                        onChange={(e) => setExpensePaidBy(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Payer</option>
                        {mockPaidByOptions.map((payer) => (
                          <option key={payer} value={payer}>
                            {payer}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label
                        htmlFor="expenseDescription"
                        className={labelStyle}
                      >
                        Description <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="expenseDescription"
                        value={expenseDescription}
                        onChange={(e) => setExpenseDescription(e.target.value)}
                        placeholder="Brief description of the expense..."
                        className={`${inputStyle} min-h-[60px]`}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="expenseStatus" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="expenseStatus"
                        value={expenseStatus}
                        onChange={(e) =>
                          setExpenseStatus(e.target.value as Expense["status"])
                        }
                        className={inputStyle}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Reimbursed">Reimbursed</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="expenseNotes" className={labelStyle}>
                        Notes
                      </label>
                      <textarea
                        id="expenseNotes"
                        value={expenseNotes}
                        onChange={(e) => setExpenseNotes(e.target.value)}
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
                      {editingExpense ? "Update Expense" : "Add Expense"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        {/* Expenses Table */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Expense List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedExpenses.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No expenses found!</p>
              <p>Adjust your filters or add a new expense.</p>
            </div>
          ) : (
            filteredAndSearchedExpenses.map((expense) => (
              <div
                key={expense._id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${editingExpense?._id === expense._id
                    ? "ring-2 ring-gray-900"
                    : ""
                  }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {expense.description}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${expense.status === "Pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : expense.status === "Approved"
                          ? "bg-blue-100 text-blue-800"
                          : expense.status === "Reimbursed" ||
                            expense.status === "Paid"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                      }`}
                  >
                    {expense.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  Category: <strong>{expense.category}</strong>
                </p>
                <div className="text-xs text-gray-500 mb-4 flex-grow">
                  <p>Paid By: {expense.paidBy ?? expense.paymentType}</p>
                  <p>
                    Date:{" "}
                    {expense.expenseDate
                      ? new Date(expense.expenseDate).toLocaleDateString("en-US", { timeZone: "UTC" })
                      : "-"}
                  </p>
                  {expense.notes && (
                    <p className="mt-2 text-xs italic">
                      Notes: {expense.notes}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span className="text-lg font-bold text-gray-900">
                    ${expense.amount.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingExpense(expense)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteExpense(expense._id)}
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
