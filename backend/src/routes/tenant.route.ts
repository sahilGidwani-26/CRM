import { Router } from 'express';
import {
  getTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
  registerTenant,
  getCurrentTenant,
} from '../controllers/tenant.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/register', registerTenant);
router.get('/me', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin', 'admin']), getCurrentTenant);
router.get('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin', 'admin']), getTenantById);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin', 'admin']), updateTenant);
router.delete('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin']), deleteTenant);
router.get('/', authMiddleware, roleMiddleware(['superadmin']), getTenants);

export default router;