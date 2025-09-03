// TEST: Insert a sample expense directly from backend
export const insertSampleExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sampleExpense = {
      name: 'Test Expense',
      category: 'Test Category',
      amount: 123.45,
      paymentType: 'cash',
      expenseDate: new Date(),
      description: 'Inserted by backend test endpoint',
      status: 'Pending',
      notes: 'Sample note',
    };
    const result = await Expense.create(sampleExpense);
    res.json({ message: 'Sample expense inserted', result });
  } catch (error) {
    logger.error(`Insert sample expense error: ${error}`);
    next(error);
  }
};
// DEBUG: Return all expenses regardless of tenantId
export const getAllExpensesDebug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await Expense.find({}).sort({ expenseDate: -1 });
    res.json({ message: 'expense get all (debug) success', result });
  } catch (error) {
    logger.error(`Get all expenses (debug) error: ${error}`);
    next(error);
  }
};
import { Request, Response, NextFunction } from 'express';
import { Expense } from '../models/Expenses.model';
import { logger } from '../utils/logger';

export const createExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    logger.info('Received expense creation request:', req.body);
    // Ensure tenantId is set for multi-tenant support
    const expenseData = {
      ...req.body
    };
    const result = await Expense.create(expenseData);
    logger.info('Expense created successfully:', result);
    res.json({ message: 'expense create success', result });
  } catch (error: any) {
    logger.error(`Create expense error: ${error.message}`);
    res.status(500).json({ message: 'Failed to create expense', error: error.message });
    next(error);
  }
};

export const getAllExpenses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
  // Return all expenses (no tenant filtering)
  const result = await Expense.find({}).sort({ expenseDate: -1 });
  logger.info('Fetched expenses count:', result.length);
  logger.info('Fetched expenses:', result);
  res.json({ message: 'expense get all success', result });
  } catch (error) {
    logger.error(`Get all expenses error: ${error}`);
    next(error);
  }
};

export const getExpenseById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    const result = await Expense.findOne({ _id: req.params.id, tenantId });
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
    const tenantId = req.tenant?._id;
    const result = await Expense.findOneAndUpdate(
      { _id: req.params.id, tenantId },
      req.body,
      { new: true, runValidators: true }
    );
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
    const tenantId = req.tenant?._id;
    const result = await Expense.findOneAndDelete({ _id: req.params.id, tenantId });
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