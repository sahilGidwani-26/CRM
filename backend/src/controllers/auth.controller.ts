// controllers/user.controller.ts
import { Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import Tenant from '../models/Tenant.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';
import { logger } from '../utils/logger';
import { successResponse, errorResponse } from '../utils/response';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  subdomain: z.string().min(1, 'Subdomain is required'),
});

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'sales', 'technician'], { message: 'Invalid role' }),
  subdomain: z.string().min(1, 'Subdomain is required'),
});

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, subdomain } = loginSchema.parse(req.body);

    // Find tenant by subdomain
    const tenant = await Tenant.findOne({ subdomain });
    if (!tenant || tenant.status !== 'active') {
      logger.error(`Login failed: Tenant not found or inactive for subdomain ${subdomain}`);
      return errorResponse(res, null, 'Tenant not found or inactive', 404);
    }

    // Find user under the tenant
    const user = await User.findOne({ email, tenantId: tenant._id }).populate('tenantId');
    if (!user) {
      logger.error(`Login failed: User not found for email ${email}`);
      return errorResponse(res, null, 'Invalid email or password', 401);
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.error(`Login failed: Invalid password for email ${email}`);
      return errorResponse(res, null, 'Invalid email or password', 401);
    }

    // Generate JWT with user field
    const jwtSecret = process.env.JWT_SECRET || 'defaultSecret'; // Ensure secret is defined
    if (!jwtSecret) {
      logger.error('JWT_SECRET is not defined in environment variables');
      return errorResponse(res, null, 'Internal server error', 500);
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        tenantId: tenant._id.toString(),
        role: user.role,
        email: user.email,
        user: user.name || user.email, // Use name as user, fallback to email if name is missing
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    logger.info(`User logged in: ${email} (${subdomain})`);
    return successResponse(
      res,
      {
        success: true,
        message: 'User logged in successfully',
        data: {
          token,
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
          },
          tenant: {
            id: tenant._id.toString(),
            companyName: tenant.companyName,
            subdomain: tenant.subdomain,
            logoUrl: tenant.logoUrl,
            status: tenant.status,
            modules: tenant.modules,
          },
        },
        error: null,
      },
      "200"
    );
  } catch (error) {
    logger.error(`Login error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return errorResponse(res, error, 'Failed to log in user', 400);
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const requesterRole = req.user?.role || '';
    if (!['superadmin', 'admin'].includes(requesterRole)) {
      logger.error(`Unauthorized registration attempt by: ${req.user?.email}`);
      return errorResponse(res, null, 'Only SuperAdmin or Admin can register users', 403);
    }

    const { name, email, password, role, subdomain } = registerSchema.parse(req.body);

    // Find tenant by subdomain
    const tenant = await Tenant.findOne({ subdomain });
    if (!tenant || tenant.status !== 'active') {
      logger.error(`Registration failed: Tenant not found or inactive for subdomain ${subdomain}`);
      return errorResponse(res, null, 'Tenant not found or inactive', 404);
    }

    // Ensure tenant admin can only register users for their own tenant
    if (requesterRole === 'admin' && req.user?.tenantId?.toString() !== tenant._id.toString()) {
      logger.error(`Unauthorized: Admin ${req.user?.email} cannot register users for tenant ${subdomain}`);
      return errorResponse(res, null, 'Unauthorized to register users for this tenant', 403);
    }

    // Check user limit
    const plan = await SubscriptionPlan.findById(tenant.subscriptionPlan);
    if (!plan) {
      return errorResponse(res, null, 'Subscription plan not found', 400);
    }
    const userCount = await User.countDocuments({ tenantId: tenant._id });
    if (plan.maxUsers && userCount >= plan.maxUsers) {
      logger.warn(`Registration blocked: Max users reached for tenant ${tenant._id}`);
      return errorResponse(res, null, 'Maximum user limit reached', 400);
    }

    // Check for existing user
    const existingUser = await User.findOne({ email, tenantId: tenant._id });
    if (existingUser) {
      logger.error(`Registration failed: Email ${email} already exists`);
      return errorResponse(res, null, 'Email already exists', 409);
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

    logger.info(`User registered: ${email} for tenant ${subdomain}`);
    return successResponse(
      res,
      {
        id: user._id,
        name,
        email,
        role,
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    logger.error(`Register error: ${error}`);
    return errorResponse(res, error, 'Failed to register user', 500);
  }
};