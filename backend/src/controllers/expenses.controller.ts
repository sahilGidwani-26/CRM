import { Request, Response } from 'express';
import { Expense } from 'src/models/Expenses.model';


export const createExpense = async (req: Request, res: Response) => {
    try {

        const result = await Expense.create(req.body);
        res.status(201).json({ message: "expense create success", result });
    } catch (error) {
        res.status(400).json({ error: 'Invalid create occurred' });
    }
};


export const getAllExpenses = async (req: Request, res: Response) => {
    try {
        const result = await Expense.find().sort({ expenseDate: -1 });
        res.status(201).json({ message: "expense get all success", result });
    } catch (error) {
        res.status(400).json({ error: 'Invalid get all occurred' });
    }
};


export const getExpenseById = async (req: Request, res: Response) => {
    try {
        const result = await Expense.findById(req.params.id);
        if (!result) {
            return res.status(409).json({ error: 'Expense not found' });
        }
        res.status(201).json({ message: "expense get id success", result });
    } catch (error) {
        res.status(400).json({ error: 'Invalid ID or error occurred' });
    }
};

export const updateExpense = async (req: Request, res: Response) => {
    try {
        const result = await Expense.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!result) {
            return res.status(409).json({ error: 'Expense not found' });
        }

        res.status(201).json({ message: "expense update success", result });

    } catch (error) {
        res.status(400).json({ error: 'Invalid ID or error occurred' });
    }
};

export const deleteExpense = async (req: Request, res: Response) => {
    try {
        const result = await Expense.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(409).json({ error: 'Expense not found' });
        }

        res.status(201).json({ message: "expense delete success", result });
    } catch (error) {
        res.status(400).json({ error: 'Invalid ID or error occurred' });
    }
};
