import { Schema, model, Document } from 'mongoose';

export interface Tenant extends Document {
  _id: string;
  companyName: string;
  status: 'active' | 'inactive' | 'suspended';
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  modules: string[];
  subscriptionPlan: string;
  billingCycle?: 'monthly' | 'yearly';
  subscriptionStart: Date;
  subscriptionEnd: Date;
  createdAt: Date;
  updatedAt: Date;
  leadEmail?: string; // e.g., leads@abc.com
  supportEmail?: string; // e.g., support@abc.com
}

const TenantSchema = new Schema<Tenant>(
  {
    companyName: { type: String, required: true },
    status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
    logoUrl: { type: String, optional: true },
    primaryColor: { type: String, optional: true },
    secondaryColor: { type: String, optional: true },
    modules: { type: [String], required: true },
    subscriptionPlan: { type: String },
    billingCycle: { type: String, enum: ['monthly', 'yearly'], optional: true },
    subscriptionStart: { type: Date },
    subscriptionEnd: { type: Date },
    leadEmail: { type: String, unique: true, sparse: true }, // Unique email for leads
    supportEmail: { type: String, unique: true, sparse: true }, // Unique email for support
  },
  { timestamps: true }
);

export default model<Tenant>('Tenant', TenantSchema);