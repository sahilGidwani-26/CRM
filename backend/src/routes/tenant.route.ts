import { Router } from 'express';
import {
  createTenant,
  getTenants,
  getTenantById,
  updateTenant,
  deleteTenant
} from '../controllers/tenant.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/create', authMiddleware, roleMiddleware(['superadmin']), createTenant);
router.get('/', authMiddleware, roleMiddleware(['superadmin']), getTenants);
router.get('/:id', authMiddleware, getTenantById);
router.put('/:id', authMiddleware, updateTenant);
router.delete('/:id', authMiddleware, roleMiddleware(['superadmin']), deleteTenant);

export default router;
