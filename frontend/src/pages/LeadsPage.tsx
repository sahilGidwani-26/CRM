// src/pages/LeadsPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Lead interface
interface Lead {
  id: string;
  contactName: string;
  company: string;
  email?: string;
  phone?: string;
  source: "Website" | "Referral" | "Cold Call" | "Event" | "Other";
  value: number; // Potential deal value
  status: "New" | "Contacted" | "Qualified" | "Disqualified" | "Converted";
  owner: string; // Employee who owns this lead (can be linked to employee ID later)
  notes?: string;
  createdAt: string;
}

const API_BASE_URL = "http://localhost:5000/api/leads";

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Filter and Search States
  const [filterStatus, setFilterStatus] = useState<Lead["status"] | "All">(
    "All"
  );
  const [filterSource, setFilterSource] = useState<Lead["source"] | "All">(
    "All"
  );
  const [filterOwner, setFilterOwner] = useState<string | "All">("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Form States
  const [leadContactName, setLeadContactName] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadSource, setLeadSource] = useState<Lead["source"]>("Website");
  const [leadValue, setLeadValue] = useState<string>(""); // Use string for input, convert to number
  const [leadStatus, setLeadStatus] = useState<Lead["status"]>("New");
  const [leadOwner, setLeadOwner] = useState("");
  const [leadNotes, setLeadNotes] = useState("");

  // Mock lists for dropdowns (ideally fetched from backend /api/employees and other settings)
  const mockSources = [
    "Website",
    "Referral",
    "Cold Call",
    "Event",
    "Partner",
    "Social Media",
    "Other",
  ];
  // Reusing employee names from the backend for 'owner'
  const mockOwners = ["Clark Kent", "Lois Lane", "Bruce Wayne", "Diana Prince"];

  // Fetch leads on mount
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error("Failed to fetch leads");
        const data: Lead[] = await response.json();
        setLeads(data);
      } catch (error) {
        console.error("Error fetching leads:", error);
      }
    };
    fetchLeads();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (editingLead) {
      setLeadContactName(editingLead.contactName);
      setLeadCompany(editingLead.company);
      setLeadEmail(editingLead.email || "");
      setLeadPhone(editingLead.phone || "");
      setLeadSource(editingLead.source);
      setLeadValue(editingLead.value.toString());
      setLeadStatus(editingLead.status);
      setLeadOwner(editingLead.owner);
      setLeadNotes(editingLead.notes || "");
      setShowForm(true);
    } else {
      // Reset form
      setLeadContactName("");
      setLeadCompany("");
      setLeadEmail("");
      setLeadPhone("");
      setLeadSource("Website");
      setLeadValue("");
      setLeadStatus("New");
      setLeadOwner("");
      setLeadNotes("");
    }
  }, [editingLead]);

  const handleCloseForm = () => {
    setEditingLead(null);
    setShowForm(false);
  };

  const handleSubmitLead = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !leadContactName.trim() ||
        !leadCompany.trim() ||
        !leadOwner.trim() ||
        !leadValue.trim()
      ) {
        alert("Contact Name, Company, Owner, and Value are required.");
        return;
      }

      const valueNum = parseFloat(leadValue);
      if (isNaN(valueNum) || valueNum < 0) {
        alert("Value must be a non-negative number.");
        return;
      }

      const leadData = {
        contactName: leadContactName,
        company: leadCompany,
        email: leadEmail,
        phone: leadPhone,
        source: leadSource,
        value: valueNum,
        status: leadStatus,
        owner: leadOwner,
        notes: leadNotes,
      };

      try {
        const url = editingLead
          ? `${API_BASE_URL}/${editingLead.id}`
          : API_BASE_URL;
        const method = editingLead ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leadData),
        });

        if (!response.ok) throw new Error("Failed to save lead");
        const savedLead: Lead = await response.json();

        if (editingLead) {
          setLeads((prev) =>
            prev.map((l) => (l.id === savedLead.id ? savedLead : l))
          );
        } else {
          setLeads((prev) => [savedLead, ...prev]);
        }
        handleCloseForm();
      } catch (error) {
        console.error("Error saving lead:", error);
        alert("Failed to save lead.");
      }
    },
    [
      editingLead,
      leadContactName,
      leadCompany,
      leadEmail,
      leadPhone,
      leadSource,
      leadValue,
      leadStatus,
      leadOwner,
      leadNotes,
    ]
  );

  const handleDeleteLead = useCallback(
    async (id: string) => {
      if (window.confirm("Are you sure you want to delete this lead?")) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to delete");
          setLeads((prev) => prev.filter((l) => l.id !== id));
          if (editingLead?.id === id) {
            handleCloseForm();
          }
        } catch (error) {
          console.error("Error deleting lead:", error);
          alert("Failed to delete lead.");
        }
      }
    },
    [editingLead]
  );

  const filteredAndSearchedLeads = useMemo(() => {
    let result = leads;

    // 1. Apply status filter
    if (filterStatus !== "All") {
      result = result.filter((lead) => lead.status === filterStatus);
    }

    // 2. Apply source filter
    if (filterSource !== "All") {
      result = result.filter((lead) => lead.source === filterSource);
    }

    // 3. Apply owner filter
    if (filterOwner !== "All") {
      result = result.filter((lead) => lead.owner === filterOwner);
    }

    // 4. Apply search term
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (lead) =>
          lead.contactName.toLowerCase().includes(lowerCaseSearchTerm) ||
          lead.company.toLowerCase().includes(lowerCaseSearchTerm) ||
          lead.email?.toLowerCase().includes(lowerCaseSearchTerm) ||
          lead.phone?.toLowerCase().includes(lowerCaseSearchTerm) ||
          lead.notes?.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    // 5. Sort the leads:
    //    a. By Status (New > Contacted > Qualified > Converted > Disqualified)
    //    b. By Value (descending - higher value leads first)
    //    c. By Creation Date (newest first)
    return result.sort((a, b) => {
      const statusOrder = {
        New: 5,
        Contacted: 4,
        Qualified: 3,
        Converted: 2,
        Disqualified: 1,
      };
      const statusA = statusOrder[a.status];
      const statusB = statusOrder[b.status];
      if (statusA !== statusB) return statusB - statusA;

      if (a.value !== b.value) return b.value - a.value; // Descending value

      const createdA = new Date(a.createdAt).getTime();
      const createdB = new Date(b.createdAt).getTime();
      return createdB - createdA; // Descending creation date
    });
  }, [leads, filterStatus, filterSource, filterOwner, searchTerm]);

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
        <h1 className="text-2xl font-bold text-gray-800">Leads Management</h1>
      </header>
      <div className="max-w-full mx-auto">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Leads
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, company, email..."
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
                setFilterStatus(e.target.value as Lead["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Converted">Converted</option>
              <option value="Disqualified">Disqualified</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterSource" className={labelStyle}>
              Source
            </label>
            <select
              id="filterSource"
              value={filterSource}
              onChange={(e) =>
                setFilterSource(e.target.value as Lead["source"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Sources</option>
              {mockSources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterOwner" className={labelStyle}>
              Owner
            </label>
            <select
              id="filterOwner"
              value={filterOwner}
              onChange={(e) => setFilterOwner(e.target.value as string | "All")}
              className={inputStyle}
            >
              <option value="All">All Owners</option>
              {mockOwners.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("All");
                setFilterSource("All");
                setFilterOwner("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingLead(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Lead
            </button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div
            id="authentication-modal"
            tabIndex={-1}
            aria-hidden="true"
            className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10"
          >
            <div className="relative p-4 w-full max-w-3xl max-h-full">
              {/* Modal content */}
              <div className="relative bg-white rounded-lg shadow-sm">
                {/* Modal header */}
                <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t border-gray-200">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {editingLead ? "Edit Lead" : "Add Lead"}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="end-2.5 text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                    data-modal-hide="authentication-modal"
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
                <div className="p-4 md:p-5">
                  <form
                    onSubmit={handleSubmitLead}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div>
                      <label htmlFor="leadContactName" className={labelStyle}>
                        Contact Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="leadContactName"
                        value={leadContactName}
                        onChange={(e) => setLeadContactName(e.target.value)}
                        placeholder="e.g., John Smith"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="leadCompany" className={labelStyle}>
                        Company <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="leadCompany"
                        value={leadCompany}
                        onChange={(e) => setLeadCompany(e.target.value)}
                        placeholder="e.g., ABC Solutions"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="leadEmail" className={labelStyle}>
                        Email
                      </label>
                      <input
                        type="email"
                        id="leadEmail"
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        placeholder="e.g., john.smith@example.com"
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="leadPhone" className={labelStyle}>
                        Phone
                      </label>
                      <input
                        type="tel"
                        id="leadPhone"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder="e.g., 555-123-4567"
                        className={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="leadSource" className={labelStyle}>
                        Source <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="leadSource"
                        value={leadSource}
                        onChange={(e) =>
                          setLeadSource(e.target.value as Lead["source"])
                        }
                        className={inputStyle}
                        required
                      >
                        {mockSources.map((source) => (
                          <option key={source} value={source}>
                            {source}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="leadValue" className={labelStyle}>
                        Potential Value ($)
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="leadValue"
                        value={leadValue}
                        onChange={(e) => setLeadValue(e.target.value)}
                        placeholder="e.g., 10000"
                        className={inputStyle}
                        step="0.01"
                        required
                        min="0"
                      />
                    </div>
                    <div>
                      <label htmlFor="leadStatus" className={labelStyle}>
                        Status
                      </label>
                      <select
                        id="leadStatus"
                        value={leadStatus}
                        onChange={(e) =>
                          setLeadStatus(e.target.value as Lead["status"])
                        }
                        className={inputStyle}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Qualified">Qualified</option>
                        <option value="Converted">Converted</option>
                        <option value="Disqualified">Disqualified</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="leadOwner" className={labelStyle}>
                        Owner <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="leadOwner"
                        value={leadOwner}
                        onChange={(e) => setLeadOwner(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        <option value="">Select Owner</option>
                        {mockOwners.map((owner) => (
                          <option key={owner} value={owner}>
                            {owner}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="leadNotes" className={labelStyle}>
                        Notes
                      </label>
                      <textarea
                        id="leadNotes"
                        value={leadNotes}
                        onChange={(e) => setLeadNotes(e.target.value)}
                        placeholder="Any additional notes about the lead..."
                        className={`${inputStyle} min-h-[80px]`}
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                      <button type="submit" className={primaryButton}>
                        {editingLead ? "Update Lead" : "Add Lead"}
                      </button>

                      <button
                        type="button"
                        onClick={handleCloseForm}
                        className={secondaryButton}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Lead List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedLeads.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No leads found!</p>
              <p>Adjust your filters or add a new lead.</p>
            </div>
          ) : (
            filteredAndSearchedLeads.map((lead) => (
              <div
                key={lead.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingLead?.id === lead.id ? "ring-2 ring-gray-900" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {lead.contactName}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      lead.status === "New"
                        ? "bg-purple-100 text-purple-800"
                        : lead.status === "Contacted"
                        ? "bg-blue-100 text-blue-800"
                        : lead.status === "Qualified"
                        ? "bg-green-100 text-green-800"
                        : lead.status === "Converted"
                        ? "bg-teal-100 text-teal-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  Company: <strong>{lead.company}</strong>
                </p>
                <div className="text-xs text-gray-500 mb-4 flex-grow">
                  {lead.email && <p>Email: {lead.email}</p>}
                  {lead.phone && <p>Phone: {lead.phone}</p>}
                  <p>Source: {lead.source}</p>
                  <p>Owner: {lead.owner}</p>
                  {lead.notes && (
                    <p className="mt-2 text-xs italic">Notes: {lead.notes}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <span className="text-lg font-bold text-gray-900">
                    ${lead.value.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingLead(lead)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteLead(lead.id)}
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
