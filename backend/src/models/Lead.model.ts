
import mongoose, { Schema } from 'mongoose';

const LeadSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    name: { type: String, required: true },
    
    // Existing fields
    email: String,
    phone: String,
    status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost'], default: 'new' },
    source: String,
    followUpDate: Date,
    createdAt: { type: Date, default: Date.now },

    // New fields added
    leadType: { type: String, default: '' },
    leadName: { type: String, default: '' },
    leadSource: { type: String, default: '' },
    referredBy: { type: String, default: '' },
    mobile: { type: String, default: '' },
    contactPerson: { type: String, default: '' },
    nextFollowUp: { type: Date, default: null },
    assignee: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Lead', LeadSchema);
