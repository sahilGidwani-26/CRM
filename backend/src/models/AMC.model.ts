import { Schema, model } from 'mongoose';

const AMCSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
    contractNumber: { type: String, required: true, unique: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    details: String,
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default model('AMC', AMCSchema);