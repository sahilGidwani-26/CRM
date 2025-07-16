import { Request, Response } from 'express';
import z from 'zod';
import Inventory from '../models/Inventory.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';

const inventorySchema = z.object({
  productName: z.string().min(1),
  sku: z.string().min(1),
  quantity: z.number().min(0),
  unitPrice: z.number().min(0),
});

export const createInventory = async (req: Request, res: Response) => {
  try {
    const data = inventorySchema.parse(req.body);
    const inventory = new Inventory({
      ...data,
      tenantId: req.tenant?._id,
    });
    await inventory.save();
    logger.info(`Inventory created: ${data.productName} for tenant ${req.tenant?._id}`);
    // res.status(201).json(inventory);
    return successResponse(res, "", ' Inventory created successfully', 201);
  } catch (error) {
    logger.error(`Create inventory error: ${error}`);
    // res.status(500).json({ message: 'Error creating inventory', error });
    return errorResponse(res, "", 'error creating inventory ', 500);
  }
};

export const getInventory = async (req: Request, res: Response) => {
  try {
    const inventory = await Inventory.find({ tenantId: req.tenant?._id });
    res.json(inventory);


  } catch (error) {
    logger.error(`Get inventory error: ${error}`);
    // res.status(500).json({ message: 'Error fetching inventory', error });
    return errorResponse(res, "", 'Fetch inventory ', 500);
  }
};
