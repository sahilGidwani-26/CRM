import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';
import {
  createEmployee,
  deleteEmployee,
  getEmployees,
  loginEmployee,
} from '../controllers/employee.controller';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.post('/create', roleMiddleware(['admin']), createEmployee);
router.get('/', roleMiddleware(['admin', 'sales', 'technician']), getEmployees);
router.post('/login', loginEmployee);
router.delete('/delete/:id', deleteEmployee);

export default router;