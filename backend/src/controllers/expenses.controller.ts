import { Request, Response, NextFunction } from 'express';
import { Expense } from '../models/Expenses.model';
import { logger } from 'src/utils/logger';

export const createExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await Expense.create(req.body);
    res.json({ message: 'expense create success', result });
  } catch (error) {
    logger.error(`Create expense error: ${error}`);
    next(error);
  }
};

export const getAllExpenses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await Expense.find().sort({ expenseDate: -1 });
    res.json({ message: 'expense get all success', result });
  } catch (error) {
    logger.error(`Get all expenses error: ${error}`);
    next(error);
  }
};

export const getExpenseById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await Expense.findById(req.params.id);
    if (!result) {
      res.status(404).json({ message: 'Expense not found' });
      return;
    }
    res.json({ message: 'expense get id success', result });
  } catch (error) {
    logger.error(`Get expense by ID error: ${error}`);
    next(error);
  }
};

export const updateExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await Expense.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!result) {
      res.status(404).json({ message: 'Expense not found' });
      return;
    }

    res.json({ message: 'expense update success', result });
  } catch (error) {
    logger.error(`Update expense error: ${error}`);
    next(error);
  }
};

export const deleteExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await Expense.findByIdAndDelete(req.params.id);
    if (!result) {
      res.status(404).json({ message: 'Expense not found' });
      return;
    }

    res.json({ message: 'expense delete success', result });
  } catch (error) {
    logger.error(`Delete expense error: ${error}`);
    next(error);
  }
};