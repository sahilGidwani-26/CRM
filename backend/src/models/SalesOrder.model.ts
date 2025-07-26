import { Schema, model, Document, Types } from 'mongoose';
import { ICustomer } from '../models/Customer.model'; // Import the Customer interface

export interface ISalesOrder extends Document {
  tenantId: Types.ObjectId;
  customerId: Types.ObjectId | ICustomer; // Allow both ObjectId and populated Customer
  orderNumber: string;
  quotationId: Types.ObjectId | null;
  referredBy: string;
  items: {
    partName: string;
    serialNumber?: string;
    description: string;
    quantity: number;
    rate: number;
    warranty: string;
    gstAmount: number;
    total: number;
  }[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  saleDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SalesOrderSchema = new Schema<ISalesOrder>(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
    orderNumber: { type: String, required: true, unique: true },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    referredBy: { type: String },
    items: [
      {
        partName: { type: String, required: true },
        serialNumber: { type: String },
        description: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        rate: { type: Number, required: true, min: 0 },
        warranty: { type: String, enum: ['1 Month', '6 Month', '1 Year', '2 Year'], required: true },
        gstAmount: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
      },
    ],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered'], default: 'pending' },
    saleDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default model<ISalesOrder>('SalesOrder', SalesOrderSchema);