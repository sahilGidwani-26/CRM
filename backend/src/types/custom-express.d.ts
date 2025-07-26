import type { Tenant } from '../models/Tenant.model';
import { Request } from 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      tenantId?: string;
      role: string;
      email: string;
      user: string;
    };
    tenant?: Tenant;
  }
}
