import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import { isValidObjectId } from 'mongoose';
import Inventory from '../models/Inventory.model';
import { validateCustomFields } from '../utils/customFieldValidation';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

const inventorySchema = z.object({
  fixedFields: z.object({
    productName: z.string().min(1, 'Product name is required'),
    sku: z.string().min(1, 'SKU is required'),
    quantity: z.number().min(0, 'Quantity must be non-negative'),
    unitPrice: z.number().min(0, 'Unit price must be non-negative'),
  }),
  customFields: z.record(z.any()).optional(),
});

export const createInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { fixedFields, customFields = {} } = inventorySchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'inventory', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    const inventory = new Inventory({
      tenantId,
      fixedFields,
      customFields,
    });
    await inventory.save();

    logger.info(`Inventory created: ${fixedFields.productName} for tenant ${tenantId}`);
    res.status(201).json({ message: 'Inventory created successfully', inventory });
  } catch (error) {
    logger.error(`Create inventory error: ${error}`);
    next(error);
  }
};

export const getInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const inventory = await Inventory.find({ tenantId }).select('-__v');
    logger.info(`Fetched inventory for tenant ${tenantId}`);
    res.json({ message: 'Inventory fetched successfully', inventory });
  } catch (error) {
    logger.error(`Get inventory error: ${error}`);
    next(error);
  }
};

export const updateInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const inventoryId = req.params.id;
    if (!isValidObjectId(inventoryId)) {
      res.status(400).json({ message: 'Invalid Inventory ID' });
      return;
    }

    const { fixedFields, customFields = {} } = inventorySchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'inventory', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    const inventory = await Inventory.findOneAndUpdate(
      { _id: inventoryId, tenantId },
      { $set: { fixedFields, customFields } },
      { new: true, runValidators: true }
    );

    if (!inventory) {
      res.status(404).json({ message: 'Inventory not found or not authorized to update' });
      return;
    }

    logger.info(`Inventory updated: ${inventoryId} for tenant ${tenantId}`);
    res.json({ message: 'Inventory updated successfully', inventory });
  } catch (error) {
    logger.error(`Update inventory error: ${error}`);
    next(error);
  }
};

export const deleteInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const inventoryId = req.params.id;
    if (!isValidObjectId(inventoryId)) {
      res.status(400).json({ message: 'Invalid Inventory ID' });
      return;
    }

    const inventory = await Inventory.findOneAndDelete({ _id: inventoryId, tenantId });

    if (!inventory) {
      res.status(404).json({ message: 'Inventory not found' });
      return;
    }

    logger.info(`Inventory deleted: ${inventoryId} for tenant ${tenantId}`);
    res.json({ message: 'Inventory deleted successfully' });
  } catch (error) {
    logger.error(`Delete inventory error: ${error}`);
    next(error);
  }
};