import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventory extends Document {
  tenantId: Types.ObjectId;
  fixedFields: {
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
  };
  customFields: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const inventorySchema = new Schema<IInventory>(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    fixedFields: {
      productName: { type: String, required: true },
      sku: { type: String, required: true },
      quantity: { type: Number, required: true, min: 0 },
      unitPrice: { type: Number, required: true, min: 0 },
    },
    customFields: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

// Ensure unique index on fixedFields.sku
inventorySchema.index({ 'fixedFields.sku': 1 }, { unique: true });

export default mongoose.model<IInventory>('Inventory', inventorySchema);