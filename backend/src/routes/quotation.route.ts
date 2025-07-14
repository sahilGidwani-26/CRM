import { Router } from 'express';
import { createQuotation, getQuotations } from '../controllers/quotation.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createQuotation);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotations);

export default router;