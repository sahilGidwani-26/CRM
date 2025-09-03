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
  pdfUrl?: string;
  poReceived?: boolean;
  name?: string; // For cases where a name field is directly on the quotation
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;

export default function QuotationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPoReceived, setIsPoReceived] = useState(false);

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const fetchedQuotation = response.data.data;
        setQuotation(fetchedQuotation);
        setIsPoReceived(fetchedQuotation.poReceived ?? false);

        // Validate and set PDF URL
        if (fetchedQuotation.pdfUrl && !fetchedQuotation.pdfUrl.startsWith('undefined')) {
          setPdfUrl(fetchedQuotation.pdfUrl);
        } else {
          // Generate PDF if not available or invalid
          const pdfResponse = await axios.post(
            `${API_BASE_URL}/${id}/generate-pdf`,
            {},
            { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
          );
          setPdfUrl(pdfResponse.data.pdfUrl);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch quotation');
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

  const handleAction = async (action: 'accept' | 'reject') => {
    if (quotation?.status === 'accepted' || quotation?.status === 'rejected') {
      setError(`Quotation is already ${quotation.status}`);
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
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to ${action} quotation`);
    }
  };

  const handleSendInvoice = async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/${id}/send-invoice`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setError(null);
      alert('Invoice sent successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send invoice');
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

  const handleUpdateQuotation = async (poReceived: boolean) => {
    if (!quotation) {
      console.error("Quotation is null, cannot update");
      return;
    }

    try {
      const payload = normalizeQuotationForUpdate(quotation, poReceived);
      await axios.put(`${import.meta.env.VITE_API_URL}/api/quotations/${quotation._id}`, payload,
        {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      console.log("Quotation updated successfully");

      const customerId = quotation.customerId?._id || quotation.customerId;
      console.log("Customer Id: ", customerId)

      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/customers/${customerId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      const customerEmail = response.data?.customer?.fixedFields?.email;
      console.log("Customer email:", customerEmail);

      await axios.post(`${import.meta.env.VITE_API_URL}/send-po-email`, {
        email: customerEmail,
        quotationNumber: quotation.quotationNumber
      });

      console.log("Email Sent");

    } catch (error) {
      console.error("Error updating quotation:", error);
    }
  };


  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!quotation) return <p>No quotation found</p>;

  // Determine the display name
  const displayName =
    quotation.name ||
    quotation.customerId?.fixedFields?.name ||
    quotation.leadId?.fixedFields?.name ||
    'Unknown';

  // Format total amount to handle floating-point precision
  const formattedTotalAmount = Number(quotation.totalAmount).toFixed(2);

  return (
    <div className="p-6 bg-white shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Quotation {quotation.quotationNumber}</h1>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-sm font-medium">Name:</label>
          <Input value={displayName} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Date:</label>
          <Input
            value={new Date(quotation.createdAt).toLocaleDateString()}
            readOnly
            className="border rounded-md p-2 mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Total Amount:</label>
          <Input
            value={formattedTotalAmount}
            readOnly
            className="border rounded-md p-2 mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium">GST Applied:</label>
          <Input
            value={quotation.gstApplied ? 'Yes' : 'No'}
            readOnly
            className="border rounded-md p-2 mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Status:</label>
          <Input value={quotation.status} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        {pdfUrl && (
          <div>
            <label className="text-sm font-medium">Quotation PDF:</label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => window.open(pdfUrl, '_blank')}
                disabled={!pdfUrl}
              >
                <Download className="h-4 w-4 mr-2" /> View/Download PDF
              </Button>
              <Button
                variant="outline"
                onClick={() => navigator.clipboard.writeText(pdfUrl)}
                disabled={!pdfUrl}
              >
                <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
              </Button>
            </div>
          </div>
        )}
        {quotation.status === 'sent' && (
          <div className="space-y-2">
            <Button
              variant="default"
              onClick={() => handleAction('accept')}
              className="flex items-center gap-2"
              disabled={quotation.status !== 'sent'}
            >
              <Check className="h-4 w-4" /> Accept
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                onClick={() => handleAction('reject')}
                className="flex items-center gap-2"
                disabled={quotation.status !== 'sent'}
              >
                <X className="h-4 w-4" /> Reject
              </Button>
              <Input
                placeholder="Add notes (optional)"
                className="border rounded-md p-2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        )}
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
      {quotation.notes && (
        <p className="text-sm text-gray-500 mt-4">{quotation.notes}</p>
      )}
      <div className='mt-[15px] flex gap-5 items-center'>
        <div className='flex items-center justify-center gap-2'>
          <label className='font-bold'>Po Received: </label>
          <Checkbox
            checked={isPoReceived}
            onCheckedChange={(checked) => {
              setIsPoReceived(!!checked);
              handleUpdateQuotation(!!checked);
            }}
          />
          {isPoReceived && (
            <Button onClick={handleSendInvoice}>Send Invoice</Button>
          )}
        </div>
      </div>
    </div>
  );
}