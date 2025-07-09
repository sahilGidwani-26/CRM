import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.SECRET_KEY || "your-secret-key"; // fallback just in case

interface JwtPayload {
  id: string;
  email: string;
  iat: number;
}

// Extend Express request type
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];


  if (!token) {
    res.status(401).json({ message: 'No token provided' });
    return; // explicitly stop here
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY) as JwtPayload;
    req.user = decoded;
    next(); // continue to next handler
  } catch (err: any) {
    res.status(403).json({ message: 'Invalid token' });
    return; // explicitly stop here
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY) as JwtPayload;
    console.log("Decoded token:", decoded); // ✅ helpful log
    req.user = decoded;
    next();
  } catch (err: any) {
    console.error("JWT Error:", err.message); // 🛠️ log the real error
    res.status(403).json({ message: 'Invalid token' });
  }
};
