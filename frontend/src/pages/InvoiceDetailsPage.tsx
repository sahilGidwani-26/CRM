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
import { Download, Copy } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'react-toastify';

interface Invoice {
  _id: string;
  tenantId: string;
  customerId: {
    _id: string;
    fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string }
  } | null;
  leadId: {
    _id: string;
    fixedFields: { name: string; email?: string; phone?: string; address?: string; company?: string }
  } | null;
  quotationId?: string;
  invoiceNumber: string;
  items: {
    _id: string;
    inventoryId?: {
      _id: string;
      fixedFields: { productName: string; sku: string; quantity: number; unitPrice: number };
    };
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  totalAmount: number;
  gstApplied?: boolean;
  status: 'Paid' | 'Unpaid' | 'Partial';
  notes?: string;
  paymentTerms?: string;
  dueDate?: string;
  pdfUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/invoices`;

export default function InvoiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/get-invoices/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setInvoice(response.data.data);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to fetch invoice');
        setError(err.response?.data?.message || 'Failed to fetch invoice');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!invoice) return <p>No invoice found</p>;

  const pdfToShow = invoice.pdfUrl;
  const customerName = invoice.customerId?.fixedFields?.name || invoice.leadId?.fixedFields?.name || 'Unknown';
  const formattedTotal = Number(invoice.totalAmount).toFixed(2);

  return (
    <div className="p-6 bg-white shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Invoice: {invoice._id}</h1>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-sm font-medium">Customer:</label>
          <Input value={customerName} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Date:</label>
          <Input value={invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : '-'} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Total Amount:</label>
          <Input value={formattedTotal} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">GST Applied:</label>
          <Input value={invoice.gstApplied ? 'Yes' : 'No'} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Status:</label>
          <Input value={invoice.status} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Payment Terms:</label>
          <Input value={invoice.paymentTerms || '-'} readOnly className="border rounded-md p-2 mt-1" />
        </div>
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
          {invoice.items.map((item, idx) => (
            <TableRow key={idx}>
              <TableCell>{item.description}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{Number(item.unitPrice).toFixed(2)}</TableCell>
              <TableCell>{Number(item.total).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {pdfToShow && (
        <div className="col-span-2 mt-[20px]">
          <label className="text-sm font-medium">Invoice PDF</label>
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
      {invoice.notes && <p className="text-sm text-gray-500 mt-4">{invoice.notes}</p>}
    </div>
  );
}
