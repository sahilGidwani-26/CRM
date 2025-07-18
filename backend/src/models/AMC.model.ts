import { Schema, model } from 'mongoose';

const AMCSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
    contractNumber: { type: String, required: true, unique: true },
    customername: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    price: { type: Number, required: true },
    details: String,
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    serviceFrequency: { type: String, enum: ["monthly", "annualy", "quarterly", "half-yearly", "yearly"], default: "monthly" },
  },
  { timestamps: true }
);

export default model('AMC', AMCSchema);