import { useEffect, useState, useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Send, Copy } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Customer {
    _id: string;
    fixedFields: { name: string; email?: string; phone?: string; company?: string };
}
interface Lead {
    _id: string;
    fixedFields: { name: string; email?: string; phone?: string; company?: string };
}

interface InvoiceItem {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

interface Invoice {
    _id: string;
    invoiceNumber: string;
    customerId: Customer | string;
    leadId: Lead | string;
    totalAmount: number;
    status: 'Paid' | 'Unpaid' | 'Partial';
    gstApplied: boolean;
    notes?: string;
    createdAt: string;
    pdfUrl?: string;
    items: InvoiceItem[];
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/invoices`;

export default function InvoicesPage() {
    const { token } = useContext(AuthContext);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
    const [showPreview, setShowPreview] = useState(false);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [loadingPdf, setLoadingPdf] = useState(false);
    const [status, setStatus] = useState('all');

    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/get-invoices`, { headers: { Authorization: `Bearer ${token}` } });
                setInvoices(res.data.data);
            } catch (err: any) {
                toast.error(err.message || 'Failed to fetch invoices');
            }
        };
        fetchInvoices();
    }, [token]);

    const openPreview = (invoice: Invoice) => {
        setPreviewInvoice(invoice);
        setShowPreview(true);
        setPdfUrl(invoice.pdfUrl || null);
    };

    const handleSendInvoice = async () => {
        if (!previewInvoice) return;

        const email =
            typeof previewInvoice.customerId === "object"
                ? previewInvoice.customerId.fixedFields?.email
                : typeof previewInvoice.leadId === "object"
                    ? previewInvoice.leadId.fixedFields?.email
                    : null;

        if (!email) {
            toast.error("Customer email not found");
            return;
        }
        
        try {
            console.log("Sending email");
            await axios.post(
                `${API_BASE_URL}/send-invoice-email`,
                {
                    email,
                    invoiceNumber: previewInvoice.invoiceNumber,
                    invoicePdfUrl: previewInvoice.pdfUrl,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast("Invoice sent successfully");
            setShowPreview(false);
        } catch (error: any) {
            toast.error(error.message || 'Failed to send invoice mail.');
        }
    }

    const filteredInvoices = useMemo(() => {
        const lower = searchTerm.toLowerCase();
        return invoices.filter((inv) => {
            const matchesSearch =
                inv.invoiceNumber.toLowerCase().includes(lower) ||
                (typeof inv.customerId === 'object' && inv.customerId?.fixedFields?.name?.toLowerCase().includes(lower)) ||
                (typeof inv.leadId === 'object' && inv.leadId?.fixedFields?.name?.toLowerCase().includes(lower));
            const matchesStatus = status === 'all' || inv.status === status;

            return matchesSearch && matchesStatus;
        });

    }, [searchTerm, status, invoices]);

    const columns = [
        {
            accessorKey: 'invoiceNumber',
            header: 'Invoice Number',
            cell: ({ row }: any) => <Link to={`/invoices/invoicedetails/${row.original._id}`}>{row.original.invoiceNumber}</Link>,
        },
        {
            header: 'Customer',
            cell: ({ row }: any) => {
                // const data = row.original;
                if (typeof row.original.customerId === 'object' && row.original.customerId !== null) {
                    return row.original.customerId.fixedFields?.name || 'Unknown';
                }
                if (typeof row.original.leadId === 'object' && row.original.leadId !== null) {
                    return row.original.leadId.fixedFields?.name || 'Unknown';
                }
                return 'Unknown';
            }
        },
        {
            accessorKey: 'totalAmount',
            header: 'Total Amount',
            cell: ({ row }: any) => `₹${row.original.totalAmount.toFixed(2)}`,
        },
        {
            accessorKey: 'status',
            header: 'Status',
        },
        {
            id: 'actions',
            cell: ({ row }: any) => (
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openPreview(row.original)}>
                        <Send className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => row.original.pdfUrl && navigator.clipboard.writeText(row.original.pdfUrl)}
                        disabled={!row.original.pdfUrl}
                    >
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    const table = useReactTable({ data: filteredInvoices, columns, getCoreRowModel: getCoreRowModel() });

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Invoices</h2>
            <div className="flex gap-3 mb-4">
                <Input placeholder="Search invoices" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <Button variant="outline" onClick={() => setSearchTerm('')}>
                    Clear Search
                </Button>
                <Select value={status} onValueChange={(value) => setStatus(value)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="Unpaid">Unpaid</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="Partial">Partial</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <TableHead key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {/* Preview Dialog */}
            <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogContent className="max-w-6xl">
                    <DialogHeader>
                        <DialogTitle>Invoice Preview (PDF)</DialogTitle>
                    </DialogHeader>
                    {loadingPdf ? (
                        <p>Loading PDF...</p>
                    ) : pdfUrl ? (
                        <iframe src={pdfUrl} width="100%" height="600px" title="Invoice PDF" />
                    ) : (
                        <p>PDF not available</p>
                    )}
                    <div className='flex gap-4 justify-end'>
                        <Button onClick={handleSendInvoice}>Send Invoice</Button>
                        <Button variant="outline" onClick={() => setShowPreview(false)}>Cancel</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
