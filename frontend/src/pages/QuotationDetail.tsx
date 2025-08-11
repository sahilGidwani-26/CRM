import React, { useEffect, useState } from 'react';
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
import { Check, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface Quotation {
  _id: string;
  tenantId: string;
  customerId: string | { _id: string; fixedFields: { name: string } };
  leadId?: string;
  quotationNumber: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  totalAmount: number;
  gstApplied: boolean;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  notes?: string;
}

const API_BASE_URL = 'http://localhost:5000/api/quotations';

export default function QuotationDetail() {
  const { id } = useParams<{ id: string }>();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setQuotation(response.data.data);
      } catch (err: any) {
        setError('Failed to load quotation.');
        console.error(err);
      }
    };
    fetchQuotation();
  }, [id]);

  const handleAction = async (action: 'accept' | 'reject') => {
    if (!quotation) return;
    try {
      await axios.put(
        `${API_BASE_URL}/${id}`,
        {
          ...quotation,
          status: action,
          notes,
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      alert(`Quotation ${action}ed successfully!`);
      window.location.href = '/quotations'; // Redirect back to quotations page
    } catch (err: any) {
      setError('Failed to process action.');
      console.error(err);
    }
  };

  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!quotation) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Quotation Details</h1>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Unique ID:</label>
          <Input value={quotation._id} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Quotation Number:</label>
          <Input value={quotation.quotationNumber} readOnly className="border rounded-md p-2 mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Customer:</label>
          <Input
            value={typeof quotation.customerId === 'string' ? quotation.customerId : quotation.customerId.fixedFields.name}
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