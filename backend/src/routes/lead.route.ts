import { Router } from 'express';
import { createLead, getLeads, updateLead } from '../controllers/lead.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createLead);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getLeads);
router.put('/:id', tenantMiddleware, authMiddleware, roleMiddleware(['admin', 'sales']), updateLead);
export default router;