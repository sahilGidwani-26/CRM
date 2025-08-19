import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';
import {
  createEmployee,
  getEmployees,
  // getEmployees,
  // updateEmployee,
  // deleteEmployee,
  loginEmployee,
} from '../controllers/employee.controller';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

// router.post('/', roleMiddleware(['admin']), createEmployee);
// router.delete('/:id', roleMiddleware(['admin']), deleteEmployee);

router.get('/getemployee', roleMiddleware(['admin', 'sales', 'technician']), getEmployees);// router.put('/:id', roleMiddleware(['admin']), updateEmployee);
router.post('/', roleMiddleware(['admin']), createEmployee);
// router.post('/login', loginEmployee);

export default router;

