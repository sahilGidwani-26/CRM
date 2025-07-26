import { Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import Tenant from '../models/Tenant.model';
import User from '../models/User.model';
import Customer from '../models/Customer.model';
import Lead from '../models/Lead.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';

import { logger } from '../utils/logger';
import { subscriptionPlanSchema, createTenantSchema } from '../validators/schemas';
import { BillingCycleEnum } from 'src/constants/enums';
import { errorResponse, successResponse } from 'src/utils/response';

// Validation Schemas
const superAdminRegisterSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

const superAdminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const subscriptionSchema = z.object({
  tenantId: z.string().min(1),
  plan: z.string().min(1),
  billingCycle: z.enum(BillingCycleEnum),
  startDate: z.string(),
  endDate: z.string().optional(),
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

const createSubscriptionSchema = z.object({
  companyName: z.string().min(1),
  subdomain: z.string().min(1),
  plan: z.string().min(1),
  billingCycle: z.enum(BillingCycleEnum),
  startDate: z.string(),
  endDate: z.string().optional(),
  adminName: z.string().min(1),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(6),
});

// Super Admin
export const registerSuperAdmin = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = superAdminRegisterSchema.parse(req.body);
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const superadmin = new User({ name, email, password: hashedPassword, role: 'superadmin' });
    await superadmin.save();

    logger.info(`SuperAdmin registered: ${email}`);
    res.status(201).json({ message: 'SuperAdmin created' });
  } catch (error) {
    logger.error(`SuperAdmin registration error: ${error}`);
    res.status(500).json({ message: 'Error creating SuperAdmin', error });
  }
};

export const loginSuperAdmin = async (req: Request, res: Response) => {
  try {
    console.log("🟡 Login body =>", req.body);
    const { email, password } = superAdminLoginSchema.parse(req.body);
    const user = await User.findOne({ email, role: 'superadmin' });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, tenantId: user.tenantId, role: user.role, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    );
    logger.info(`SuperAdmin logged in: ${email}`);
    res.json({ token });
  } catch (error) {
    logger.error(`SuperAdmin login error: ${error}`);
    // res.status(400).json({ message: 'Validation error', error });
    return errorResponse(res, "", 'superadmin login error', 400);
  }
};

export const createSubscription = async (req: Request, res: Response) => {
  try {
    const {
      companyName, subdomain, plan, billingCycle,
      startDate, endDate, adminName, adminEmail, adminPassword,
    } = createSubscriptionSchema.parse(req.body);

    if (await Tenant.findOne({ subdomain })) {
      return errorResponse(res, "", 'Subdomain already taken', 400);
    }

    const subscriptionPlan = await SubscriptionPlan.findOne({ name: plan, billingCycle });
    if (!subscriptionPlan || subscriptionPlan.status !== 'active') {
      return errorResponse(res, "", 'Invalid or inactive subscription plan', 400);
    }

    const tenant = new Tenant({
      companyName,
      subdomain,
      subscriptionPlan: subscriptionPlan._id,
      billingCycle,
      subscriptionStart: new Date(startDate),
      subscriptionEnd: endDate ? new Date(endDate) : undefined,
      status: 'active',
    });

    await tenant.save();

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const user = new User({
      tenantId: tenant._id,
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
    });

    await user.save();

    logger.info(`Subscription created for tenant: ${subdomain}`);
    return successResponse(res, {
      message: 'Subscription created',
      tenantId: tenant._id,
      subdomain,
      admin: { name: adminName, email: adminEmail },
    }, 'Subscription created successfully', 201);
  } catch (error) {
    logger.error(`Create subscription error: ${error}`);
    return errorResponse(res, "", 'Error creating subscription', 500);
  }
};


export const updateSubscription = async (req: Request, res: Response) => {
  try {
    const { tenantId, plan, billingCycle, startDate, endDate } = subscriptionSchema.parse(req.body);

    const tenant = await Tenant.findByIdAndUpdate(
      tenantId,
      {
        subscriptionPlan: plan,
        billingCycle,
        subscriptionStart: new Date(startDate),
        subscriptionEnd: endDate ? new Date(endDate) : undefined,
      },
      { new: true }
    );

    if (!tenant) {
      // return res.status(404).json({ message: 'Tenant not found' });
      return errorResponse(res, "", 'Tenant not found', 404);
    }

    logger.info(`Subscription updated for tenant ${tenantId}: ${plan}`);
    res.json(tenant);
  } catch (error) {
    logger.error(`Update subscription error: ${error}`);
    // res.status(500).json({ message: 'Error updating subscription', error });
    return errorResponse(res, "", 'error updating subscription', 400);
  }
};
// Only Superadmin can call this
export const createSubscriptionPlan = async (req: Request, res: Response) => {
  try {
    const data = subscriptionPlanSchema.parse(req.body);
    console.log("tenat data from create tenant controller", data);
    const exists = await SubscriptionPlan.findOne({ name: data.name });
    if (exists) return res.status(409).json({ message: 'Plan name already exists' });

    const plan = new SubscriptionPlan({
      ...data,
      status: 'active',
    });

    await plan.save();
    res.status(201).json({ message: 'Plan created', plan });
  } catch (error) {
    logger.error(`Create plan error: ${error}`);
    // res.status(500).json({ message: 'Error creating plan', error });
    return errorResponse(res, "", 'error creating plan', 500);
  }
};


