import { Schema, model, Document } from 'mongoose';

export interface ISubscriptionPlan extends Document {
  name: string;
  description: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  maxUsers: number;
  maxTenants?: number;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    billingCycle: [
      {
        tenure: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
      }
    ],
    features: [{ type: String }],
    maxUsers: { type: Number, required: true, min: 1 },
    maxTenants: { type: Number, min: 1 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

export const SubscriptionPlan = model<ISubscriptionPlan>('SubscriptionPlan', SubscriptionPlanSchema);
