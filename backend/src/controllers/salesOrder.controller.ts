import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import SalesOrder, { ISalesOrder } from '../models/SalesOrder.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import { salesOrderSchema } from '../validators/schemas';
import mongoose from 'mongoose';
import { ICustomer } from '../models/Customer.model';
import { ILead } from 'src/models/Lead.model';

// Define a type for the populated SalesOrder document
interface PopulatedSalesOrder extends Omit<ISalesOrder, 'customerId'> {
  customerId: ICustomer & { _id: mongoose.Types.ObjectId };
  leadId: ILead & { _id: mongoose.Types.ObjectId };
}

export const createSalesOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = salesOrderSchema.parse(req.body);
    const salesOrder = new SalesOrder({
      ...data,
      tenantId: req.tenant?._id,
      saleDate: new Date(),
    });
    await salesOrder.save();
    logger.info(`Sales order created: ${data.orderNumber} for tenant ${req.tenant?._id}`);
    res.status(201).json({ message: 'Sales order created successfully', salesOrder });
  } catch (error) {
    logger.error(`Create sales order error: ${error}`);
    next(error);
  }
};

export const getSalesOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const salesOrders = await SalesOrder.find({ tenantId: req.tenant?._id })
      .populate('customerId')
      .populate('leadId')
      .select('customerId orderNumber saleDate referredBy items totalAmount status');

    const transformedOrders = salesOrders.map((order) => {
      const orderObj = order.toObject() as PopulatedSalesOrder;
      return {
        ...orderObj,
        customerName: orderObj.customerId?.fixedFields?.name || orderObj.leadId?.fixedFields?.name || null,
        email: orderObj.customerId?.fixedFields?.email || orderObj.leadId?.fixedFields?.email || null,
        phone: orderObj.customerId?.fixedFields?.phone || orderObj.leadId?.fixedFields?.phone || null,
      };
    });

    res.json({ message: 'Sales orders fetched successfully', transformedOrders });
  } catch (error) {
    logger.error(`Get sales orders error: ${error}`);
    next(error);
  }
};

export const updateSalesOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const updatedSale = await SalesOrder.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedSale) {
      res.status(404).json({ message: 'Sale not found' });
      return;
    }
    res.json({ message: 'Sales order updated successfully', updatedSale });
  } catch (error: any) {
    logger.error(`Update sales order error: ${error}`);
    next(error);
  }
};

export const deleteSalesOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }
    const salesOrderId = req.params.id;
    if (!mongoose.isValidObjectId(salesOrderId)) {
      res.status(400).json({ message: 'Invalid Sales Order ID' });
      return;
    }
    const salesOrder = await SalesOrder.findOneAndDelete({ _id: salesOrderId, tenantId });
    if (!salesOrder) {
      res.status(404).json({ message: 'Sales Order not found' });
      return;
    }
    logger.info(`Sales order deleted: ${salesOrderId} for tenant ${tenantId}`);
    res.json({ message: 'Sales order deleted successfully' });
  } catch (error) {
    logger.error(`Delete sales order error: ${error}`);
    next(error);
  }
};