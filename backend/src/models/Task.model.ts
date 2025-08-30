import { Schema, model } from 'mongoose';

const TaskSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, required: true, ref: 'Tenant' },
    assignedTo: { type: String, required: true, ref: 'Employee' },
    // assignedTo: { type: Schema.Types.ObjectId, required: true, ref: 'Employee' },
    assignedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    title: { type: String, required: true },
    description: { type: String },
    dueDate: { type: Date },
    status: { type: String, enum: ['open', 'in-progress', 'completed'], default: 'open' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: false },
  },
  { timestamps: true }
);

export default model('Task', TaskSchema);