import { Request, Response, NextFunction } from 'express';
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

export const createEmployee = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenant = req.tenant;
    if (!tenant) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { name, email, phone, aadharNumber, dob, address, bankDetails, password, jobTitle, department, role } = createEmployeeSchema.parse(req.body);
    const data = createEmployeeSchema.parse(req.body);

    console.log(tenant.modules);
    if (!tenant.modules.includes('employees')) {
      res.status(403).json({ message: 'Employee module not available for this tenant' });
      return;
    }

    const plan = await SubscriptionPlan.findById(tenant.subscriptionPlan);
    if (!plan) {
      res.status(400).json({ message: 'Subscription plan not found' });
      return;
    }

    const userCount = await Employee.countDocuments({ tenantId: tenant._id });
    if (plan.maxUsers && userCount >= plan.maxUsers) {
      res.status(400).json({ message: 'Maximum user limit reached' });
      return;
    }

    const existing = await Employee.findOne({ email, tenantId: tenant._id });
    if (existing) {
      res.status(409).json({ message: 'Employee already exists' });
      return;
    }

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
    res.json({ message: 'Employee created successfully', employee });
  } catch (error) {
    logger.error(`Create employee error: ${error}`);
    next(error);
  }
};

export const getEmployees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const employees = await Employee.find({ tenantId: req.tenant?._id }).select(
      'id name email phone jobTitle department role dob aadharNumber address bankDetails'
    );
    res.json({ data: employees });
  } catch (error) {
    logger.error(`Get employees error: ${error}`);
    next(error);
  }
};

export const loginEmployee = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = loginEmployeeSchema.parse(req.body);

    // Find employee by email
    const employee = await Employee.findOne({ email });
    if (!employee) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    // Verify tenant
    const tenant = await Tenant.findById(employee.tenantId);
    if (!tenant) {
      res.status(404).json({ message: 'Tenant not found' });
      return;
    }

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { id: employee._id, email: employee.email, role: employee.role, tenantId: employee.tenantId },
      process.env.JWT_SECRET || 'defaultSecret',
      { expiresIn: '24h' }
    );

    logger.info(`Employee logged in: ${email}`);
    res.json({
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
    });
  } catch (error) {
    logger.error(`Login employee error: ${error}`);
    next(error);
  }
};

export const deleteEmployee = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try{
      const {id} = req.params;

      const employee = await Employee.findOneAndDelete({_id: id, tenantId: req.tenant?._id}, {returnDocument: 'after'});
      if(!employee){
        res.status(404).json({message: "Employee not found"});
        return;
      }

      logger.info(`Employee deleted: ${employee.email} for tenant ${req.tenant?._id}`);
      res.json({ message: 'Employee deleted successfully' });

    }catch(error){
      logger.error(`Delete employee error: ${error}`);
      next(error);
    }
}