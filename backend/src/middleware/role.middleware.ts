import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { errorResponse } from '../utils/response';

export const roleMiddleware = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const tenant = req.tenant;

      if (!user) {
        logger.error('No user data in request');
        return errorResponse(res, null, 'Authentication required', 401);
      }

      // Allow superadmin to bypass role & module checks
      if (user.role === 'superadmin') {
        return next();
      }

      if (!allowedRoles.includes(user.role)) {
        logger.error(`Unauthorized access by ${user.email} with role ${user.role}`);
        return errorResponse(res, null, 'Unauthorized role', 403);
      }

      // Bypass tenant check for /me endpoint
      if (req.path === '/me' && user.tenantId) {
        logger.info(`Bypassing tenant check for /me with tenantId ${user.tenantId}`);
        return next();
      }

      if (!tenant) {
        logger.error(`No tenant found in request for user ${user.email}`);
        return errorResponse(res, null, 'Tenant context missing', 403);
      }

      const module = req.baseUrl.split('/api/')[1]?.split('/')[0];
      if (module && (!tenant.modules || !tenant.modules.includes(module))) {
        logger.error(`Module "${module}" not allowed for tenant "${tenant.subdomain}"`);
        return errorResponse(res, null, `Module "${module}" not available`, 403);
      }

      next();
    } catch (error) {
      logger.error(`Role middleware error: ${error}`);
      return errorResponse(res, error, 'Authorization error', 403);
    }
  };
};