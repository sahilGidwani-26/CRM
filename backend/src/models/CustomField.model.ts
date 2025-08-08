import { Schema, model, Document, Types } from 'mongoose';

export interface ICustomField extends Document {
  tenantId: Types.ObjectId; // Use Types.ObjectId
  module: string;
  name: string;
  label: string;
  type: string;
  required: boolean;
  options: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CustomFieldSchema = new Schema<ICustomField>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    module: { type: String, enum: ['leads', 'inventory', 'jobs', 'customers', 'tasks', 'sales_orders'], required: true },
    name: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['string', 'number', 'date', 'dropdown', 'boolean', 'file'], required: true },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
  },
  { timestamps: true }
);

CustomFieldSchema.index({ tenantId: 1, module: 1, name: 1 }, { unique: true });

export default model<ICustomField>('CustomField', CustomFieldSchema);