import { Router } from 'express';
import { createInventory, getInventory, updateInventory, deleteInventory } from '../controllers/inventory.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'inventory_manager']), createInventory);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'inventory_manager', 'sales']), getInventory);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'inventory_manager']), updateInventory);
router.delete('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin']), deleteInventory);

export default router;