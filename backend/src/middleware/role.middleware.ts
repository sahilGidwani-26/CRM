import { Request, Response, NextFunction } from 'express-serve-static-core';
import { logger } from '../utils/logger';

export const roleMiddleware = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      logger.error(`Unauthorized access: User role ${req.user?.role} not in ${roles}`);
      return res.status(403).json({ message: 'Unauthorized' });
    }
    next();
  };
};
