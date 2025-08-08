// import { Request, Response } from 'express';
// import z from 'zod';
// import CustomField from '../models/CustomField.model';
// import { logger } from '../utils/logger';
// import { errorResponse, successResponse } from '../utils/response';

// const customFieldSchema = z.object({
//   module: z.enum(['jobs', 'inventory', 'leads', 'tasks']),
//   name: z.string().min(1),
//   type: z.enum(['string', 'number', 'date', 'dropdown', 'boolean', 'file']),
//   required: z.boolean().optional(),
//   options: z.array(z.string()).optional(),
// });

// export const createCustomField = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const data = customFieldSchema.parse(req.body);
//     const existingField = await CustomField.findOne({ tenantId, module: data.module, name: data.name });
//     if (existingField) return errorResponse(res, null, 'Field already exists', 409);

//     const customField = new CustomField({
//       tenantId,
//       ...data,
//     });
//     await customField.save();

//     logger.info(`Custom field created: ${data.name} for ${data.module} in tenant ${tenantId}`);
//     return successResponse(res, customField, 'Custom field created successfully', 201);
//   } catch (error) {
//     logger.error(`Create custom field error: ${error}`);
//     return errorResponse(res, error, 'Failed to create custom field', 400);
//   }
// };

// export const getCustomFields = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const module = req.query.module as string;
//     const fields = await CustomField.find({ tenantId, module });
//     return successResponse(res, fields, 'Custom fields fetched successfully');
//   } catch (error) {
//     logger.error(`Get custom fields error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch custom fields', 500);
//   }
// };


import { Request, Response } from 'express';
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
    { name: 'leadName', label: 'Lead Name', type: 'string', required: false },
    { name: 'leadSource', label: 'Lead Source', type: 'string', required: false },
    { name: 'referredBy', label: 'Referred By', type: 'string', required: false },
    { name: 'mobile', label: 'Mobile', type: 'string', required: false },
    { name: 'contactPerson', label: 'Contact Person', type: 'string', required: false },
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
    { name: 'category', label: 'Category', type: 'string', required: false },
    { name: 'serviceInfo', label: 'Service Info', type: 'object', required: false },
    { name: 'status', label: 'Status', type: 'dropdown', options: ['open', 'in-progress', 'completed'], required: false },
    { name: 'title', label: 'Title', type: 'string', required: true },
    { name: 'description', label: 'Description', type: 'string', required: false },
    { name: 'priority', label: 'Priority', type: 'dropdown', options: ['low', 'medium', 'high'], required: false },
    { name: 'dueDate', label: 'Due Date', type: 'date', required: false },
    { name: 'comments', label: 'Comments', type: 'array', required: false },
  ],
  // Add for customers, sales_orders, etc.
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

export const createCustomField = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const data = customFieldSchema.parse(req.body);

    // Ensure options are provided for dropdown fields
    if (data.type === 'dropdown' && (!data.options || data.options.length === 0)) {
      return errorResponse(res, null, 'Options are required for dropdown fields', 400);
    }

    const existingField = await CustomField.findOne({ tenantId, module: data.module, name: data.name });
    if (existingField) return errorResponse(res, null, 'Field already exists', 409);

    const customField = new CustomField({
      tenantId,
      ...data,
      options: data.options || [], // Ensure options is always an array
    });
    await customField.save();

    logger.info(`Custom field created: ${data.name} for ${data.module} in tenant ${tenantId}`);
    return successResponse(res, customField, 'Custom field created successfully', 201);
  } catch (error) {
    logger.error(`Create custom field error: ${error}`);
    return errorResponse(res, error, 'Failed to create custom field', 400);
  }
};

export const getCustomFields = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const module = req.query.module as string;
    if (!module) return errorResponse(res, null, 'Module is required', 400);

    const fields = await CustomField.find({ tenantId, module });
    return successResponse(res, fields, 'Custom fields fetched successfully');
  } catch (error) {
    logger.error(`Get custom fields error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch custom fields', 500);
  }
};

const getFieldsSchema = z.object({
  module: z.enum(['leads', 'inventory', 'jobs', 'customers', 'tasks', 'sales_orders']),
});

export const getFieldsForModule = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const { module } = getFieldsSchema.parse(req.params);

    // Fetch custom fields
    const customFields = await CustomField.find({ tenantId, module });

    // Get fixed fields for the module
    const fixedFields = fixedFieldsConfig[module] || [];

    logger.info(`Fetched fields for module ${module} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        fixedFields,
        customFields: customFields.map((f) => ({
          name: f.name,
          label: f.label,
          type: f.type,
          required: f.required,
          options: f.options,
        })),
      },
      'Fields fetched successfully'
    );
  } catch (error) {
    logger.error(`Get fields error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch fields', 500);
  }
};

export const deleteCustomField = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const { id } = req.params;
    const deletedField = await CustomField.findOneAndDelete({ _id: id, tenantId });

    if (!deletedField) {
      return errorResponse(res, null, 'Custom field not found', 404);
    }

    logger.info(`Custom field deleted: ${id} for tenant ${tenantId}`);
    return successResponse(res, null, 'Custom field deleted successfully');
  } catch (error) {
    logger.error(`Delete custom field error: ${error}`);
    return errorResponse(res, error, 'Failed to delete custom field', 500);
  }
};