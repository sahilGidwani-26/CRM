import { Schema, model } from 'mongoose';

const InvoiceSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation', required: false },
    invoiceNumber: { type: String, required: true, unique: true },
    items: [
      {
        inventoryId: { type: Schema.Types.ObjectId, ref: 'Inventory' },
        description: String,
        quantity: Number,
        unitPrice: Number,
        total: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, default: 0 },
    gstApplied: { type: Boolean, default: false },
    status: { type: String, enum: ['Paid', 'Unpaid', 'Partial'], default: 'Unpaid' },
    paymentTerms: { type: String, default: 'Due on Receipt' },
    dueDate: { type: Date },
    notes: { type: String, default: '' },
    pdfUrl: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

InvoiceSchema.pre('validate', function (next) {
  if (!this.customerId && !this.leadId) {
    next(new Error('Either customerId or leadId is required.'));
  } else {
    next();
  }
});

export default model('Invoice', InvoiceSchema);
