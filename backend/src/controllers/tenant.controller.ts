import { NextFunction, Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import Tenant from '../models/Tenant.model';
import Employee from '../models/Employee.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import UserModel from '../models/User.model';

export const tenantRegistrationSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  subscriptionPlanId: z.string().min(1, 'Subscription plan ID is required'),
  adminName: z.string().min(2, 'Admin name must be at least 2 characters'),
  adminEmail: z.string().email('Invalid email address'),
  adminPassword: z.string().min(6, 'Password must be at least 6 characters'),
  logoUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  billingCycle: z.enum(['monthly', 'yearly', 'quarterly', 'half-yearly']).optional(),
  modules: z.array(z.enum(['inventory', 'sales', 'leads', 'customers', 'quotations', 'sales-orders', 'amcs', 'tasks', 'expenses', 'employee', 'invoices'])).optional(),
});

// export const registerTenant = async (req: Request, res: Response) => {
//   try {
//     const {
//       companyName,
//       subscriptionPlanId,
//       adminName,
//       adminEmail,
//       adminPassword,
//       logoUrl,
//       billingCycle,
//       modules,
//     } = tenantRegistrationSchema.parse(req.body);

//     const plan = await SubscriptionPlan.findOne({ _id: subscriptionPlanId, status: 'active' });
//     if (!plan) {
//       return errorResponse(res, null, 'Subscription plan not found or inactive', 404);
//     }

//     const tenant = new Tenant({
//       companyName,
//       status: 'active',
//       subscriptionPlan: subscriptionPlanId,
//       logoUrl,
//       billingCycle,
//       modules: modules || plan.modules,
//       subscriptionStart: new Date(),
//     });

//     await tenant.save();

//     const hashedPassword = await bcrypt.hash(adminPassword, 10);
//     const user = new UserModel({
//       tenantId: tenant._id,
//       name: adminName,
//       email: adminEmail,
//       password: hashedPassword,
//       role: 'admin',
//     });

//     await user.save();

//     logger.info(`Tenant created: ${companyName}`);
//     return successResponse(res, { tenantId: tenant._id, admin: { name: adminName, email: adminEmail } }, 'Tenant created successfully');
//   } catch (error) {
//     logger.error(`Register tenant error: ${error}`);
//     return errorResponse(res, error, 'Failed to register tenant', 500);
//   }
// };


export const registerTenant = async (req: Request, res: Response) => {
  try {
    const {
      companyName,
      subscriptionPlanId,
      adminName,
      adminEmail,
      adminPassword,
      logoUrl,
      billingCycle,
      modules,
    } = tenantRegistrationSchema.parse(req.body);

    const plan = await SubscriptionPlan.findOne({ _id: subscriptionPlanId, status: 'active' });
    if (!plan) {
      return errorResponse(res, null, 'Subscription plan not found or inactive', 404);
    }

    // Generate tenant-specific email addresses (e.g., leads@companyname.com, support@companyname.com)
    const sanitizedCompanyName = companyName.toLowerCase().replace(/\s+/g, '');
    const leadEmail = `leads@${sanitizedCompanyName}.com`;
    const supportEmail = `support@${sanitizedCompanyName}.com`;

    // Check for existing email addresses to avoid duplicates
    const existingTenant = await Tenant.findOne({
      $or: [{ leadEmail }, { supportEmail }],
    });
    if (existingTenant) {
      return errorResponse(res, null, 'Email addresses already in use', 409);
    }

    const tenant = new Tenant({
      companyName,
      status: 'active',
      subscriptionPlan: subscriptionPlanId,
      logoUrl,
      billingCycle,
      modules: modules || plan.modules,
      subscriptionStart: new Date(),
      leadEmail,
      supportEmail,
    });

    await tenant.save();

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const user = new UserModel({
      tenantId: tenant._id,
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
    });

    await user.save();

    logger.info(`Tenant created: ${companyName} with emails ${leadEmail}, ${supportEmail}`);
    return successResponse(res, { tenantId: tenant._id, admin: { name: adminName, email: adminEmail }, leadEmail, supportEmail }, 'Tenant created successfully');
  } catch (error) {
    logger.error(`Register tenant error: ${error}`);
    return errorResponse(res, error, 'Failed to register tenant', 500);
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