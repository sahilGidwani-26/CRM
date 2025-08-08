import { Request, Response } from 'express';
import z from 'zod';
import { isValidObjectId } from 'mongoose';
import Inventory from '../models/Inventory.model';
import { validateCustomFields } from '../utils/customFieldValidation';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

const objectIdSchema = z.string().refine((val) => isValidObjectId(val), {
  message: 'Invalid ObjectId format',
});

const inventorySchema = z.object({
  fixedFields: z.object({
    productName: z.string().min(1, 'Product name is required'),
    sku: z.string().min(1, 'SKU is required'),
    quantity: z.number().min(0, 'Quantity must be non-negative'),
    unitPrice: z.number().min(0, 'Unit price must be non-negative'),
  }),
  customFields: z.record(z.any()).optional(),
});

export const createInventory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const { fixedFields, customFields = {} } = inventorySchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'inventory', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    const inventory = new Inventory({
      tenantId,
      fixedFields,
      customFields,
    });
    await inventory.save();

    logger.info(`Inventory created: ${fixedFields.productName} for tenant ${tenantId}`);
    return successResponse(res, inventory, 'Inventory created successfully', 201);
  } catch (error: any) {
    logger.error(`Create inventory error: ${error}`);
    if (error.code === 11000) {
      return errorResponse(res, error, 'This SKU already exists. Please use a unique SKU.', 400);
    }
    return errorResponse(res, error, 'Failed to create inventory', 400);
  }
};

export const getInventory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const inventory = await Inventory.find({ tenantId }).select('-__v');
    logger.info(`Fetched inventory for tenant ${tenantId}`);
    return successResponse(res, inventory, 'Inventory fetched successfully');
  } catch (error) {
    logger.error(`Get inventory error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch inventory', 500);
  }
};

export const updateInventory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const inventoryId = req.params.id;
    if (!isValidObjectId(inventoryId)) return errorResponse(res, null, 'Invalid Inventory ID', 400);

    const { fixedFields, customFields = {} } = inventorySchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'inventory', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    const inventory = await Inventory.findOneAndUpdate(
      { _id: inventoryId, tenantId },
      { $set: { fixedFields, customFields } },
      { new: true, runValidators: true }
    );

    if (!inventory) {
      return errorResponse(res, null, 'Inventory not found or not authorized to update', 404);
    }

    logger.info(`Inventory updated: ${inventoryId} for tenant ${tenantId}`);
    return successResponse(res, inventory, 'Inventory updated successfully');
  } catch (error: any) {
    logger.error(`Update inventory error: ${error}`);
    if (error.code === 11000) {
      return errorResponse(res, error, 'This SKU already exists. Please use a unique SKU.', 400);
    }
    return errorResponse(res, error, 'Failed to update inventory', 400);
  }
};

export const deleteInventory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const inventoryId = req.params.id;
    if (!isValidObjectId(inventoryId)) return errorResponse(res, null, 'Invalid Inventory ID', 400);

    const inventory = await Inventory.findOneAndDelete({ _id: inventoryId, tenantId });

    if (!inventory) {
      return errorResponse(res, null, 'Inventory not found', 404);
    }

    logger.info(`Inventory deleted: ${inventoryId} for tenant ${tenantId}`);
    return successResponse(res, null, 'Inventory deleted successfully');
  } catch (error) {
    logger.error(`Delete inventory error: ${error}`);
    return errorResponse(res, error, 'Failed to delete inventory', 500);
  }
};