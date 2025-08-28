import { Router } from 'express';
import { getSalesDashboard, getCRMDashboard } from '../controllers/salesDashboard';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.get('/sales', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getSalesDashboard);
router.get('/crm', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getCRMDashboard);

export default router;