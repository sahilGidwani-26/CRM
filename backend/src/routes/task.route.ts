import { Router } from 'express';
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from '../controllers/task.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.post('/create-task', roleMiddleware(['admin', 'technician']), createTask);
router.get('/', roleMiddleware(['admin', 'technician', 'sales']), getTasks);
router.put('/update-task/:taskId', roleMiddleware(['admin', 'technician']), updateTask);
router.delete('/:taskId', roleMiddleware(['admin', 'technician']), deleteTask);

export default router;