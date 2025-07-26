import { NextFunction, Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Tenant from '../models/Tenant.model';
import Employee from '../models/Employee.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

export const tenantRegistrationSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  subdomain: z.string().min(3, 'Subdomain must be at least 3 characters').regex(/^[a-z0-9]+$/, 'Subdomain must be alphanumeric'),
  subscriptionPlanId: z.string().min(1, 'Subscription plan ID is required'),
  adminName: z.string().min(2, 'Admin name must be at least 2 characters'),
  adminEmail: z.string().email('Invalid email address'),
  adminPassword: z.string().min(6, 'Password must be at least 6 characters'),
  logoUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  billingCycle: z.enum(['monthly', 'yearly', 'quarterly', 'half-yearly']).optional(),
  modules: z.array(z.enum(['inventory', 'sales', 'leads', 'customers', 'quotations', 'sales-orders', 'amcs', 'tasks', 'expenses', 'employee'])).optional(),
});

type BillingOption = {
  tenure: 'monthly' | 'yearly' | 'quarterly' | 'half-yearly';
  price: number;
};

export const registerTenant = async (req: Request, res: Response) => {
  try {
    const {
      companyName,
      subdomain,
      subscriptionPlanId,
      adminName,
      adminEmail,
      adminPassword,
      logoUrl,
      billingCycle,
      modules,
    } = tenantRegistrationSchema.parse(req.body);

    const existingTenant = await Tenant.findOne({ subdomain });
    if (existingTenant) {
      return errorResponse(res, null, 'Subdomain already in use', 409);
    }

    const plan = await SubscriptionPlan.findOne({ _id: subscriptionPlanId, status: 'active' });
    if (!plan) {
      return errorResponse(res, null, 'Invalid or inactive subscription plan', 400);
    }

    let selectedBillingCycle: 'monthly' | 'yearly' | 'quarterly' | 'half-yearly';
    if (billingCycle) {
      if (!plan.billingCycle.some((bc: BillingOption) => bc.tenure === billingCycle)) {
        return errorResponse(res, null, `Billing cycle "${billingCycle}" not available`, 400);
      }
      selectedBillingCycle = billingCycle;
    } else {
      const planBillingCycle = plan.billingCycle as BillingOption[];
      if (!Array.isArray(planBillingCycle) || planBillingCycle.length === 0) {
        return errorResponse(res, null, 'No billing cycle found in plan', 400);
      }
      selectedBillingCycle = planBillingCycle[0].tenure;
    }

    const selectedModules = modules || plan.modules;
    const invalidModules = selectedModules.filter((module: string) => !plan.modules.includes(module));
    if (invalidModules.length > 0) {
      return errorResponse(res, null, `Invalid modules: ${invalidModules.join(', ')}`, 400);
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const tenant = await Tenant.create({
      companyName,
      subdomain,
      subscriptionPlan: plan._id,
      billingCycle: selectedBillingCycle,
      subscriptionStart: new Date(),
      subscriptionEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      status: 'active',
      logoUrl: logoUrl || '',
      primaryColor: '#000000',
      secondaryColor: '#FFFFFF',
      modules: selectedModules,
    });

    const adminEmployee = await Employee.create({
      tenantId: tenant._id,
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      jobTitle: 'Administrator',
      department: 'Management',
      role: 'admin',
    });

    const token = jwt.sign(
      { id: adminEmployee._id, tenantId: tenant._id, role: adminEmployee.role, email: adminEmployee.email },
      process.env.JWT_SECRET || 'defaultSecret',
      { expiresIn: '24h' }
    );

    logger.info(`Tenant registered: ${tenant.companyName} (${subdomain})`);
    return successResponse(
      res,
      {
        token,
        user: {
          id: adminEmployee._id,
          name: adminEmployee.name,
          email: adminEmployee.email,
          role: adminEmployee.role,
          jobTitle: adminEmployee.jobTitle,
          department: adminEmployee.department,
        },
        tenant: {
          id: tenant._id,
          companyName: tenant.companyName,
          subdomain: tenant.subdomain,
          logoUrl: tenant.logoUrl,
          modules: tenant.modules,
        },
      },
      'Tenant registered successfully',
      201
    );
  } catch (error) {
    logger.error(`Tenant registration error: ${error}`);
    return errorResponse(res, error, 'Failed to register tenant', 500);
  }
};

export const getCurrentTenant = async (req: Request, res: Response, next?: NextFunction) => {
  try {
    const user = req.user;
    const tenantFromSubdomain = req.tenant as any;

    logger.info(`getCurrentTenant: User - ${JSON.stringify(user)}`);
    logger.info(`getCurrentTenant: Subdomain tenant - ${tenantFromSubdomain ? tenantFromSubdomain._id : 'Not set'}`);

    if (!user || !user.tenantId) {
      logger.error('No user or tenantId in request');
      return res.status(403).json({
        success: false,
        message: 'Tenant context missing',
        data: null,
        error: 'Authentication failed',
      });
    }

    const tenant = await Tenant.findById(user.tenantId);
    if (!tenant) {
      logger.error(`Tenant not found for ID: ${user.tenantId}`);
      return res.status(404).json({
        success: false,
        message: 'Tenant not found',
        data: null,
        error: 'Not found',
      });
    }

    logger.info(`Tenant fetched: ${tenant._id} for user ${user.email}`);
    res.json({ tenant }); // Simplified response to match { tenant: Tenant }
  } catch (error: any) {
    logger.error(`Tenant fetch error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error fetching tenant',
      data: null,
      error: error.message,
    });
  }
};

export const getTenantById = async (req: Request, res: Response) => {
  try {
    const tenantId = req.params.id;
    if (!tenantId.match(/^[0-9a-fA-F]{24}$/)) {
      logger.warn(`Invalid tenant ID format: ${tenantId}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid tenant ID',
        data: null,
        error: 'Bad request',
      });
    }

    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return errorResponse(res, null, 'Tenant not found', 404);
    }
    logger.info(`Fetched tenant: ${tenant._id}`);
    return successResponse(res, tenant, 'Tenant fetched successfully');
  } catch (error) {
    logger.error(`Get tenant by ID error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch tenant', 500);
  }
};

export const getTenants = async (_: Request, res: Response) => {
  try {
    const tenants = await Tenant.find();
    logger.info('Fetched all tenants');
    return successResponse(res, tenants, 'Tenants fetched successfully');
  } catch (error) {
    logger.error(`Get tenants error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch tenants', 500);
  }
};


