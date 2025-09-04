import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';
import { createInvoice } from 'src/controllers/invoice.controller';

const router = Router();

router.post('/send-invoice', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createInvoice);

export default router;