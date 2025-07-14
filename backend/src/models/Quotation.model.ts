import { Schema, model } from 'mongoose';

const QuotationSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
    quotationNumber: { type: String, required: true, unique: true },
    items: [
      {
        description: String,
        quantity: Number,
        unitPrice: Number,
        total: Number,
      },
    ],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['draft', 'sent', 'accepted', 'rejected'], default: 'draft' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default model('Quotation', QuotationSchema);