export const updateTenant = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (data.modules) {
      const tenant = await Tenant.findById(req.params.id).populate('subscriptionPlan');
      if (!tenant) {
        return errorResponse(res, null, 'Tenant not found', 404);
      }
      const plan = tenant.subscriptionPlan as any;
      const invalidModules = data.modules.filter((module: string) => !plan.modules.includes(module));
      if (invalidModules.length > 0) {
        return errorResponse(res, null, `Invalid modules: ${invalidModules.join(', ')}`, 400);
      }
      const employeeCount = await Employee.countDocuments({ tenantId: tenant._id });
      if (employeeCount > 0 && !data.modules.includes('employee')) {
        return errorResponse(res, null, 'Cannot remove employee module while employees exist', 400);
      }
    }

    const updatedTenant = await Tenant.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!updatedTenant) {
      return errorResponse(res, null, 'Tenant not found', 404);
    }
    logger.info(`Tenant updated: ${updatedTenant._id}`);
    return successResponse(res, updatedTenant, 'Tenant updated successfully');
  } catch (error) {
    logger.error(`Update tenant error: ${error}`);
    return errorResponse(res, error, 'Failed to update tenant', 500);
  }
};

export const deleteTenant = async (req: Request, res: Response) => {
  try {
    const deletedTenant = await Tenant.findByIdAndDelete(req.params.id);
    if (!deletedTenant) {
      return errorResponse(res, null, 'Tenant not found', 404);
    }
    await Employee.deleteMany({ tenantId: req.params.id });
    logger.info(`Tenant deleted: ${req.params.id}`);
    return successResponse(res, null, 'Tenant deleted successfully');
  } catch (error) {
    logger.error(`Delete tenant error: ${error}`);
    return errorResponse(res, error, 'Failed to delete tenant', 500);
  }
};