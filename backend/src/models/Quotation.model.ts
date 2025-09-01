// // import { Schema, model } from 'mongoose';

// // const QuotationSchema = new Schema(
// //   {
// //     tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
// //     customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
// //     leadId: { type: Schema.Types.ObjectId, ref: 'Lead' }, // Link to lead
// //     quotationNumber: { type: String, required: true, unique: true },
// //     items: [
// //       {
// //         inventoryId: { type: Schema.Types.ObjectId, ref: 'Inventory' }, // Link to inventory
// //         description: String,
// //         quantity: Number,
// //         unitPrice: Number,
// //         total: Number,
// //       },
// //     ],
// //     totalAmount: { type: Number, default: 0 },
// //     gstApplied: { type: Boolean, default: false }, // Whether GST is applied
// //     status: { type: String, enum: ['draft', 'sent', 'accepted', 'rejected'], default: 'draft' },
// //     createdAt: { type: Date, default: Date.now },
// //   },
// //   { timestamps: true }
// // );

// // export default model('Quotation', QuotationSchema);

// import { Schema, model } from 'mongoose';

// const QuotationSchema = new Schema(
//   {
//     tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
//     customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
//     leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
//     quotationNumber: { type: String, required: true, unique: true },
//     items: [
//       {
//         inventoryId: { type: Schema.Types.ObjectId, ref: 'Inventory' },
//         description: String,
//         quantity: Number,
//         unitPrice: Number,
//         total: Number,
//       },
//     ],
//     totalAmount: { type: Number, default: 0 },
//     gstApplied: { type: Boolean, default: false },
//     status: { type: String, enum: ['draft', 'sent', 'accepted', 'rejected'], default: 'draft' },
//     notes: { type: String, default: '' }, // Added for rejection notes
//     createdAt: { type: Date, default: Date.now },
//   },
//   { timestamps: true }
// );

// export default model('Quotation', QuotationSchema);


import { Schema, model } from 'mongoose';

const QuotationSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    customerId: { type: Schema.Types.ObjectId, required: false, ref: 'Customer' },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: false },
    quotationNumber: { type: String, required: true, unique: true },
    items: [
      {
        inventoryId: { type: Schema.Types.ObjectId, ref: 'Inventory' }, // Link to inventory
        description: String,
        quantity: Number,
        unitPrice: Number,
        total: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, default: 0 },
    gstApplied: { type: Boolean, default: false }, // Whether GST is applied
    status: { type: String, enum: ['draft', 'sent', 'accepted', 'rejected'], default: 'draft' },
    category: { type: String, enum: ['jobs', 'leads'], default: 'leads' },
    notes: { type: String, default: '' }, // Added for rejection notes
    assignee: { type: String, required: false }, // Add assignee field
    pdfUrl: { type: String },
    terms: { type: String },
    poReceived: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default model('Quotation', QuotationSchema);