import { Router } from 'express';
import { createInventory, getInventory } from '../controllers/inventory.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin']), createInventory);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getInventory);

export default router;