import { Request, Response, NextFunction } from 'express-serve-static-core';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    // console.log("from auth middleware", token);
    if (!token) {
      logger.error('No token provided');
      return res.status(401).json({ success: false, message: 'No token provided', error: 'Unauthorized' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
      tenantId?: string;
      role: string;
      email: string;
      // Optionally include user if it’s part of the payload
      user?: string; // Made optional to match current payload
    };
    // Assign decoded payload to req.user, ensuring type compatibility
    req.user = {
      id: decoded.id,
      tenantId: decoded.tenantId,
      role: decoded.role,
      email: decoded.email,
      user: decoded.user || decoded.email, // Fallback to email if user is missing
    };
    next();
  } catch (error:any) {
    logger.error(`Authentication error: ${error.message}`);
    res.status(401).json({ success: false, message: 'Invalid token', error: 'Unauthorized' });
  }
};