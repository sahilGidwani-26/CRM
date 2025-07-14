import { Request, Response, NextFunction } from 'express-serve-static-core';
import Tenant from '../models/Tenant.model';
import { logger } from '../utils/logger';

export const tenantMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subdomain = req.headers['x-tenant-subdomain'] as string;
    if (!subdomain) {
      logger.error('No tenant subdomain provided');
      return res.status(400).json({ message: 'Tenant subdomain required' });
    }

    const tenant = await Tenant.findOne({ subdomain });
    if (!tenant) {
      logger.error(`Tenant not found for subdomain: ${subdomain}`);
      return res.status(404).json({ message: 'Tenant not found' });
    }

    req.tenant = {
      _id: tenant._id.toString(),
      companyName: tenant.companyName,
      subdomain: tenant.subdomain,
      modules: tenant.modules,
      status: tenant.status,
      billingCycle: tenant.billingCycle,
      logoUrl: tenant.logoUrl,
      primaryColor: tenant.primaryColor,
      secondaryColor: tenant.secondaryColor,
      subscriptionPlan: tenant.subscriptionPlan,
      subscriptionStart: tenant.subscriptionStart,
      subscriptionEnd: tenant.subscriptionEnd,
      createdAt: tenant.createdAt,
      updatedAt: tenant.updatedAt,
    };

    next();
  } catch (error) {
    logger.error(`Tenant middleware error: ${error}`);
    res.status(500).json({ message: 'Server error' });
  }
};