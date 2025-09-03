import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import { isValidObjectId } from 'mongoose';
import Customer from '../models/Customer.model';
import { validateCustomFields } from '../utils/customFieldValidation';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

const customerSchema = z.object({
  fixedFields: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    company: z.string().optional(),
  }),
  customFields: z.record(z.any()).optional(),
});

export const createCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { fixedFields, customFields = {} } = customerSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'customers', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    const customer = new Customer({
      tenantId,
      fixedFields,
      customFields,
    });
    await customer.save();

    logger.info(`Customer created: ${fixedFields.name} for tenant ${tenantId}`);
    res.status(201).json({ message: 'Customer created successfully', customer });
  } catch (error) {
    logger.error(`Create customer error: ${error}`);
    next(error);
  }
};

export const getCustomers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const customers = await Customer.find({ tenantId });
    logger.info(`Fetched customers for tenant ${tenantId}`);
    res.json({ message: 'Customers fetched successfully', customers });
  } catch (error) {
    logger.error(`Get customers error: ${error}`);
    next(error);
  }
};

export const updateCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const customerId = req.params.id;
    if (!isValidObjectId(customerId)) {
      res.status(400).json({ message: 'Invalid Customer ID' });
      return;
    }

    const { fixedFields, customFields = {} } = customerSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'customers', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, tenantId },
      { $set: { fixedFields, customFields } },
      { new: true, runValidators: true }
    );

    if (!customer) {
      res.status(404).json({ message: 'Customer not found or not authorized to update' });
      return;
    }

    logger.info(`Customer updated: ${customerId} for tenant ${tenantId}`);
    res.json({ message: 'Customer updated successfully', customer });
  } catch (error) {
    logger.error(`Update customer error: ${error}`);
    next(error);
  }
};

export const getCustomerById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const customerId = req.params.id;
    const customer = await Customer.findById(customerId);
    if(!customer){
      res.status(401).json({message: 'Customer not found'});
    }
    res.json({ message: 'Customers fetched successfully', customer });
  } catch (error) {
    logger.error(`Get customers error: ${error}`);
    next(error);
  }
}

export const deleteCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const customerId = req.params.id;
    if (!isValidObjectId(customerId)) {
      res.status(400).json({ message: 'Invalid Customer ID' });
      return;
    }

    const customer = await Customer.findOneAndDelete({ _id: customerId, tenantId });

    if (!customer) {
      res.status(404).json({ message: 'Customer not found' });
      return;
    }

    logger.info(`Customer deleted: ${customerId} for tenant ${tenantId}`);
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    logger.error(`Delete customer error: ${error}`);
    next(error);
  }
};