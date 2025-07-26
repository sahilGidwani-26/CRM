import { Schema, model, Document } from 'mongoose';

type BillingOption = {
  tenure: 'monthly' | 'yearly' | 'quarterly' | 'half-yearly';
  price: number;
};

export interface ISubscriptionPlan extends Document {
  name: string;
  description: string;
  billingCycle: BillingOption[];
  modules: string[];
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
        tenure: {
          type: String,
          enum: ['monthly', 'yearly', 'quarterly', 'half-yearly'],
          required: true,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
      }
    ],
    modules: [{ type: String }],
    maxUsers: { type: Number, required: true, min: 1 },
    maxTenants: { type: Number, min: 1 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);


export const SubscriptionPlan = model<ISubscriptionPlan>('SubscriptionPlan', SubscriptionPlanSchema);