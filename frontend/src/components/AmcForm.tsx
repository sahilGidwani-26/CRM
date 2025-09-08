import { useState, useEffect } from "react";
import axios from "axios";
import type { AMC } from "@/types/amc";
import { toast } from "react-toastify";

interface AmcFormProps {
  token: string | null; // Allow null
  editingAMC: AMC | null;
  onClose: () => void;
  onSave: (amc: AMC) => void;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/amcs`;

export default function AmcForm({ token, editingAMC, onClose, onSave }: AmcFormProps) {
  const [contractNumber, setContractNumber] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [customers, setCustomers] = useState<any[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<AMC["status"]>("active");
  const [serviceFrequency, setServiceFrequency] = useState<AMC["serviceFrequency"]>("annually");
  const [price, setPrice] = useState<string>("");
  const [details, setDetails] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Load customers list
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/customers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Customers API Response:", res.data);
        setCustomers(res.data.customers || []); // ✅ correct key
      } catch (err) {
        toast.error("Failed to load customers");
      }
    };

    if (token) fetchCustomers();
  }, [token]);

  // When editing
  useEffect(() => {
    if (editingAMC) {
      setContractNumber(editingAMC.contractNumber);
      setCustomerId(editingAMC.customerId || "");
      setStartDate(editingAMC.startDate.split("T")[0]);
      setEndDate(editingAMC.endDate.split("T")[0]);
      setStatus(editingAMC.status);
      setServiceFrequency(editingAMC.serviceFrequency);
      setPrice(editingAMC.price.toString());
      setDetails(editingAMC.details || "");
    } else {
      setContractNumber("");
      setCustomerId("");
      setStartDate("");
      setEndDate("");
      setStatus("active");
      setServiceFrequency("annually");
      setPrice("");
      setDetails("");
    }
    setFormError(null);
  }, [editingAMC]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!token) {
      toast.info("Authentication token is missing.");
      setFormError("Authentication token is missing.");
      return;
    }

    if (!customerId || !startDate || !endDate || !price.trim()) {
      toast.info("All required fields must be filled.");
      setFormError("All required fields must be filled.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      toast.info("End Date must be after Start Date.");
      setFormError("End Date must be after Start Date.");
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.info("Price must be a positive number.");
      setFormError("Price must be a positive number.");
      return;
    }

    const amcData: any = {
      _id: editingAMC?._id || "",
      customerId,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      status,
      serviceFrequency,
      price: priceNum,
      details: details.trim() || undefined,
      createdAt: editingAMC ? editingAMC.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customername: ""
    };

    if (!editingAMC) {
      amcData.contractNumber = contractNumber;
      amcData.createdAt = new Date().toISOString();
    }


    try {
      setSaving(true);
      let response;
      if (editingAMC) {
        response = await axios.put(`${API_BASE_URL}/${editingAMC._id}`, amcData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        response = await axios.post(API_BASE_URL, amcData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      onSave(response.data.amc);
      toast.success("AMC saved successfully.");
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to save AMC");
      toast.error(err.response?.data?.message || "Failed to save AMC");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";
  const primaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 bg-gray-900 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-200 text-gray-800 hover:bg-gray-300";

  return (
    <div className="overflow-y-auto fixed inset-0 z-50 flex justify-center items-center w-full h-full bg-gray-900/10">
      <div className="relative p-4 w-full max-w-2xl max-h-full">
        <div className="relative bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-xl font-semibold text-gray-900">
              {editingAMC ? "Edit AMC" : "Add AMC"}
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:bg-gray-200 rounded-lg w-8 h-8 flex justify-center items-center">
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4">
            {formError && <p className="text-red-500 mb-2">{formError}</p>}
            <div className="grid gap-6 mb-4 md:grid-cols-2">
              <div>
                <label className={labelStyle}>Contract Number</label>
                <input
                  type="text"
                  value={contractNumber || "AMC"}
                  disabled
                  readOnly
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>Customer *</label>
                <select
                  value={customerId}
                  onChange={e => setCustomerId(e.target.value)}
                  className={inputStyle}
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.fixedFields?.name || "Unnamed Customer"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelStyle}>Start Date *</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputStyle} />
              </div>
              <div>
                <label className={labelStyle}>End Date *</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inputStyle} />
              </div>
              <div>
                <label className={labelStyle}>Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as AMC["status"])} className={inputStyle}>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="expired">Expired</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className={labelStyle}>Service Frequency</label>
                <select value={serviceFrequency} onChange={e => setServiceFrequency(e.target.value as AMC["serviceFrequency"])} className={inputStyle}>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="half-yearly">Half-Yearly</option>
                  <option value="annually">Annually</option>
                </select>
              </div>
              <div>
                <label className={labelStyle}>Price *</label>
                <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className={inputStyle} />
              </div>
              <div>
                <label className={labelStyle}>Details</label>
                <input
                  type="text"
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  className={inputStyle}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className={secondaryButton}>Cancel</button>
              <button type="submit" className={primaryButton} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
