import { Router } from 'express';
import { getSalesDashboard } from 'src/controllers/salesDashboard';
import { getCRMDashboard } from 'src/controllers/salesDashboard';
import { authMiddleware } from 'src/middleware/auth.middleware';
import { roleMiddleware } from 'src/middleware/role.middleware';
import { tenantMiddleware } from 'src/middleware/tenant.middleware';

const router = Router();

// GET /api/dashboard
// router.get('/',authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getDashboardData);
router.get('/sales',getSalesDashboard);
router.get('/crm',getCRMDashboard);

export default router;
