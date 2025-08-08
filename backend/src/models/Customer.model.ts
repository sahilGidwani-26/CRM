// import mongoose, { Schema, model, Document, Types } from 'mongoose';

// export interface ICustomer extends Document {
//   tenantId: Types.ObjectId;
//   customerName: string;
//   email: string;
//   phone: string;
//   address: string;
//   gstNumber: string;
//   companyName: string;
//   status: 'Active' | 'Inactive' | 'Lead';
//   createdAt: Date;
//   updatedAt: Date;
// }

// const CustomerSchema = new Schema<ICustomer>(
//   {
//     tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
//     customerName: { type: String, required: true },
//     email: { type: String },
//     phone: { type: String },
//     address: { type: String },
//     gstNumber: { type: String },
//     companyName: { type: String },
//     status: { type: String, enum: ['Active', 'Inactive', 'Lead'], default: 'Active' },
//   },
//   { timestamps: true }
// );

// export default model<ICustomer>('Customer', CustomerSchema);


import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICustomer extends Document {
  tenantId: Types.ObjectId;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    company?: string;
  };
  customFields: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    fixedFields: {
      name: { type: String, required: true },
      email: { type: String },
      phone: { type: String },
      address: { type: String },
      company: { type: String },
    },
    customFields: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model<ICustomer>('Customer', customerSchema);