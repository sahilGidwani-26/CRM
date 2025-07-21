import z from 'zod';

export const subscriptionPlanSchema = z.object({
  name: z.string().min(1, 'Plan name is required'),
  description: z.string().min(1, 'Description is required'),
  billingCycle: z.array(
    z.object({
      tenure: z.enum(['monthly', 'yearly', 'quarterly', 'half-yearly'], { message: 'Invalid tenure' }),
      price: z.number().min(0, 'Price must be non-negative'),
    })
  ).min(1, 'At least one billing cycle is required'),
  features: z.array(z.string()).min(1, 'At least one feature is required'),
  maxUsers: z.number().min(1, 'Max users must be at least 1'),
  maxTenants: z.number().min(1, 'Max tenants must be at least 1').optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const createTenantSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  subdomain: z.string().min(1, 'Subdomain is required').regex(/^[a-z0-9-]+$/, 'Subdomain must be alphanumeric with hyphens'),
  subscriptionPlanId: z.string().min(1, 'Subscription plan ID is required'),
  adminName: z.string().min(1, 'Admin name is required'),
  adminEmail: z.string().email('Invalid email address'),
  adminPassword: z.string().min(6, 'Password must be at least 6 characters'),
  modules: z.array(z.enum(['customers', 'leads', 'quotations', 'sales-orders', 'inventory', 'amc', 'tasks'])).optional(),
  logoUrl: z.string().url('Invalid logo URL').optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid primary color').optional(),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid secondary color').optional(),
});

export const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'sales', 'technician'], { message: 'Invalid role' }),
});
