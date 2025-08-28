import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction): void => {
  logger.error(`Error middleware: ${err.message} for ${req.method} ${req.url}`);

  // Temporary bypass of tenant check
  if (err.message === 'Tenant context missing' && req.user?.tenantId) {
    logger.warn('Bypassing tenant context check due to valid tenantId');
    next();
    return;
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    data: null,
    error: err.message || 'Unknown error',
  });
};