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
import { roleMiddleware } from '../middleware/role.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { logger } from '../utils/logger';

const router = Router();

// Public route for tenants to register directly
router.post('/register-tenant', registerTenant);

// Specific route for current tenant (prioritized)
router.get('/me', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin', 'admin']), (req, res, next) => {
  logger.info(`Routing /me to getCurrentTenant`);
  getCurrentTenant(req, res, next);
});

// Tenant-specific routes (accessible by tenant admins or SuperAdmin) with parameter
router.get('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin', 'admin']), getTenantById);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin', 'admin']), updateTenant);
router.delete('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin']), deleteTenant);

// SuperAdmin-only routes
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['superadmin']), getTenants);

export default router;