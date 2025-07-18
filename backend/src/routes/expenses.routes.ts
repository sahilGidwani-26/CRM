import { Router } from 'express';
import { createExpense, deleteExpense, getAllExpenses, getExpenseById, updateExpense } from 'src/controllers/expenses.controller';


const router = Router();


router
    .post('/create/expenses', createExpense)


    .get('/all/expenses', getAllExpenses)
    .get('/expenses/:id', getExpenseById)
    .put('/update/expenses/:id', updateExpense)
    .delete('/delete/expenses/:id', deleteExpense)

export default router;
