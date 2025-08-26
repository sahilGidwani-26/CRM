import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IJob extends Document {
  tenantId: Types.ObjectId;
  fixedFields: {
    customer: Types.ObjectId;
    source: string;
    referredBy?: string;
    serviceType: string;
    jobType: string;
    assignee: Types.ObjectId;
    category?: Types.ObjectId;
    status: string;
    title: string;
    description?: string;
    priority: string;
    dueDate?: Date;
    comments?: string[];
    serviceInfo?: {
      service?: string;
      tags?: string[];
      remarks?: string;
    };
  };
  customFields: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    fixedFields: {
      customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: false },
      source: { type: String, required: true },
      referredBy: { type: String },
      serviceType: {
        type: String,
        enum: ['Carried by User', 'Courier', 'On Site', 'Pickup'],
        required: true,
      },
      jobType: {
        type: String,
        enum: ['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'],
        required: true,
      },
      assignee: { type: Schema.Types.ObjectId, ref: 'Employee', required: false },
      category: { type: Schema.Types.ObjectId, ref: 'Category' },
      status: { type: String, enum: ['open', 'in-progress', 'completed'], default: 'open' },
      title: { type: String, required: true },
      description: { type: String },
      priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
      dueDate: { type: Date },
      comments: [{ type: String }],
      serviceInfo: {
        service: { type: String },
        tags: [{ type: String }],
        remarks: { type: String },
      },
    },
    customFields: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model<IJob>('Job', jobSchema);