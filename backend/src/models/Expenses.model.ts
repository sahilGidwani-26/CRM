


import mongoose, { Schema, model, Document, Types } from 'mongoose';

export interface IExpense extends Document {
    name: string;
    category: string;
    description?: string;
    amount: number;
    paymentType: 'cash' | 'card' | 'bank' | 'other';
    expenseDate: Date;
    tenantId?: mongoose.Types.ObjectId;
    customerId?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
    {
        name: { type: String, required: true },
        category: { type: String, required: true },
        description: { type: String },
        amount: { type: Number, required: true },
        paymentType: {
            type: String,
            enum: ['cash', 'card', 'bank', 'other'],
            required: true,
        },
        expenseDate: { type: Date, required: true },
        tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant' },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    },
    {
        timestamps: true,
    }
);



export const Expense = model<IExpense>('Expense', ExpenseSchema);
