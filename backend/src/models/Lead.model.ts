import mongoose, { Schema } from 'mongoose';

const LeadSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    name: { type: String, required: true },
    email: String,
    phone: String,
    status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost'], default: 'new' },
    source: String,
    followUpDate: Date,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Lead', LeadSchema);