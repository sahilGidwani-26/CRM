import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import Category from '../models/Category.model';
import { logger } from '../utils/logger';
import InventoryModel from '../models/Inventory.model';
import JobsModel from '../models/Jobs.model';

const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  type: z.enum(['inventory', 'job'], { message: 'Invalid category type' }),
  description: z.string().optional(),
});

export const createCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const data = categorySchema.parse(req.body);
    const category = new Category({
      ...data,
      tenantId,
    });
    await category.save();

    logger.info(`Category created: ${data.name} (${data.type}) for tenant ${tenantId}`);
    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    logger.error(`Create category error: ${error}`);
    next(error);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const type = req.query.type as string; // Optional query param to filter by type (inventory or job)
    const query = { tenantId, ...(type && { type }) };
    const categories = await Category.find(query);
    logger.info(`Fetched categories for tenant ${tenantId}`);
    res.json({ message: 'Categories fetched successfully', categories });
  } catch (error) {
    logger.error(`Get categories error: ${error}`);
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const categoryId = req.params.id;
    const data = categorySchema.parse(req.body);

    const updatedCategory = await Category.findOneAndUpdate(
      { _id: categoryId, tenantId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    logger.info(`Category updated: ${updatedCategory.name} for tenant ${tenantId}`);
    res.json({ message: 'Category updated successfully', updatedCategory });
  } catch (error) {
    logger.error(`Update category error: ${error}`);
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const categoryId = req.params.id;
    const category = await Category.findOneAndDelete({ _id: categoryId, tenantId });

    if (!category) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    // Optionally, handle dependencies (e.g., set category to null for Inventory/Job records)
    await Promise.all([
      InventoryModel.updateMany({ category: categoryId, tenantId }, { $unset: { category: '' } }),
      JobsModel.updateMany({ category: categoryId, tenantId }, { $unset: { category: '' } }),
    ]);

    logger.info(`Category deleted: ${categoryId} for tenant ${tenantId}`);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    logger.error(`Delete category error: ${error}`);
    next(error);
  }
};