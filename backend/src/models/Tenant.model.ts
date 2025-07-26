import { Schema, model, Document } from 'mongoose';

export interface Tenant extends Document {
  _id: string;
  companyName: string;
  subdomain: string;
  status: 'active' | 'inactive' | 'suspended';
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  modules: string[];
  subscriptionPlan: string;
  billingCycle: 'monthly' | 'yearly' | undefined;
  subscriptionStart: Date;
  subscriptionEnd: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema = new Schema<Tenant>(
  {
    companyName: { type: String, required: true },
    subdomain: { type: String, required: true, unique: true },
    logoUrl: { type: String },
    primaryColor: { type: String },
    secondaryColor: { type: String },
    status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
    subscriptionPlan: { type: String },
    billingCycle: { type: String, enum: ['monthly', 'yearly'] },
    subscriptionStart: { type: Date },
    subscriptionEnd: { type: Date },
    modules: { type: [String], required: true },
  },
  { timestamps: true }
);

export default model<Tenant>('Tenant', TenantSchema);