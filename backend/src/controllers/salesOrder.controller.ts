import { Request, Response } from 'express';
import z from 'zod';
import SalesOrder from '../models/SalesOrder.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';

const salesOrderSchema = z.object({
  customerId: z.string().min(1),
  orderNumber: z.string().min(1),
  quotationId: z.string().optional(),
  items: z.array(
    z.object({
      description: z.string().min(1),
      quantity: z.number().min(1),
      unitPrice: z.number().min(0),
      total: z.number().min(0),
    })
  ),
  totalAmount: z.number().min(0),
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered']).optional(),
});

export const createSalesOrder = async (req: Request, res: Response) => {
  try {
    const data = salesOrderSchema.parse(req.body);
    const salesOrder = new SalesOrder({
      ...data,
      tenantId: req.tenant?._id,
    });
    await salesOrder.save();
    logger.info(`Sales order created: ${data.orderNumber} for tenant ${req.tenant?._id}`);
    // res.status(201).json(salesOrder);
    return successResponse(res, "", 'AMC created successfully', 200);

  } catch (error) {
    logger.error(`Create sales order error: ${error}`);
    // res.status(500).json({ message: 'Error creating sales order', error });
    return errorResponse(res, "", 'create sale order error', 500);

  }
};

export const getSalesOrders = async (req: Request, res: Response) => {
  try {
    const salesOrders = await SalesOrder.find({ tenantId: req.tenant?._id }).populate('customerId quotationId');
    res.json(salesOrders);
  } catch (error) {
    logger.error(`Get sales orders error: ${error}`);
    // res.status(500).json({ message: 'Error fetching sales orders', error });
    return errorResponse(res, "", 'fetch sale orders  error', 500);
  }
};
