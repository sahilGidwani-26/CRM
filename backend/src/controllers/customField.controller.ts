import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import CustomField from '../models/CustomField.model';
import { logger } from '../utils/logger';
import { successResponse, errorResponse } from '../utils/response';

const fixedFieldsConfig: Record<string, any[]> = {
  leads: [
    { name: 'name', label: 'Name', type: 'string', required: true },
    { name: 'email', label: 'Email', type: 'email', required: false },
    { name: 'phone', label: 'Phone', type: 'string', required: false },
    { name: 'status', label: 'Status', type: 'dropdown', options: ['new', 'contacted', 'qualified', 'lost'], required: false },
    { name: 'source', label: 'Source', type: 'string', required: false },
    { name: 'followUpDate', label: 'Follow-Up Date', type: 'date', required: false },
    { name: 'leadType', label: 'Lead Type', type: 'string', required: false },
    { name: 'leadSource', label: 'Lead Source', type: 'string', required: false },
    { name: 'referredBy', label: 'Referred By', type: 'string', required: false },
    { name: 'nextFollowUp', label: 'Next Follow-Up', type: 'date', required: false },
    { name: 'assignee', label: 'Assignee', type: 'string', required: false },
  ],
  inventory: [
    { name: 'productName', label: 'Product Name', type: 'string', required: true },
    { name: 'sku', label: 'SKU', type: 'string', required: true },
    { name: 'quantity', label: 'Quantity', type: 'number', required: true },
    { name: 'unitPrice', label: 'Unit Price', type: 'number', required: true },
    { name: 'category', label: 'Category', type: 'string', required: false },
  ],
  jobs: [
    { name: 'customer', label: 'Customer', type: 'string', required: true },
    { name: 'source', label: 'Source', type: 'string', required: true },
    { name: 'referredBy', label: 'Referred By', type: 'string', required: false },
    { name: 'serviceType', label: 'Service Type', type: 'dropdown', options: ['Carried by User', 'Courier', 'On Site', 'Pickup'], required: true },
    { name: 'jobType', label: 'Job Type', type: 'dropdown', options: ['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], required: true },
    { name: 'assignee', label: 'Assignee', type: 'string', required: true },
    { name: 'title', label: 'Title', type: 'string', required: true },
    { name: 'description', label: 'Description', type: 'string', required: false },
    { name: 'priority', label: 'Priority', type: 'dropdown', options: ['low', 'medium', 'high'], required: false },
    { name: 'dueDate', label: 'Due Date', type: 'date', required: false },
    { name: 'comments', label: 'Comments', type: 'array', required: false },
  ],
  // Add more modules as needed
};

const customFieldSchema = z.object({
  module: z.enum(['leads', 'inventory', 'jobs', 'customers', 'tasks', 'sales_orders']),
  name: z.string().min(1, 'Field key is required'),
  label: z.string().min(1, 'Field label is required'),
  type: z.enum(['string', 'number', 'date', 'dropdown', 'boolean', 'file']),
  required: z.boolean().optional(),
  options: z.array(z.string()).optional().refine(
    (val) => val !== undefined && val.length > 0 || val === undefined,
    { message: 'Options are required for dropdown fields' }
  ),
});

export const createCustomField = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const data = customFieldSchema.parse(req.body);

    // Ensure options are provided for dropdown fields
    if (data.type === 'dropdown' && (!data.options || data.options.length === 0)) {
      res.status(400).json({ message: 'Options are required for dropdown fields' });
      return;
    }

    const existingField = await CustomField.findOne({ tenantId, module: data.module, name: data.name });
    if (existingField) {
      res.status(409).json({ message: 'Field already exists' });
      return;
    }

    const customField = new CustomField({
      tenantId,
      ...data,
      options: data.options || [], // Ensure options is always an array
    });
    await customField.save();

    logger.info(`Custom field created: ${data.name} for ${data.module} in tenant ${tenantId}`);
    res.status(201).json({ message: 'Custom field created successfully', customField });
  } catch (error) {
    logger.error(`Create custom field error: ${error}`);
    next(error);
  }
};

export const getCustomFields = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const module = req.query.module as string;
    if (!module) {
      res.status(400).json({ message: 'Module is required' });
      return;
    }

    const fields = await CustomField.find({ tenantId, module });
    res.json({ message: 'Custom fields fetched successfully', fields });
  } catch (error) {
    logger.error(`Get custom fields error: ${error}`);
    next(error);
  }
};

const getFieldsSchema = z.object({
  module: z.enum(['leads', 'inventory', 'jobs', 'customers', 'tasks', 'sales_orders']),
});

export const getFieldsForModule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { module } = getFieldsSchema.parse(req.params);

    // Fetch custom fields
    const customFields = await CustomField.find({ tenantId, module });

    // Get fixed fields for the module
    const fixedFields = fixedFieldsConfig[module] || [];

    logger.info(`Fetched fields for module ${module} for tenant ${tenantId}`);
    res.json({
      message: 'Fields fetched successfully',
      fixedFields,
      customFields: customFields.map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        required: f.required,
        options: f.options,
      })),
    });
  } catch (error) {
    logger.error(`Get fields error: ${error}`);
    next(error);
  }
};

export const deleteCustomField = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { id } = req.params;
    const deletedField = await CustomField.findOneAndDelete({ _id: id, tenantId });

    if (!deletedField) {
      res.status(404).json({ message: 'Custom field not found' });
      return;
    }

    logger.info(`Custom field deleted: ${id} for tenant ${tenantId}`);
    res.json({ message: 'Custom field deleted successfully' });
  } catch (error) {
    logger.error(`Delete custom field error: ${error}`);
    next(error);
  }
};