import { Router } from 'express';
import { createTask, getTasks } from '../controllers/task.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), createTask);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), getTasks);

export default router;