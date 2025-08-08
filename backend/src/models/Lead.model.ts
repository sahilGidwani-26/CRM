
// import mongoose, { Schema } from 'mongoose';

// const LeadSchema = new Schema(
//   {
//     tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
//     name: { type: String, required: true },
    
//     // Existing fields
//     email: String,
//     phone: String,
//     status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost'], default: 'new' },
//     source: String,
//     followUpDate: Date,
//     createdAt: { type: Date, default: Date.now },

//     // New fields added
//     leadType: { type: String, default: '' },
//     leadName: { type: String, default: '' },
//     leadSource: { type: String, default: '' },
//     referredBy: { type: String, default: '' },
//     mobile: { type: String, default: '' },
//     contactPerson: { type: String, default: '' },
//     nextFollowUp: { type: Date, default: null },
//     assignee: { type: String, default: '' },
//   },
//   { timestamps: true }
// );

// export default mongoose.model('Lead', LeadSchema);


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
    leadName?: string;
    leadSource?: string;
    referredBy?: string;
    mobile?: string;
    contactPerson?: string;
    nextFollowUp?: Date;
    assignee?: string;
  };
  customFields: Record<string, any>;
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
      leadName: { type: String, default: '' },
      leadSource: { type: String, default: '' },
      referredBy: { type: String, default: '' },
      mobile: { type: String, default: '' },
      contactPerson: { type: String, default: '' },
      nextFollowUp: { type: Date, default: null },
      assignee: { type: String, default: '' },
    },
    customFields: { type: Schema.Types.Mixed, default: {} }, // Store tenant-specific fields
  },
  { timestamps: true }
);

export default model<ILead>('Lead', LeadSchema);