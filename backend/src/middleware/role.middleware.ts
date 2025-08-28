import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { errorResponse } from '../utils/response';

export const roleMiddleware = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;
      const tenant = req.tenant;

      if (!user) {
        logger.error('No user data in request');
        res.status(401).json({ message: 'Authentication required' });
        return;
      }

      // Allow superadmin to bypass role & module checks
      if (user.role === 'superadmin') {
        next();
        return;
      }

      if (!allowedRoles.includes(user.role)) {
        logger.error(`Unauthorized access by ${user.email} with role ${user.role}`);
        res.status(403).json({ message: 'Unauthorized role' });
        return;
      }

      // Bypass tenant check for /me endpoint
      if (req.path === '/me' && user.tenantId) {
        logger.info(`Bypassing tenant check for /me with tenantId ${user.tenantId}`);
        next();
        return;
      }

      if (!tenant) {
        logger.error(`No tenant found in request for user ${user.email}`);
        res.status(403).json({ message: 'Tenant context missing' });
        return;
      }

      const module = req.baseUrl.split('/api/')[1]?.split('/')[0];
      if (module && (!tenant.modules || !tenant.modules.includes(module))) {
        logger.error(`Module "${module}" not allowed for tenant "${tenant._id}"`);
        res.status(403).json({ message: `Module "${module}" not available` });
        return;
      }

      next();
    } catch (error) {
      logger.error(`Role middleware error: ${error}`);
      next(error);
    }
  };
};