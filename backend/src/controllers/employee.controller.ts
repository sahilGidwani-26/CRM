import { Request, Response } from 'express';
import z from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Employee from '../models/Employee.model';
import Tenant from '../models/Tenant.model';
import { SubscriptionPlan } from '../models/SubscriptionPlan.model';
import { logger } from '../utils/logger';
import { successResponse, errorResponse } from '../utils/response';
import { createEmployeeSchema } from 'src/validators/schemas';

const loginEmployeeSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createEmployee = async (req: Request, res: Response) => {
  try {
    const tenant = req.tenant;
    if (!tenant) return errorResponse(res, null, 'Tenant not found', 401);

    const { name, email, phone, aadharNumber, dob, address, bankDetails, password, jobTitle, department, role } = createEmployeeSchema.parse(req.body);

    if (!tenant.modules.includes('employee')) {
      return errorResponse(res, null, 'Employee module not available for this tenant', 403);
    }

    const plan = await SubscriptionPlan.findById(tenant.subscriptionPlan);
    if (!plan) return errorResponse(res, null, 'Subscription plan not found', 400);

    const userCount = await Employee.countDocuments({ tenantId: tenant._id });
    if (plan.maxUsers && userCount >= plan.maxUsers) {
      return errorResponse(res, null, 'Maximum user limit reached', 400);
    }

    const existing = await Employee.findOne({ email, tenantId: tenant._id });
    if (existing) return errorResponse(res, null, 'Employee already exists', 409);

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      tenantId: tenant._id,
      name,
      email,
      phone,
      aadharNumber,
      dob: new Date(dob),
      address,
      bankDetails,
      password: hashedPassword,
      jobTitle,
      department,
      role,
    });

    logger.info(`Employee created: ${email} for tenant ${tenant._id}`);
    return successResponse(res, { id: employee._id, name, email, role }, 'Employee created successfully');
  } catch (error) {
    logger.error(`Create employee error: ${error}`);
    return errorResponse(res, error, 'Failed to create employee', 500);
  }
};

export const getEmployees = async (req: Request, res: Response) => {
  try {
    const employees = await Employee.find({ tenantId: req.tenant?._id }).select(
      'id name email phone aadharNumber dob address bankDetails jobTitle department role'
    );
    res.status(200).json({ data: employees });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees' });
  }
};

export const loginEmployee = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginEmployeeSchema.parse(req.body);

    // Find employee by email
    const employee = await Employee.findOne({ email });
    if (!employee) return errorResponse(res, null, 'Invalid credentials', 401);

    // Verify tenant
    const tenant = await Tenant.findById(employee.tenantId);
    if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) return errorResponse(res, null, 'Invalid credentials', 401);

    const token = jwt.sign(
      {
        id: employee._id,
        email: employee.email,
        phone: employee.phone,
        role: employee.role,
        tenantId: employee.tenantId,
      },
      process.env.JWT_SECRET || 'defaultSecret',
      { expiresIn: '24h' }
    );

    logger.info(`Employee logged in: ${email}`);
    return successResponse(
      res,
      {
        token,
        user: {
          id: employee._id,
          name: employee.name,
          email: employee.email,
          phone: employee.phone,
          role: employee.role,
          jobTitle: employee.jobTitle,
          department: employee.department,
        },
        tenant: {
          id: tenant._id,
          companyName: tenant.companyName,
        },
      },
      'Employee logged in successfully'
    );
  } catch (error) {
    logger.error(`Login employee error: ${error}`);
    return errorResponse(res, error, 'Failed to log in employee', 500);
  }
};