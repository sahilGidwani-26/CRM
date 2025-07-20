// import { Tenant } from '../models/Tenant.model';
// export interface Tenant {
//   _id: string;
//   companyName: string;
//   subdomain: string;
//   status: 'active' | 'inactive' | 'suspended';
//   logoUrl: string;
//   primaryColor: string;
//   secondaryColor: string;
//   modules: string[];
//   subscriptionPlan: string;
//   billingCycle: 'monthly' | 'yearly' | undefined;
//   subscriptionStart: Date;
//   subscriptionEnd: Date;
//   createdAt: Date;
//   updatedAt: Date;
// }

// declare module 'express-serve-static-core' {
//   interface Request {
//     user?: { id: string; tenantId?: string; role: string; email: string };
//     tenant?: Tenant;
//   }
// }

import type { Tenant } from '../models/Tenant.model';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      tenantId?: string;
      role: string;
      email: string;
    };
    tenant?: Tenant;
  }
}
