import { Router } from 'express';
import { createExpense, deleteExpense, getAllExpenses, getExpenseById, updateExpense } from 'src/controllers/expenses.controller';


const router = Router();


router
    .post('/', createExpense)
    .get('/', getAllExpenses)
    .get('/:id', getExpenseById)
    .put(':id', updateExpense)
    .delete('/:id', deleteExpense)

export default router;
