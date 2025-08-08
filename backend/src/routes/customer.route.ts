import { Router } from 'express';
import { createCustomer, getCustomers, updateCustomer, deleteCustomer } from '../controllers/customer.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createCustomer);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getCustomers);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateCustomer);
router.delete('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin']), deleteCustomer);

export default router;