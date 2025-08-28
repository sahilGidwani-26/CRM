import { Request, Response } from 'express';
import { Types } from 'mongoose';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: Types.ObjectId | string;
      role: string;
      email?: string;
      tenantId?: Types.ObjectId | string;
    };
    tenant?: {
      _id: Types.ObjectId | string;
      [key: string]: any;
    };
  }
}