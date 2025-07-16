import { Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';

import Tenant from '../models/Tenant.model';
import User from '../models/User.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';

import { logger } from '../utils/logger';
import { createUserSchema } from '../validators/schemas';
import { errorResponse, successResponse } from 'src/utils/response';

// Schemas
const tenantRegistrationSchema = z.object({
  companyName: z.string().min(1),
  subdomain: z.string().min(1),
  subscriptionPlanId: z.string().min(1),
  modules: z.array(z.string().min(1)),
  adminName: z.string().min(1),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(6),
});

const tenantSchema = z.object({
  companyName: z.string().min(1),
  subdomain: z.string().min(1),
  modules: z.array(z.string()),
  subscriptionPlan: z.string().optional(),
});

// Create Tenant

export const createTenant = async (req: Request, res: Response) => {
  try {
    const data = tenantRegistrationSchema.parse(req.body);

    const plan = await SubscriptionPlan.findById(data.subscriptionPlanId);
    if (!plan || plan.status !== 'active') {
      return res.status(400).json({ message: 'Invalid or inactive plan' });
    }

    // Check that selected modules are within the allowed features of the plan
    const invalidModules = data.modules.filter(m => !plan.features.includes(m));
    if (invalidModules.length > 0) {
      return res.status(400).json({ message: 'Invalid modules selected', invalidModules });
    }

    // Check subdomain availability
    const existingTenant = await Tenant.findOne({ subdomain: data.subdomain });
    if (existingTenant) return res.status(409).json({ message: 'Subdomain already taken' });

    const tenant = new Tenant({
      companyName: data.companyName,
      subdomain: data.subdomain,
      subscriptionPlan: plan._id,
      billingCycle: plan.billingCycle,
      subscriptionStart: new Date(),
      subscriptionEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      status: 'active',
      modules: data.modules,
      logoUrl: '',
      primaryColor: '#000000',
      secondaryColor: '#FFFFFF',
    });

    await tenant.save();

    const hashedPassword = await bcrypt.hash(data.adminPassword, 10);
    const admin = new User({
      tenantId: tenant._id,
      name: data.adminName,
      email: data.adminEmail,
      password: hashedPassword,
      role: 'admin',
    });

    await admin.save();

    // res.status(201).json({
    //   message: 'Tenant created',
    //   tenantId: tenant._id,
    //   subdomain: tenant.subdomain,
    //   modules: tenant.modules,
    // });
    return successResponse(res, "", 'tenant created', 200);
  } catch (error) {
    logger.error(`Create tenant error: ${error}`);
    // res.status(500).json({ message: 'Error creating tenant', error });
    return errorResponse(res, "", 'error creating  tenant', 500);
  }
};

// Get All Tenants
export const getTenants = async (_: Request, res: Response) => {
  try {
    const tenants = await Tenant.find();
    res.json(tenants);
  } catch (error) {
    logger.error(`Get tenants error: ${error}`);
    // res.status(500).json({ message: 'Error fetching tenants', error });
    return errorResponse(res, "", 'error fetching tenants', 500);
  }
};


// GET Tenant by ID
export const getTenantById = async (req: Request, res: Response) => {
  try {
    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.json(tenant);
  } catch (error) {
    logger.error(`Get tenant by ID error: ${error}`);
    // res.status(500).json({ message: 'Error fetching tenant', error });
    return errorResponse(res, "", 'error fetching tenant', 500);
  }
};

// UPDATE Tenant
export const updateTenant = async (req: Request, res: Response) => {
  try {
    const updatedTenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedTenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.json({ message: 'Tenant updated', tenant: updatedTenant });
  } catch (error) {
    logger.error(`Update tenant error: ${error}`);
    // res.status(500).json({ message: 'Error updating tenant', error });
    return errorResponse(res, "", 'update tenants error', 500);
  }
};

// DELETE Tenant
export const deleteTenant = async (req: Request, res: Response) => {
  try {
    const deletedTenant = await Tenant.findByIdAndDelete(req.params.id);
    if (!deletedTenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    // Optionally delete all users under this tenant
    await User.deleteMany({ tenantId: req.params.id });
    res.json({ message: 'Tenant deleted' });
  } catch (error) {
    logger.error(`Delete tenant error: ${error}`);
    // res.status(500).json({ message: 'Error deleting tenant', error });
    return errorResponse(res, "", 'error delete tenant', 500);
  }
};


// Create User for a Tenant
export const createTenantUser = async (req: Request, res: Response) => {
  try {
    // Ensure the requester is an admin
    if (req.user?.role !== 'admin') {
      logger.error(`Unauthorized access by: ${req.user?.email}`);
      // return res.status(403).json({ message: 'Only admins can create users' });
      return errorResponse(res, "", 'unauthorized access ', 500);
    }

    const data = createUserSchema.parse(req.body);
    const tenantId = req.user.tenantId;

    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      // return res.status(404).json({ message: 'Tenant not found' });
      return errorResponse(res, "", 'tenant not found', 500);
    }

    const plan = await SubscriptionPlan.findById(tenant.subscriptionPlan);
    const userCount = await User.countDocuments({ tenantId });

    if (plan && plan.maxUsers && userCount >= plan.maxUsers) {
      logger.warn(`User creation blocked: Max users reached for tenant ${tenantId}`);
      return res.status(400).json({ message: 'Maximum user limit reached' });
    }

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      // return res.status(409).json({ message: 'Email already exists' });
      return errorResponse(res, "", ' email alredy exists', 500);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = new User({
      tenantId,
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role,
    });

    await user.save();

    logger.info(`User created under tenant ${tenantId}: ${data.email}`);
    // res.status(201).json({
    //   message: 'User created',
    //   user: { name: data.name, email: data.email, role: data.role },
    // });
    return successResponse(res, "", 'AMC created successfully', 200);

  } catch (error) {
    logger.error(`Create tenant user error: ${error}`);
    // res.status(500).json({ message: 'Error creating user', error });
    return errorResponse(res, "", 'error creating user  ', 500);

  }
};
