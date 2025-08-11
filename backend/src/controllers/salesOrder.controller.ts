import { Request, Response } from 'express';
import z from 'zod';
import SalesOrder, { ISalesOrder } from '../models/SalesOrder.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';
import { salesOrderSchema } from 'src/validators/schemas';
import mongoose from 'mongoose'; // Ensure mongoose is imported
import { ICustomer } from '../models/Customer.model'; // Import ICustomer

// Define a type for the populated SalesOrder document
interface PopulatedSalesOrder extends Omit<ISalesOrder, 'customerId'> {
  customerId: ICustomer & { _id: mongoose.Types.ObjectId };
}

export const createSalesOrder = async (req: Request, res: Response) => {
  try {
    const data = salesOrderSchema.parse(req.body);
    const salesOrder = new SalesOrder({
      ...data,
      tenantId: req.tenant?._id,
      saleDate: new Date(),
    });
    await salesOrder.save();
    logger.info(`Sales order created: ${data.orderNumber} for tenant ${req.tenant?._id}`);
    return successResponse(res, salesOrder, 'Sales order created successfully', 201);
  } catch (error) {
    logger.error(`Create sales order error: ${error}`);
    return errorResponse(res, error, 'Failed to create sales order', 500);
  }
};

export const getSalesOrders = async (req: Request, res: Response) => {
  try {
    const salesOrders = await SalesOrder.find({ tenantId: req.tenant?._id })
      .populate('customerId')
      .select('customerId orderNumber saleDate referredBy items totalAmount status');

    // Type assertion to handle populated customerId
    const transformedOrders = salesOrders.map((order) => {
      const orderObj = order.toObject() as PopulatedSalesOrder;
      return {
        ...orderObj,
        customerName: orderObj.customerId.fixedFields.name,
        email: orderObj.customerId.fixedFields.email,
        phone: orderObj.customerId.fixedFields.phone,
      };
    });

    return successResponse(res, transformedOrders, 'Sales orders fetched successfully', 200);
  } catch (error) {
    logger.error(`Get sales orders error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch sales orders', 500);
  }
};