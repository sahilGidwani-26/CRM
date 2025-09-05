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
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'react-toastify';

interface Quotation {
  _id: string;
  tenantId: string;
  customerId?: { _id: string; fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string } };
  leadId?: { _id: string; fixedFields: { name: string; email: string; phone?: string; status?: string; leadType?: string; leadSource?: string } };
  quotationNumber: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  totalAmount: number;
  gstApplied: boolean;
  category: 'jobs' | 'leads';
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  notes?: string;
  pdfUrl?: string; // quotation PDF
  poReceived?: boolean;
  isInvoiceSent?: boolean;
  name?: string;
}

interface Invoice {
  tenantId: string;
  customerId: string;
  quotationId: string;
  items: {
    inventoryId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  totalAmount: number;
  gstApplied?: boolean;
  status?: "Paid" | "Unpaid" | "Partial";
  notes?: string;
  paymentTerms?: string;
  dueDate?: Date;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;

export default function QuotationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPoReceived, setIsPoReceived] = useState(false);
  const [isInvoiceSent, setIsInvoiceSent] = useState(false);

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const fetchedQuotation = response.data.data;
        setQuotation(fetchedQuotation);
        setIsPoReceived(fetchedQuotation.poReceived ?? false);
        setIsInvoiceSent(fetchedQuotation.isInvoiceSent ?? false);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to fetch quotation');
        setError(err.response?.data?.message || 'Failed to fetch quotation');
      } finally {
        setLoading(false);
      }
    };
    fetchQuotation();
  }, [id]);

  const handleAction = async (action: 'accept' | 'reject') => {
    if (!quotation || quotation.status === 'accepted' || quotation.status === 'rejected') {
      setError(`Quotation is already ${quotation?.status}`);
      return;
    }
    try {
      const response = await axios.put(
        `${API_BASE_URL}/${id}/status`,
        { status: action, notes },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setQuotation(response.data.quotation);
      setNotes('');
      setError(null);
      toast.success(`Quotation ${action}ed successfully.`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || `Failed to ${action} quotation`);
      setError(err.response?.data?.message || `Failed to ${action} quotation`);
    }
  };

  const normalizeQuotationForUpdate = (quotation: any, poReceived: boolean) => {
    const payload: any = {
      ...quotation,
      items: quotation.items.map((item: any) => ({
        _id: item._id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
        inventoryId: item.inventoryId?._id || item.inventoryId || undefined,
      })),
      poReceived,
    };
    if (quotation.category === 'jobs') {
      payload.customerId = quotation.customerId?._id || quotation.customerId;
      delete payload.leadId;
    } else if (quotation.category === 'leads') {
      payload.leadId = quotation.leadId?._id || quotation.leadId;
      delete payload.customerId;
    }
    return payload;
  };

  function quotationToInvoicePayload(quotation: any): any {
    return {
      tenantId: quotation.tenantId,
      customerId: quotation.customerId?._id || null,
      leadId: quotation.leadId?._id || null,
      quotationId: quotation._id,
      items: quotation.items.map((item: any) => ({
        inventoryId: item.inventoryId?._id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
      })),
      totalAmount: quotation.totalAmount,
      gstApplied: quotation.gstApplied,
      status: "Unpaid",
      notes: quotation.notes || "",
      paymentTerms: "Due in 15 days"
    };
  }

  const handleSendInvoice = async () => {
    if (!quotation) return;
    try {
      const payload: Invoice = quotationToInvoicePayload(quotation);
      console.log(payload);
      console.log("Invoice Payload:", JSON.stringify(payload, null, 2));
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/invoices/send-invoice`,
        payload,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      setQuotation(prev => prev ? { ...prev, invoicePdfUrl: response.data.data.pdfUrl } : prev);

      setIsInvoiceSent(isInvoiceSent);
      console.log("Invoice URL: ", response.data.data.pdfUrl);
      
      // alert('Invoice sent successfully');
      toast("Invoice sent successfully");

    } catch (err: any) {
      if (err.response) {
        console.log(error)
      }
      // setError(err.response?.data?.message || 'Failed to send invoice');
    }
  };

  const handleUpdateQuotation = async (poReceived: boolean) => {
    if (!quotation) return;
    try {
      const payload = normalizeQuotationForUpdate(quotation, poReceived);
      await axios.put(`${API_BASE_URL}/${quotation._id}`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setIsPoReceived(poReceived);
    } catch (err) {
      console.error('Error updating quotation:', err);
      //      setError(null);
      //      toast.success('Invoice sent successfully');
      //    } catch (err: any) {
      //      setError(err.response?.data?.message || 'Failed to send invoice');
      //     toast.error(err.response?.data?.message || 'Failed to send invoice');

    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!quotation) return <p>No quotation found</p>;

  const pdfToShow = quotation.pdfUrl;

  const displayName =
    quotation.name ||
    quotation.customerId?.fixedFields?.name ||
    quotation.leadId?.fixedFields?.name ||
    'Unknown';
  const formattedTotalAmount = Number(quotation.totalAmount).toFixed(2);

  return (
    <div className="p-6 bg-white shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Quotation {quotation.quotationNumber}</h1>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div><label className="text-sm font-medium">Name:</label><Input value={displayName} readOnly className="border rounded-md p-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Date:</label><Input value={new Date(quotation.createdAt).toLocaleDateString()} readOnly className="border rounded-md p-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Total Amount:</label><Input value={formattedTotalAmount} readOnly className="border rounded-md p-2 mt-1" /></div>
        <div><label className="text-sm font-medium">GST Applied:</label><Input value={quotation.gstApplied ? 'Yes' : 'No'} readOnly className="border rounded-md p-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Status:</label><Input value={quotation.status} readOnly className="border rounded-md p-2 mt-1" /></div>
        {/* {quotation.status === 'sent' && (
          <div className="space-y-2">
            <Button variant="default" onClick={() => handleAction('accept')} className="flex items-center gap-2" disabled={quotation.status !== 'sent'}>
              <Check className="h-4 w-4" /> Accept
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="destructive" onClick={() => handleAction('reject')} className="flex items-center gap-2" disabled={quotation.status !== 'sent'}>
                <X className="h-4 w-4" /> Reject
              </Button>
              <Input placeholder="Add notes (optional)" className="border rounded-md p-2" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
        )} */}
      </div>
      <h2 className="text-xl font-bold mb-2">Items</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Description</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Unit Price</TableHead>
            <TableHead>Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quotation.items.map((item, index) => (
            <TableRow key={index}>
              <TableCell>{item.description}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{Number(item.unitPrice).toFixed(2)}</TableCell>
              <TableCell>{Number(item.total).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {quotation.notes && <p className="text-sm text-gray-500 mt-4">{quotation.notes}</p>}
      <div className='mt-[15px] flex gap-5 items-center'>
        <div className='flex items-center justify-center gap-2'>
          <label className='font-bold'>PO Received: </label>
          <Checkbox checked={isPoReceived} onCheckedChange={(checked) => { setIsPoReceived(!!checked); handleUpdateQuotation(!!checked); }} />
          {isPoReceived && <Button disabled={isInvoiceSent} onClick={handleSendInvoice}>{isInvoiceSent ? 'Invoice Sent' : 'Send Invoice'}</Button>}
        </div>
      </div>
      {pdfToShow && (
          <div className='mt-[20px]'>
            <label className="text-sm font-medium">Quotation</label>
            <div className="flex gap-2 mt-[10px]">
              <Button variant="outline" onClick={() => window.open(pdfToShow, '_blank')}>
                <Download className="h-4 w-4 mr-2" /> View/Download PDF
              </Button>
              <Button variant="outline" onClick={() => navigator.clipboard.writeText(pdfToShow)}>
                <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
              </Button>
            </div>
          </div>
        )}
    </div>
  );
}