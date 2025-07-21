import { Request, Response, NextFunction } from 'express-serve-static-core';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    console.log("from auth middleware", token);
    if (!token) {
      logger.error('No token provided');
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
      tenantId?: string;
      role: string;
      email: string;
    };
    req.user = decoded;
    next();
  } catch (error) {
    logger.error(`Authentication error: ${error}`);
    res.status(401).json({ message: 'Invalid token' });
  }
};
