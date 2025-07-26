import { Schema, model, Document, Types } from 'mongoose';

export interface IEmployee extends Document {
  tenantId: Types.ObjectId;
  name: string;
  email: string;
  phone: {
    primary: string;
    secondary?: string;
  };
  aadharNumber: string;
  dob: Date;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  bankDetails: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    branch: string;
    ifscCode: string;
  };
  password: string;
  jobTitle: string;
  department: string;
  role: 'admin' | 'technician' | 'account' | 'marketing' | 'sales';
  createdAt: Date;
  updatedAt: Date;
}

const EmployeeSchema = new Schema<IEmployee>({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: {
    primary: { type: String, required: true },
    secondary: { type: String },
  },
  aadharNumber: { type: String, required: true },
  dob: { type: Date, required: true },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  bankDetails: {
    accountName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    bankName: { type: String, required: true },
    branch: { type: String, required: true },
    ifscCode: { type: String, required: true },
  },
  password: { type: String, required: true },
  jobTitle: { type: String, required: true },
  department: { type: String, required: true },
  role: { type: String, enum: ['admin', 'technician', 'account', 'marketing', 'sales'], default: 'sales' },
}, { timestamps: true });

export default model<IEmployee>('Employee', EmployeeSchema);