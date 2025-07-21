import { Router } from 'express';
import { createCustomer, getCustomers } from '../controllers/customer.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/create/customer', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createCustomer);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getCustomers);

export default router;