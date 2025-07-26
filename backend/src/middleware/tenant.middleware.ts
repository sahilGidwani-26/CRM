import { Request, Response, NextFunction } from 'express-serve-static-core';
import Tenant from '../models/Tenant.model';
import { logger } from '../utils/logger';

export const tenantMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subdomain = (req.headers['x-tenant-subdomain'] as string)?.toLowerCase().trim();
    logger.info(`Tenant middleware: Processing subdomain ${subdomain}`);
    if (!subdomain) {
      logger.warn('No subdomain provided, skipping lookup');
    }

    let tenant;
    if (subdomain) {
      tenant = await Tenant.findOne({ subdomain });
      logger.info(`Tenant lookup for ${subdomain}: ${tenant ? `Found ${tenant._id}` : 'Not found'}`);
    }

    if (!tenant && req.user?.tenantId) {
      tenant = await Tenant.findById(req.user.tenantId);
      logger.info(`Fallback to token tenantId ${req.user.tenantId}: ${tenant ? `Found ${tenant._id}` : 'Not found'}`);
    }

    if (tenant) {
      req.tenant = tenant;
      logger.info(`Tenant set: ${tenant._id} ${subdomain ? `for subdomain ${subdomain}` : 'via token'}`);
    } else {
      logger.warn('No tenant found, proceeding without tenant context');
    }
    next();
  } catch (error:any) {
    logger.error(`Tenant middleware error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error', error: 'Internal server error' });
  }
};