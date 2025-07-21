import { Request, Response } from 'express-serve-static-core';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import z from 'zod';
import User from '../models/User.model';
import Tenant from '../models/Tenant.model';
import { logger } from '../utils/logger';
import { errorResponse, } from 'src/utils/response';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'sales', 'technician']),
  subdomain: z.string().min(1),
});

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await User.findOne({ email }).populate('tenantId');

    if (!user) {
      logger.error(`Login failed: User not found for email ${email}`);
      // return res.status(400).json({ message: 'User not found' });
      return errorResponse(res, "", 'Failed to login ', 400);
      // res.status(200).json({ status: 200, message: "Create Success" })

    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.error(`Login failed: Invalid password for email ${email}`);
      // return res.status(401).json({ message: 'Invalid credentials' });
      return errorResponse(res, "", 'failed to Invalid password', 401);
    }

    const token = jwt.sign(
      {
        id: user._id,
        tenantId: (user.tenantId as any)?._id,
        role: user.role,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    logger.info(`User logged in: ${email}`);
    res.json({ token });
  } catch (error) {
    logger.error(`Login error: ${error}`);
    // res.status(400).json({ message: 'Validation error', error });
    return errorResponse(res, "", 'validation err', 401)
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const requesterRole = req.user?.role || '';
    console.log(req.user)
    if (!['superadmin', 'admin'].includes(requesterRole)) {
      logger.error('Unauthorized: Only SuperAdmins or Admins can register users');
      // return res.status(403).json({ message: 'Unauthorized' });
      return errorResponse(res, "", 'unauthorized', 401)
    }

    const { name, email, password, role, subdomain } = registerSchema.parse(req.body);

    const tenant = await Tenant.findOne({ subdomain });
    if (!tenant) {
      logger.error(`Registration failed: Tenant not found for subdomain ${subdomain}`);
      // return res.status(400).json({ message: 'Tenant not found' });
      return errorResponse(res, "", 'registration failed', 400)
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      logger.error(`Registration failed: Email ${email} already exists`);
      // return res.status(400).json({ message: 'Email already exists' });
      return errorResponse(res, "", 'regisration email failed', 400)
    }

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
    res.status(201).json({ message: 'User created' });
  } catch (error) {
    logger.error(`Register error: ${error}`);
    // res.status(500).json({ message: 'Error creating user', error });
    return errorResponse(res, "", 'error creating user', 401)
  }
};
