// import { useState, useEffect } from 'react';
// import { useParams } from 'react-router-dom';
// import axios from 'axios';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import { Button } from '@/components/ui/button';
// import { Check, X, Download, Copy } from 'lucide-react';
// import { Input } from '@/components/ui/input';

// interface Quotation {
//   _id: string;
//   tenantId: string;
//   customerId: { _id: string; fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string } };
//   leadId?: string;
//   quotationNumber: string;
//   items: { description: string; quantity: number; unitPrice: number; total: number }[];
//   totalAmount: number;
//   gstApplied: boolean;
//   category: 'jobs' | 'leads';
//   status: 'draft' | 'sent' | 'accepted' | 'rejected';
//   createdAt: string;
//   notes?: string;
//   pdfUrl?: string;
//   poReceived?: boolean;
// }

// const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/quotations`;

// export default function QuotationDetailPage() {
//   const { id } = useParams<{ id: string }>();
//   const [quotation, setQuotation] = useState<Quotation | null>(null);
//   const [notes, setNotes] = useState('');
//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [pdfUrl, setPdfUrl] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchQuotation = async () => {
//       try {
//         const response = await axios.get(`${API_BASE_URL}/${id}`, {
//           headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
//         });
//         setQuotation(response.data.data);
//         if (response.data.data.pdfUrl) {
//           setPdfUrl(response.data.data.pdfUrl);
//         } else {
//           // Fetch PDF if not already generated
//           const pdfResponse = await axios.post(`${API_BASE_URL}/${id}/generate-pdf`, {}, {
//             headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
//           });
//           setPdfUrl(pdfResponse.data.pdfUrl);
//         }
//       } catch (err: any) {
//         setError(err.response?.data?.message || 'Failed to fetch quotation');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchQuotation();
//   }, [id]);

//   const handleAction = async (action: 'accept' | 'reject') => {
//     try {
//       const response = await axios.put(`${API_BASE_URL}/${id}/status`, { status: action, notes }, {
//         headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
//       });
//       setQuotation(response.data.quotation);
//       setNotes('');
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Failed to update status');
//     }
//   };

//   if (loading) return <p>Loading...</p>;
//   if (error) return <p className="text-red-500">{error}</p>;
//   if (!quotation) return <p>No quotation found</p>;

//   return (
//     <div className="p-6 bg-white shadow rounded-lg">
//       <h1 className="text-2xl font-bold mb-4">Quotation {quotation.quotationNumber}</h1>
//       <div className="grid grid-cols-2 gap-4 mb-6">
//         {
//           JSON.stringify(quotation)
//         }
//         {/* <div>
//           <label className="text-sm font-medium">Customer:</label>
//           <Input value={quotation.customerId.fixedFields.name} readOnly className="border rounded-md p-2 mt-1" />
//         </div>
//         <div>
//           <label className="text-sm font-medium">Date:</label>
//           <Input value={new Date(quotation.createdAt).toLocaleDateString()} readOnly className="border rounded-md p-2 mt-1" />
//         </div>
//         <div>
//           <label className="text-sm font-medium">Total Amount:</label>
//           <Input value={`${quotation.totalAmount.toFixed(2)}`} readOnly className="border rounded-md p-2 mt-1" />
//         </div>
//         <div>
//           <label className="text-sm font-medium">GST Applied:</label>
//           <Input value={quotation.gstApplied ? 'Yes' : 'No'} readOnly className="border rounded-md p-2 mt-1" />
//         </div>
//         <div>
//           <label className="text-sm font-medium">Status:</label>
//           <Input value={quotation.status} readOnly className="border rounded-md p-2 mt-1" />
//         </div> */}
//         {pdfUrl && (
//           <div>
//             <label className="text-sm font-medium">Quotation PDF:</label>
//             <div className="flex gap-2">
//               <Button
//                 variant="outline"
//                 onClick={() => window.open(pdfUrl, '_blank')}
//               >
//                 <Download className="h-4 w-4 mr-2" /> View/Download PDF
//               </Button>
//               <Button
//                 variant="outline"
//                 onClick={() => navigator.clipboard.writeText(pdfUrl)}
//               >
//                 <Copy className="h-4 w-4 mr-2" /> Copy PDF URL
//               </Button>
//             </div>
//           </div>
//         )}
//         {quotation.status === 'sent' && (
//           <div className="space-y-2">
//             <Button
//               variant="default"
//               onClick={() => handleAction('accept')}
//               className="flex items-center gap-2"
//             >
//               <Check className="h-4 w-4" /> Accept
//             </Button>
//             <div className="flex items-center gap-2">
//               <Button
//                 variant="destructive"
//                 onClick={() => handleAction('reject')}
//                 className="flex items-center gap-2"
//               >
//                 <X className="h-4 w-4" /> Reject
//               </Button>
//               <Input
//                 placeholder="Add notes (optional)"
//                 className="border rounded-md p-2"
//                 value={notes}
//                 onChange={(e) => setNotes(e.target.value)}
//               />
//             </div>
//           </div>
//         )}
//       </div>
//       <h2 className="text-xl font-bold mb-2">Items</h2>
//       <Table>
//         <TableHeader>
//           <TableRow>
//             <TableHead>Description</TableHead>
//             <TableHead>Quantity</TableHead>
//             <TableHead>Unit Price</TableHead>
//             <TableHead>Total</TableHead>
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {quotation.items.map((item, index) => (
//             <TableRow key={index}>
//               <TableCell>{item.description}</TableCell>
//               <TableCell>{item.quantity}</TableCell>
//               <TableCell>{item.unitPrice.toFixed(2)}</TableCell>
//               <TableCell>{item.total.toFixed(2)}</TableCell>
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>
//       <p className="text-sm text-gray-500 mt-4">{quotation.notes}</p>
//       {quotation.poReceived && (
//         <Button>
//           Send Invoice
//         </Button>
//       )}
//     </div>
//   );
// }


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
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Check, X, Download, Copy } from 'lucide-react';
import { Input } from '@/components/ui/input';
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

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const fetchedQuotation = response.data.data;
        setQuotation(fetchedQuotation);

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
        toast.error(err.response?.data?.message || 'Failed to fetch quotation');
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
      toast.success(`Quotation ${action}ed successfully.`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || `Failed to ${action} quotation`);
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
      toast.success('Invoice sent successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send invoice');
      toast.error(err.response?.data?.message || 'Failed to send invoice');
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
      {quotation.poReceived && (
        <Button onClick={handleSendInvoice}>Send Invoice</Button>
      )}
        <div>
          <label className='font-bold'>Invoice Received:</label> <Checkbox></Checkbox>
          <Button>Purchase Order Received</Button>
          <label className='font-bold'>Invoice Received:</label> <Checkbox></Checkbox>
        </div>
    </div>
  );
}