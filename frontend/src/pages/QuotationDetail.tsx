import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Check, X, Download, Copy } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from 'react-toastify';

interface Inventory {
  _id: string;
  fixedFields: {
    productName: string;
    unitPrice: number;
    quantity: number;
    [k: string]: any;
  };
}

interface QuotationItem {
  inventoryId?: any;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  _id?: string;
}

interface Quotation {
  _id: string;
  tenantId: string;
  customerId: { _id: string; fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string } } | null;
  leadId?: any;
  quotationNumber: string;
  items: QuotationItem[];
  totalAmount: number;
  gstApplied: boolean;
  category: 'jobs' | 'leads';
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  notes?: string;
  pdfUrl?: string;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;

export default function QuotationDetail() {
  const { id } = useParams<{ id: string }>();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [showAddItemModal, setShowAddItemModal] = useState(false);

  const [itemDescription, setItemDescription] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);

  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [selectedInventoryId, setSelectedInventoryId] = useState<string>('');

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const q: Quotation = response.data.data;
        setQuotation(q);

        // PDF handling (same as before)
        if (q.pdfUrl) {
          setPdfUrl(q.pdfUrl);
        } else {
          // try to generate if not present
          try {
            const pdfResponse = await axios.post(`${API_BASE_URL}/${id}/generate-pdf`, {}, {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            setPdfUrl(pdfResponse.data.data.pdfUrl);
          } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to generate PDF');
            // no-op: pdf can be optional
            console.warn('PDF generate skipped or failed', err);
          }
        }

        try {
          const inventoryResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/inventory`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          });
          
          const invData = inventoryResponse.data.inventory ?? inventoryResponse.data.data ?? inventoryResponse.data;
          setInventory(invData);
        } catch (invErr: any) {
          toast.error(invErr.response?.data?.message || 'Failed to fetch inventory');
          console.error('Fetch inventory error:', invErr);
        }
      } catch (err: any) {
        console.error('Fetch quotation error:', err);
        toast.error(err.response?.data?.message || 'Failed to load quotation or PDF. Check server logs.');
        setError('Failed to load quotation or PDF. Check server logs.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

  const normalizeQuotationForSend = (q: Quotation) => {
    return {
      ...q,
      customerId:
        q.customerId && typeof q.customerId === 'object' ? q.customerId._id : q.customerId,
      leadId:
        q.leadId && typeof q.leadId === 'object' ? (q.leadId as any)._id : q.leadId,
      items: q.items.map((it) => ({
        description: it.description,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        total: it.total,
        inventoryId:
          it.inventoryId && typeof it.inventoryId === 'object'
            ? (it.inventoryId as any)._id
            : it.inventoryId,
      })),
    };
  };

  const handleAction = async (action: 'accept' | 'reject') => {
    if (!quotation) return;
    try {
      const newStatus = action === 'accept' ? 'accepted' : 'rejected';
      const payload = {
        ...normalizeQuotationForSend(quotation),
        status: newStatus,
        notes,
      };

      const res = await axios.put(`${API_BASE_URL}/${quotation._id}`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      setQuotation(res.data.data);
      toast.success(`Quotation ${newStatus} successfully!`);
      // redirect or update list view
      window.location.href = '/quotations';
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to process action. Check server logs.');
      console.error('Action error:', err);
      setError('Failed to process action. Check server logs.');
    }
  };

  const handleAddItem = async () => {
    if (!quotation) return;

    const newItem: QuotationItem = {
      description: itemDescription || (inventory.find(i => i._id === selectedInventoryId)?.fixedFields.productName ?? ''),
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      total: Number(quantity) * Number(unitPrice),
      inventoryId: selectedInventoryId || undefined,
    };

    const payload = {
      ...normalizeQuotationForSend(quotation),
      items: [...quotation.items.map(it => ({
        description: it.description,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        total: it.total,
        inventoryId: (it.inventoryId && typeof it.inventoryId === 'object') ? (it.inventoryId as any)._id : it.inventoryId,
      })), newItem],
    };

    try {
      const res = await axios.put(`${API_BASE_URL}/${quotation._id}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const updated: Quotation = res.data.data;
      setQuotation(updated);

      // reset modal fields
      setShowAddItemModal(false);
      setItemDescription('');
      setQuantity(1);
      setUnitPrice(0);
      setSelectedInventoryId('');
      toast.success('Item added successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add item. Check server logs.');
      console.error('Error adding item:', err);
      const msg = err?.response?.data?.message || 'Failed to add item';
      setError(msg);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!quotation) return <div className="p-4">Quotation not found.</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold mb-6">Quotation Details</h1>

      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium">Quotation Number</label>
          <Input value={quotation.quotationNumber} className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Quotation Category</label>
          <Input value={quotation.category} readOnly className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Customer</label>
          <Input
            value={
              quotation.category === 'jobs'
                ? quotation.customerId && typeof quotation.customerId === 'object'
                  ? quotation.customerId.fixedFields.name
                  : (quotation.customerId as any) ?? 'Unknown Customer'
                : quotation.leadId && typeof quotation.leadId === 'object'
                  ? quotation.leadId.fixedFields.name
                  : 'Unknown Lead'
            }
            readOnly
            className="mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Status</label>
          <Input value={quotation.status} readOnly className="mt-1" />
        </div>
      </div>

      {/* Amount & GST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium">Total Amount</label>
          <Input
            value={quotation.totalAmount?.toFixed(2) ?? '0.00'}
            readOnly
            className="mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium">GST Applied</label>
          <Input
            value={quotation.gstApplied ? 'Yes' : 'No'}
            readOnly
            className="mt-1"
          />
        </div>
      </div>

      {/* Items Table */}
      <div className='flex flex-col'>
        <label className="text-sm font-medium">Items</label>
        <Table className="mt-2">
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Unit Price (₹)</TableHead>
              <TableHead>Total (₹)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotation.items.map((item, index) => (
              <TableRow key={index} className="odd:bg-gray-50">
                <TableCell>{item.description}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
                <TableCell>{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Button className='mt-[15px] items-end' onClick={() => setShowAddItemModal(true)}>Add Item</Button>
      </div>

      {/* PDF Section */}
      {pdfUrl && (
        <div>
          <label className="text-sm font-medium">Quotation PDF</label>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" onClick={() => window.open(pdfUrl, '_blank')}>
              <Download className="h-4 w-4 mr-2" /> View/Download PDF
            </Button>
            <Button
              variant="outline"
              onClick={() => navigator.clipboard.writeText(pdfUrl)}
            >
              <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
            </Button>
          </div>
        </div>
      )}

      {/* Actions */}
      {quotation.status === 'sent' && (
        <div className="space-y-4">
          <Button
            variant="default"
            onClick={() => handleAction('accept')}
            className="flex items-center gap-2"
          >
            <Check className="h-4 w-4" /> Accept
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              onClick={() => handleAction('reject')}
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" /> Reject
            </Button>
            <Input
              placeholder="Add notes (optional)"
              className="flex-1"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      <Dialog open={showAddItemModal} onOpenChange={setShowAddItemModal}>
        <DialogContent content='min-w-[400px]'>
          <DialogHeader>
            <DialogTitle>Add Item</DialogTitle>
          </DialogHeader>
          <div className='grid grid-cols-2 gap-5'>
            <div>
              <label className="block text-sm font-medium">Description</label>
              <Select
                value={selectedInventoryId}
                onValueChange={(value) => {
                  setSelectedInventoryId(value);
                  const selected = inventory.find(inv => inv._id === value);
                  if (selected) {
                    setItemDescription(selected.fixedFields.productName);
                    setUnitPrice(selected.fixedFields.unitPrice);
                  } else {
                    // if not from inventory, allow manual description
                    setItemDescription('');
                    setUnitPrice(0);
                  }
                }}
              >
                <SelectTrigger className="w-full mt-[10px]">
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {inventory.map((inv) => (
                    <SelectItem key={inv._id} value={inv._id}>
                      {inv.fixedFields.productName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {/* allow editing description if needed */}
            </div>
            <div>
              <label className="block text-sm font-medium">Quantity</label>
              <Input
                type="number"
                placeholder='Add Quantity'
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className='mt-[10px]'
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Unit Price (₹)</label>
              <Input
                type="number"
                placeholder='Add Price'
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className='mt-[10px]'
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Total Price (₹)</label>
              <Input
                type="number"
                placeholder='Total Price'
                value={(quantity * unitPrice)?.toFixed(2)}
                readOnly
                className='mt-[10px]'
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddItem} disabled={!itemDescription || unitPrice <= 0}>Add Item</Button>
            <Button variant="outline" onClick={() => setShowAddItemModal(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}