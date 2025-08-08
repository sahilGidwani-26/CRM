import { Request, Response } from 'express';
import z from 'zod';
import Category from '../models/Category.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import InventoryModel from 'src/models/Inventory.model';
import JobsModel from 'src/models/Jobs.model';

const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  type: z.enum(['inventory', 'job'], { message: 'Invalid category type' }),
  description: z.string().optional(),
});

export const createCategory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const data = categorySchema.parse(req.body);
    const category = new Category({
      ...data,
      tenantId,
    });
    await category.save();

    logger.info(`Category created: ${data.name} (${data.type}) for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: category._id,
        name: category.name,
        type: category.type,
        description: category.description,
      },
      'Category created successfully',
      201
    );
  } catch (error) {
    logger.error(`Create category error: ${error}`);
    return errorResponse(res, error, 'Failed to create category', 400);
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const type = req.query.type as string; // Optional query param to filter by type (inventory or job)
    const query = { tenantId, ...(type && { type }) };
    const categories = await Category.find(query);
    logger.info(`Fetched categories for tenant ${tenantId}`);
    return successResponse(res, categories, 'Categories fetched successfully');
  } catch (error) {
    logger.error(`Get categories error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch categories', 500);
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const categoryId = req.params.id;
    const data = categorySchema.parse(req.body);

    const updatedCategory = await Category.findOneAndUpdate(
      { _id: categoryId, tenantId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      return errorResponse(res, null, 'Category not found', 404);
    }

    logger.info(`Category updated: ${updatedCategory.name} for tenant ${tenantId}`);
    return successResponse(res, updatedCategory, 'Category updated successfully');
  } catch (error) {
    logger.error(`Update category error: ${error}`);
    return errorResponse(res, error, 'Failed to update category', 400);
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const categoryId = req.params.id;
    const category = await Category.findOneAndDelete({ _id: categoryId, tenantId });

    if (!category) {
      return errorResponse(res, null, 'Category not found', 404);
    }

    // Optionally, handle dependencies (e.g., set category to null for Inventory/Job records)
    await Promise.all([
      InventoryModel.updateMany({ category: categoryId, tenantId }, { $unset: { category: '' } }),
      JobsModel.updateMany({ category: categoryId, tenantId }, { $unset: { category: '' } }),
    ]);

    logger.info(`Category deleted: ${categoryId} for tenant ${tenantId}`);
    return successResponse(res, null, 'Category deleted successfully');
  } catch (error) {
    logger.error(`Delete category error: ${error}`);
    return errorResponse(res, error, 'Failed to delete category', 500);
  }
};