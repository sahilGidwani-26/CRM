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

interface Quotation {
  _id: string;
  tenantId: string;
  customerId: { _id: string; fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string } };
  leadId: string | { _id: string; fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string } };
  quotationNumber: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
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

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`,
          { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
        );
        setQuotation(response.data.data);
        if (response.data.data.pdfUrl) {
          setPdfUrl(response.data.data.pdfUrl);
        } else {
          // Fetch PDF if not already generated
          const pdfResponse = await axios.post(`${API_BASE_URL}/${id}/generate-pdf`,
            {},
            { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
          );
          console.log('QuotationDetail PDF response:', pdfResponse.data);
          setPdfUrl(pdfResponse.data.data.pdfUrl);
        }
      } catch (err: any) {
        console.error('Fetch quotation error:', err);
        setError('Failed to load quotation or PDF. Check server logs.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuotation();
  }, [id]);

  // const handleAction = async (action: 'accepted' | 'rejected') => {
  //   if (!quotation) return;
  //   try {
  //     await axios.put(
  //       `${API_BASE_URL}/${id}/status`,
  //       { status: action, notes }
  //     );
  //     alert(`Quotation ${action} successfully!`);
  //     setQuotation({ ...quotation, status: action, notes });
  //   } catch (err: any) {
  //     console.error('Action error:', err);
  //     setError('Failed to process action. Check server logs.');
  //   }
  // };


  const handleAction = async (action: 'accept' | 'reject') => {
    if (!quotation) return;
    try {
      const newStatus = action === 'accept' ? 'accepted' : 'rejected';
      await axios.put(
        `${API_BASE_URL}/${id}`,
        {
          ...quotation,
          status: newStatus,
          notes,
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      alert(`Quotation ${newStatus}ed successfully!`);
      window.location.href = '/quotations';
    } catch (err: any) {
      setError('Failed to process action.');
      console.error(err);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!quotation) return <div className="p-4">Quotation not found.</div>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Quotation Details</h1>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Quotation Number:</label>


          <Input value={quotation.quotationNumber} className="border rounded-md p-2 mt-1" />

          <label className="text-sm font-medium">Quotation Category:</label>
          <Input value={quotation.category} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Customer:</label>
          {/* <Input value={quotation.customerId.fixedFields.name} readOnly className="border rounded-md p-2 mt-1" /> */}
           <Input
            value={
              quotation.category === 'jobs'
                ? typeof quotation.customerId === 'object' && quotation.customerId
                  ? quotation.customerId.fixedFields.name
                  : 'Unknown Customer'
                : typeof quotation.leadId === 'object' && quotation.leadId
                  ? quotation.leadId.fixedFields.name
                  : 'Unknown Lead'
            }
            readOnly
            className="border rounded-md p-2 mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Items:</label>
          <Table>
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
                <TableRow key={index}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
                  <TableCell>{item.total.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div>
          <label className="text-sm font-medium">Total Amount:</label>
          <Input value={quotation.totalAmount.toFixed(2)} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">GST Applied:</label>
          <Input value={quotation.gstApplied ? 'Yes' : 'No'} readOnly className="border rounded-md p-2 mt-1" />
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
              >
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
        {quotation.status === 'sent' && (
          <div className="space-y-2">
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
                className="border rounded-md p-2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}