import { Schema, model, Document, Types } from 'mongoose';

export interface IUser extends Document {
  tenantId?: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'sales' | 'technician' | 'superadmin';
}

const UserSchema = new Schema<IUser>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: function (this: IUser) {
        return this.role !== 'superadmin';
      },
    },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'sales', 'technician', 'superadmin'],
      default: 'sales',
      required: true,
    },
  },
  { timestamps: true }
);

export default model<IUser>('User', UserSchema);
