// import mongoose, { Schema, model, Document, Types } from 'mongoose';

// export interface ILead extends Document {
//   tenantId: Types.ObjectId;
//   fixedFields: {
//     name: string;
//     email?: string;
//     phone?: string;
//     status: string;
//     source?: string;
//     followUpDate?: Date;
//     leadType?: string;
//     leadSource?: string;
//     referredBy?: string;
//     nextFollowUp?: Date;
//     assignee?: string;
//   };
//   customFields: Record<string, any>;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const LeadSchema = new Schema<ILead>(
//   {
//     tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
//     fixedFields: {
//       name: { type: String, required: true },
//       email: { type: String },
//       phone: { type: String },
//       status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost'], default: 'new' },
//       source: { type: String },
//       followUpDate: { type: Date },
//       leadType: { type: String, default: '' },
//       leadSource: { type: String, default: '' },
//       referredBy: { type: String, default: '' },
//       nextFollowUp: { type: Date, default: null },
//       assignee: { type: String, default: '' },
//     },
//     customFields: { type: Schema.Types.Mixed, default: {} }, // Store tenant-specific fields
//   },
//   { timestamps: true }
// );

// export default model<ILead>('Lead', LeadSchema);


import mongoose, { Schema, model, Document, Types } from 'mongoose';

export interface ILead extends Document {
  tenantId: Types.ObjectId;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    status: string;
    source?: string;
    followUpDate?: Date;
    leadType?: string;
    leadSource?: string;
    referredBy?: string;
    nextFollowUp?: Date;
    assignee?: string;
  };
  customFields: Record<string, any>;
  quotationId?: Types.ObjectId; // Added
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    fixedFields: {
      name: { type: String, required: true },
      email: { type: String },
      phone: { type: String },
      status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost'], default: 'new' },
      source: { type: String },
      followUpDate: { type: Date },
      leadType: { type: String, default: '' },
      leadSource: { type: String, default: '' },
      referredBy: { type: String, default: '' },
      nextFollowUp: { type: Date, default: null },
      assignee: { type: Schema.Types.ObjectId, ref: 'Employee' }, // Reference to Employee
    },
    customFields: { type: Schema.Types.Mixed, default: {} }, // Store tenant-specific fields
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' }, // Added
  },
  { timestamps: true }
);

export default model<ILead>('Lead', LeadSchema);