import { NextFunction, Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import Tenant from '../models/Tenant.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';
import { logger } from '../utils/logger';
import { successResponse, errorResponse } from '../utils/response';
import Employee from '../models/Employee.model';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'sales', 'technician'], { message: 'Invalid role' }),
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Find user by email
    const user = await Employee.findOne({ email });
    if (!user) {
      logger.error(`Login failed: User not found for email ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Verify tenant
    const tenant = await Tenant.findById(user.tenantId);
    if (!tenant || tenant.status !== 'active') {
      logger.error(`Login failed: Tenant not found or inactive for user ${email}`);
      res.status(404).json({ message: 'Tenant not found or inactive' });
      return;
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.error(`Login failed: Invalid password for email ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, tenantId: user.tenantId },
      process.env.JWT_SECRET || 'defaultSecret',
      { expiresIn: '24h' }
    );

    logger.info(`User logged in: ${email}`);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      tenant: { id: tenant._id, companyName: tenant.companyName },
    });
  } catch (error) {
    logger.error(`Login error: ${error}`);
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role, tenantId } = registerSchema.parse(req.body);
    const requesterRole = req.user?.role;

    // Find tenant by tenantId
    const tenant = await Tenant.findById(tenantId);
    if (!tenant || tenant.status !== 'active') {
      logger.error(`Registration failed: Tenant not found or inactive for tenantId ${tenantId}`);
      res.status(404).json({ message: 'Tenant not found or inactive' });
      return;
    }

    // Ensure tenant admin can only register users for their own tenant
    if (requesterRole === 'admin' && req.user?.tenantId?.toString() !== tenant._id.toString()) {
      logger.error(`Unauthorized: Admin ${req.user?.email} cannot register users for tenant ${tenantId}`);
      res.status(403).json({ message: 'Unauthorized to register users for this tenant' });
      return;
    }

    // Check user limit
    const plan = await SubscriptionPlan.findById(tenant.subscriptionPlan);
    if (!plan) {
      res.status(400).json({ message: 'Subscription plan not found' });
      return;
    }
    const userCount = await User.countDocuments({ tenantId: tenant._id });
    if (plan.maxUsers && userCount >= plan.maxUsers) {
      logger.warn(`Registration blocked: Max users reached for tenant ${tenant._id}`);
      res.status(400).json({ message: 'Maximum user limit reached' });
      return;
    }

    // Check for existing user
    const existingUser = await User.findOne({ email, tenantId: tenant._id });
    if (existingUser) {
      logger.error(`Registration failed: Email ${email} already exists`);
      res.status(409).json({ message: 'Email already exists' });
      return;
    }

    // Create user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      tenantId: tenant._id,
      name,
      email,
      password: hashedPassword,
      role,
    });

    await user.save();

    logger.info(`User registered: ${email} for tenant ${tenantId}`);
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (error) {
    logger.error(`Register error: ${error}`);
    next(error);
  }
};

export const unifiedLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Check User model (admin)
    let user = await User.findOne({ email }).populate('tenantId');
    let userType: 'admin' | 'employee' = 'admin';
    let loginUser: any = user;

    // If not found in User, check Employee model
    if (!user) {
      loginUser = await Employee.findOne({ email });
      userType = 'employee';
    }

    if (!loginUser) {
      logger.error(`Unified login failed: No user/employee found for email ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Verify tenant
    const tenant = await Tenant.findById(loginUser.tenantId);
    if (!tenant) {
      logger.error(`Unified login failed: Tenant not found or inactive for email ${email}`);
      res.status(404).json({ message: 'Tenant not found or inactive' });
      return;
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, loginUser.password);
    if (!isMatch) {
      logger.error(`Unified login failed: Invalid password for email ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Generate JWT
    const token = jwt.sign(
      { id: loginUser._id, email: loginUser.email, role: loginUser.role, tenantId: loginUser.tenantId, userType },
      process.env.JWT_SECRET || 'defaultSecret',
      { expiresIn: '24h' }
    );

    logger.info(`${userType.charAt(0).toUpperCase() + userType.slice(1)} logged in: ${email}`);
    res.json({
      token,
      user: {
        id: loginUser._id,
        name: loginUser.name,
        email: loginUser.email,
        role: loginUser.role,
        userType,
        ...(userType === 'employee' && {
          phone: loginUser.phone,
          jobTitle: loginUser.jobTitle,
          department: loginUser.department,
        }),
      },
      tenant: {
        id: tenant._id,
        companyName: tenant.companyName,
      },
    });
  } catch (error) {
    logger.error(`Unified login error: ${error}`);
    next(error);
  }
};