export const updateSubscriptionPlan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = subscriptionPlanSchema.parse(req.body);

    const plan = await SubscriptionPlan.findByIdAndUpdate(id, data, { new: true });
    if (!plan) return res.status(404).json({ message: 'Subscription plan not found' });

    logger.info(`Subscription plan updated: ${data.name}`);
    res.json({ message: 'Subscription plan updated', plan });
  } catch (error) {
    logger.error(`Update subscription plan error: ${error}`);
    // res.status(500).json({ message: 'Error updating subscription plan', error });
    return errorResponse(res, "", 'error updating subscription plan', 400);
  }
};

export const getSubscriptionPlans = async (_: Request, res: Response) => {
  try {
    const plans = await SubscriptionPlan.find();
    res.json(plans);
  } catch (error) {
    logger.error(`Get subscription plans error: ${error}`);
    // res.status(500).json({ message: 'Error fetching subscription plans', error });
    return errorResponse(res, "", 'superadmin login error', 400);
  }
};

// Tenant Management
export const createTenant = async (req: Request, res: Response) => {
  console.log("tenat data from create tenant controller", req.body);
  try {
    const data = createTenantSchema.parse(req.body);

    if (await Tenant.findOne({ subdomain: data.subdomain })) {
      return res.status(409).json({ message: 'Subdomain already taken' });
    }

    const subscriptionPlan = await SubscriptionPlan.findById(data.subscriptionPlanId);
    if (!subscriptionPlan || subscriptionPlan.status !== 'active') {
      // return res.status(400).json({ message: 'Invalid or inactive subscription plan' });
      return errorResponse(res, "", 'invalidl or inactive subscription plan', 400);
    }

    const tenant = new Tenant({
      companyName: data.companyName,
      subdomain: data.subdomain,
      subscriptionPlan: data.subscriptionPlanId,
      billingCycle: subscriptionPlan.billingCycle,
      subscriptionStart: new Date(),
      subscriptionEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      status: 'active',
      modules: data.modules || ['customers', 'leads', 'quotations', 'sales-orders', 'inventory', 'amc', 'tasks'],
      logoUrl: data.logoUrl || '',
      primaryColor: data.primaryColor || '#000000',
      secondaryColor: data.secondaryColor || '#FFFFFF',
    });

    await tenant.save();

    const hashedPassword = await bcrypt.hash(data.adminPassword, 10);
    const user = new User({
      tenantId: tenant._id,
      name: data.adminName,
      email: data.adminEmail,
      password: hashedPassword,
      role: 'admin',
    });

    await user.save();

    logger.info(`Tenant created: ${data.companyName}`);
    // res.status(201).json({
    //   message: 'Tenant created',
    //   tenantId: tenant._id,
    //   subdomain: data.subdomain,
    //   admin: { name: data.adminName, email: data.adminEmail },
    // });
    return successResponse(res, "", 'tenant created', 200);
  } catch (error) {
    logger.error(`Create tenant error: ${error}`);
    // res.status(500).json({ message: 'Error creating tenant', error });
    return errorResponse(res, "", ' error creating tenant', 500);
  }
};

export const getTenants = async (_: Request, res: Response) => {
  try {
    const tenants = await Tenant.find().populate('subscriptionPlan');
    res.json(tenants);
  } catch (error) {
    logger.error(`Get tenants error: ${error}`);
    // res.status(500).json({ message: 'Error fetching tenants', error });
    return errorResponse(res, "", 'error fetching tenants', 500);
  }
};

// Analytics
export const getAnalytics = async (_: Request, res: Response) => {
  try {
    const tenantCount = await Tenant.countDocuments();
    const userCount = await User.countDocuments();
    const customerCount = await Customer.countDocuments();
    const leadCount = await Lead.countDocuments();

    const tenantBreakdown = await Tenant.aggregate([
      { $group: { _id: '$subscriptionPlan', count: { $sum: 1 } } },
    ]);

    res.json({ tenantCount, userCount, customerCount, leadCount, tenantBreakdown });
  } catch (error) {
    logger.error(`Get analytics error: ${error}`);
    // res.status(500).json({ message: 'Error fetching analytics', error });
    return errorResponse(res, "", 'error fetching analytics', 500);
  }
};
