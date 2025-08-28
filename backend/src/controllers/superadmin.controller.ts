import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Tenant from '../models/Tenant.model';
import User from '../models/User.model';
import Customer from '../models/Customer.model';
import Lead from '../models/Lead.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';
import { subscriptionPlanSchema } from '../validators/schemas';

const superAdminRegisterSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

const superAdminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const createSubscriptionSchema = z.object({
  companyName: z.string().min(1),
  plan: z.string().min(1),
  billingCycle: z.enum(['monthly', 'yearly', 'quarterly', 'half-yearly']),
  startDate: z.string(),
  endDate: z.string().optional(),
  adminName: z.string().min(1),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(6),
});

export const registerSuperAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password } = superAdminRegisterSchema.parse(req.body);
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400).json({ message: 'Email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const superadmin = new User({ name, email, password: hashedPassword, role: 'superadmin' });
    await superadmin.save();

    logger.info(`SuperAdmin registered: ${email}`);
    res.status(201).json({ message: 'SuperAdmin created' });
  } catch (error) {
    logger.error(`SuperAdmin registration error: ${error}`);
    next(error);
  }
};

export const loginSuperAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    console.log("🟡 Login body =>", req.body);
    const { email, password } = superAdminLoginSchema.parse(req.body);

    const user = await User.findOne({ email });
    if (!user || user.role !== 'superadmin') {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'defaultSecret',
      { expiresIn: '24h' }
    );

    logger.info(`SuperAdmin logged in: ${email}`);
    res.json({ token });
  } catch (error) {
    logger.error(`SuperAdmin login error: ${error}`);
    next(error);
  }
};

export const createSubscriptionPlan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = subscriptionPlanSchema.parse(req.body);

    const exists = await SubscriptionPlan.findOne({ name: data.name });
    if (exists) {
      res.status(409).json({ message: 'Plan name already exists' });
      return;
    }

    const plan = new SubscriptionPlan(data);
    await plan.save();

    logger.info(`Subscription plan created: ${data.name}`);
    res.status(201).json({ message: 'Plan created', plan });
  } catch (error) {
    logger.error(`Create subscription plan error: ${error}`);
    next(error);
  }
};

export const updateSubscriptionPlan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const data = subscriptionPlanSchema.parse(req.body);

    const plan = await SubscriptionPlan.findByIdAndUpdate(id, data, { new: true });
    if (!plan) {
      res.status(404).json({ message: 'Subscription plan not found' });
      return;
    }

    res.json({ message: 'Subscription plan updated', plan });
  } catch (error) {
    logger.error(`Update subscription plan error: ${error}`);
    next(error);
  }
};

export const createSubscription = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createSubscriptionSchema.parse(req.body);

    const plan = await SubscriptionPlan.findById(data.plan);
    if (!plan) {
      res.status(404).json({ message: 'Subscription plan not found' });
      return;
    }

    const tenant = new Tenant({
      companyName: data.companyName,
      subscriptionPlan: data.plan,
      billingCycle: data.billingCycle,
      subscriptionStart: new Date(data.startDate),
      subscriptionEnd: data.endDate ? new Date(data.endDate) : undefined,
      status: 'active',
      modules: plan.modules,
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

    logger.info(`Subscription created for company: ${data.companyName}`);
    res.status(201).json({ message: 'Subscription created successfully', tenant });
  } catch (error) {
    logger.error(`Create subscription error: ${error}`);
    next(error);
  }
};

export const getAnalytics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
    next(error);
  }
};


export const getSubscriptionPlans = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const plans = await SubscriptionPlan.find().lean();
    logger.info('Fetched all subscription plans');
    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error: any) {
    logger.error(`Error fetching subscription plans: ${error.message}`);
    next(error);
  }
};