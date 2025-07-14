import { Schema, model } from 'mongoose';

const CustomerSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    companyName: { type: String, required: true },
    contactPerson: String,
    email: String,
    phone: String,
    address: String,
    gstNumber: String,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default model('Customer', CustomerSchema);