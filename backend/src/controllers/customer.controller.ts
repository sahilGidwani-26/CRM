import { Request, Response } from 'express';
import z from 'zod';
import Customer from '../models/Customer.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';

const customerSchema = z.object({
  customerName: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  gstNumber: z.string().optional(),
});

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const data = customerSchema.parse(req.body);
    const customer = new Customer({
      ...data,
      tenantId: req.tenant?._id,
    });
    await customer.save();
    // email code goes here
    logger.info(`Customer created: ${data.companyName} for tenant ${req.tenant?._id}`);
    // res.status(201).json(customer);
    return successResponse(res, "", 'customer created successfully', 200);
  } catch (error) {
    logger.error(`Create customer error: ${error}`);
    // res.status(500).json({ message: 'Error creating customer', error });
    return errorResponse(res, "", 'error creating customer', 400);
  }
};

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const customers = await Customer.find({ tenantId: req.tenant?._id }).populate("tenantId");
    // console.log();

    console.log("customers from fetch controller", customers);
    // console.log(" tenantId: req.tenant?._id", req.tenant?._id);

    res.json({ message: "All Customers Fetch Success", customers });
  } catch (error) {
    logger.error(`Get customers error: ${error}`);
    // res.status(500).json({ message: 'Error fetching customers', error });
    return errorResponse(res, "", 'fetching error to customers ', 400);
  }
};
