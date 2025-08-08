import { Schema, model } from 'mongoose';

const CategorySchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['inventory', 'job'], required: true }, // Differentiate between inventory and job categories
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

// Ensure unique category names per tenant and type
CategorySchema.index({ tenantId: 1, name: 1, type: 1 }, { unique: true });

export default model('Category', CategorySchema);