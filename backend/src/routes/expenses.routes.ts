import { Router } from 'express';
import { createExpense, deleteExpense, getAllExpenses, getExpenseById, updateExpense, getAllExpensesDebug, insertSampleExpense } from '../controllers/expenses.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.post('/', roleMiddleware(['admin', 'sales']), createExpense);
router.get('/', roleMiddleware(['admin', 'sales']), getAllExpenses);
router.get('/:id', roleMiddleware(['admin', 'sales']), getExpenseById);
router.put('/:id', roleMiddleware(['admin', 'sales']), updateExpense);
router.delete('/:id', roleMiddleware(['admin', 'sales']), deleteExpense);

// DEBUG: Get all expenses regardless of tenantId
router.get('/debug/all', getAllExpensesDebug);

// TEST: Insert a sample expense directly from backend
router.post('/test/insert', insertSampleExpense);

export default router;