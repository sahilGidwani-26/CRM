import {useState, useEffect, useMemo, useContext} from "react";
import {AuthContext} from "../contexts/AuthContext";
import axios from "axios";
import AmcForm from "../components/AmcForm";
import type {AMC} from "@/types/amc";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {Pencil, Trash2} from "lucide-react";
import {toast} from "react-toastify";

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/amcs`;

export default function AmcPage() {
  const {token} = useContext(AuthContext); // token: string | null
  const [amcs, setAmcs] = useState<AMC[]>([]);
  const [editingAMC, setEditingAMC] = useState<AMC | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Filters
  const [filterStatus, setFilterStatus] = useState<AMC["status"] | "All">(
    "All"
  );
  const [filterFrequency, setFilterFrequency] = useState<
    AMC["serviceFrequency"] | "All"
  >("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setGlobalError("Authentication token is missing.");
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(API_BASE_URL, {
          headers: {Authorization: `Bearer ${token}`},
        });
        console.log("=======================", res, "AMCs: ", res.data.data);
        setAmcs(res.data.data || []);
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to load AMCs");
        setGlobalError(err.response?.data?.message || "Failed to load AMCs");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleCloseForm = () => {
    setEditingAMC(null);
    setShowForm(false);
  };

  const handleDeleteAMC = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this AMC?")) return;
    if (!token) {
      alert("Authentication token is missing.");
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/${id}`, {
        headers: {Authorization: `Bearer ${token}`},
      });
      setAmcs((prev) => prev.filter((a) => a._id !== id));
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete AMC");
      alert(err.response?.data?.message || "Failed to delete AMC");
    }
  };

  const filteredAndSearchedAMCs = useMemo(() => {
    let result = amcs;
    console.log("+++++++++++++++++++++++++++", result);
    if (filterStatus !== "All")
      result = result.filter((a) => a.status === filterStatus);
    if (filterFrequency !== "All")
      result = result.filter((a) => a.serviceFrequency === filterFrequency);
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (a) =>
          a.contractNumber.toLowerCase().includes(term) ||
          a.customername.toLowerCase().includes(term)
      );
    }
    return result.sort((a, b) => {
      const statusOrder: Record<AMC["status"], number> = {
        active: 4,
        pending: 3,
        expired: 2,
        cancelled: 1,
      };
      if (statusOrder[a.status] !== statusOrder[b.status])
        return statusOrder[b.status] - statusOrder[a.status];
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

  if (loading) return <div>Loading...</div>;
  if (globalError) return <div className="text-red-500">{globalError}</div>;

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">
          Annual Maintenance Contracts (AMCs)
        </h1>
      </header>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label
            htmlFor="search"
            className={labelStyle}
          >
            Search AMCs
          </label>
          <input
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by contract number, customer..."
            className={inputStyle}
          />
        </div>
        <div className="min-w-[160px]">
          <label
            htmlFor="filterStatus"
            className={labelStyle}
          >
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
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="min-w-[160px]">
          <label
            htmlFor="filterFrequency"
            className={labelStyle}
          >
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
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="half-yearly">Half-Yearly</option>
            <option value="annually">Annually</option>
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
        <AmcForm
          token={token}
          editingAMC={editingAMC}
          onClose={handleCloseForm}
          onSave={(savedAMC: AMC) => {
            if (editingAMC) {
              setAmcs((prev) =>
                prev.map((a) => (a._id === savedAMC._id ? savedAMC : a))
              );
            } else {
              setAmcs((prev) => [savedAMC, ...prev]);
            }
            handleCloseForm();
          }}
        />
      )}

      {/* AMC List */}
      <h2 className="text-xl font-bold text-gray-800 mb-4">AMC List</h2>
      <div className="overflow-x-auto">
        {filteredAndSearchedAMCs.length === 0 ? (
          <div className="text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
            <p className="text-xl font-semibold mb-2">No AMCs found!</p>
            <p>Adjust your filters or add a new AMC.</p>
          </div>
        ) : (
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>Contract Number</TableHead>
                <TableHead>Customer Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSearchedAMCs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center text-gray-500 py-10"
                  >
                    No AMCs found! Adjust your filters or add a new AMC.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSearchedAMCs.map((amc) => (
                  <TableRow
                    key={amc._id}
                    className="hover:bg-gray-50"
                  >
                    <TableCell>{amc.contractNumber}</TableCell>
                    <TableCell>{amc.customername}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          amc.status === "active"
                            ? "bg-green-100 text-green-800"
                            : amc.status === "pending"
                            ? "bg-blue-100 text-blue-800"
                            : amc.status === "expired"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {amc.status.charAt(0).toUpperCase() +
                          amc.status.slice(1)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {amc.serviceFrequency.charAt(0).toUpperCase() +
                        amc.serviceFrequency.slice(1)}
                    </TableCell>
                    <TableCell>
                      {new Date(amc.startDate).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell>
                      {new Date(amc.endDate).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell>
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(amc.price)}
                    </TableCell>
                    <TableCell className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingAMC(amc)}
                        className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteAMC(amc._id)}
                        className="h-8 px-3 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
                      >
                        <Trash2 size={14} />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
