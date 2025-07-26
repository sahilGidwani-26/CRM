// controllers/inventory.controller.ts
import { Request, Response } from 'express';
import z from 'zod';
import Inventory from '../models/Inventory.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

const inventorySchema = z.object({
  productName: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  quantity: z.number().min(0, 'Quantity must be non-negative'),
  unitPrice: z.number().min(0, 'Unit price must be non-negative'),
});

export const createInventory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const data = inventorySchema.parse(req.body);
    const inventory = new Inventory({
      ...data,
      tenantId,
    });
    await inventory.save();

    logger.info(`Inventory created: ${data.productName} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: inventory._id,
        productName: inventory.productName,
        sku: inventory.sku,
        quantity: inventory.quantity,
        unitPrice: inventory.unitPrice,
      },
      'Inventory created successfully',
      201
    );
  } catch (error) {
    logger.error(`Create inventory error: ${error}`);
    return errorResponse(res, error, 'Failed to create inventory', 400);
  }
};


export const getInventory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const inventory = await Inventory.find({ tenantId });
    logger.info(`Fetched inventory for tenant ${tenantId}`);
    return successResponse(res, inventory, 'Inventory fetched successfully');
  } catch (error) {
    logger.error(`Get inventory error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch inventory', 500);
  }
};