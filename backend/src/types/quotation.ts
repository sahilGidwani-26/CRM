import { Types, Document } from 'mongoose';

interface FixedFields {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company?: string;
}

interface Customer {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  fixedFields: FixedFields;
  customerName?: string;
  email?: string;
  phone?: string;
  address?: string;
  gstNumber?: string;
  companyName?: string;
  status?: string;
  customFields?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

interface Item {
  _id: Types.ObjectId;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  inventoryId?: {
    _id: Types.ObjectId;
    fixedFields: {
      productName: string;
      sku: string;
      quantity: number;
      unitPrice: number;
    };
    tenantId: Types.ObjectId;
    customFields?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
  };
}

export interface Quotation extends Document {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  customerId: Customer | Types.ObjectId; // Union type to handle populated and unpopulated cases
  quotationNumber: string;
  items: Item[];
  totalAmount: number;
  gstApplied: boolean;
  category: 'jobs' | 'leads';
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  notes?: string;
  pdfUrl?: string;
  terms?: string;
  createdAt: Date;
  updatedAt: Date;
}