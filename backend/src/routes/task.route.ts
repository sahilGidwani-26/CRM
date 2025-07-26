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
import { logger } from '../utils/logger';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

// Admin and technician can manage tasks
router.post('/', roleMiddleware(['admin', 'technician']), createTask);
router.get('/', roleMiddleware(['admin', 'technician', 'sales']), getTasks);
router.put('/:taskId', roleMiddleware(['admin', 'technician']), updateTask);
router.delete('/:taskId', roleMiddleware(['admin', 'technician']), deleteTask);

router.post("/create-task", createTask);
router.get("/get-all-tasks", getTasks);
router.put("/update-task/:taskId", updateTask);
router.delete("/delete-task/:taskId", deleteTask);

export default router;