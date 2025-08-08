import { Request, Response, NextFunction } from 'express-serve-static-core';
import Tenant from '../models/Tenant.model';
import { logger } from '../utils/logger';

export const tenantMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let tenant;
    if (req.user?.tenantId) {
      tenant = await Tenant.findById(req.user.tenantId);
      logger.info(`Tenant lookup for tenantId ${req.user.tenantId}: ${tenant ? `Found ${tenant._id}` : 'Not found'}`);
    }

    if (tenant) {
      req.tenant = tenant;
      logger.info(`Tenant set: ${tenant._id}`);
    } else {
      logger.warn('No tenant found, proceeding without tenant context');
    }
    next();
  } catch (error: any) {
    logger.error(`Tenant middleware error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error', error: 'Internal server error' });
  }
};