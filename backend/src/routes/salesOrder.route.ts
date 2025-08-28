import { Router } from 'express';
import { createSalesOrder, deleteSalesOrder, getSalesOrders, updateSalesOrders } from '../controllers/salesOrder.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createSalesOrder);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getSalesOrders);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateSalesOrders);
router.delete('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin']), deleteSalesOrder);

export default router;