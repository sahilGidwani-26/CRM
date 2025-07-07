import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../app';

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  console.log('Middleware loaded');
  const token = req.headers['authorization'];
  if (!token) {
    res.status(401).send('Access denied');
    return;
  }
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      res.status(403).send('Invalid token');
      return;
    }
    console.log(req)
    // req.user = user;
    next();
  });
};