import { Router } from 'express';
import { getCustomers, addCustomer, updateCustomer, deleteCustomer } from '../controllers/customerController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticateToken, getCustomers);
router.post('/', authenticateToken, addCustomer);
router.put('/:id', authenticateToken, updateCustomer);
router.delete('/:id', authenticateToken, deleteCustomer);

export default router;