// import { Request, Response } from 'express';
// import z from 'zod';
// import Customer from '../models/Customer.model';
// import { logger } from '../utils/logger';
// import { successResponse, errorResponse } from '../utils/response';

// const customerSchema = z.object({
//   customerName: z.string().min(1, 'Customer name is required'),
//   email: z.string().email('Invalid email address').optional(),
//   phone: z.string().optional(),
//   address: z.string().optional(),
//   gstNumber: z.string().optional(),
//   companyName: z.string().optional(),
//   status: z.enum(['Active', 'Inactive', 'Lead']).optional(), // Add status
// });

// export const createCustomer = async (req: Request, res: Response) => {
//   try {
//     const data = customerSchema.parse(req.body);
//     const tenantId = req.tenant?._id;
//     if (!tenantId) {
//       return errorResponse(res, null, 'Tenant not found', 401);
//     }

//     const customer = new Customer({
//       ...data,
//       tenantId,
//     });
//     await customer.save();

//     logger.info(`Customer created: ${data.customerName} for tenant ${tenantId}`);
//     return successResponse(
//       res,
//       {
//         id: customer._id,
//         customerName: customer.customerName,
//         email: customer.email,
//         phone: customer.phone,
//         address: customer.address,
//         gstNumber: customer.gstNumber,
//         companyName: customer.companyName,
//         status: customer.status, // Include status
//         createdAt: customer.createdAt,
//       },
//       'Customer created successfully',
//       201
//     );
//   } catch (error) {
//     logger.error(`Create customer error: ${error}`);
//     return errorResponse(res, error, 'Failed to create customer', 400);
//   }
// };

// export const getCustomers = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) {
//       return errorResponse(res, null, 'Tenant not found', 401);
//     }

//     const customers = await Customer.find({ tenantId }).populate('tenantId', 'companyName'); // Populate only companyName
//     const transformedCustomers = customers.map((customer) => ({
//       id: customer._id,
//       customerName: customer.customerName,
//       email: customer.email,
//       phone: customer.phone,
//       address: customer.address,
//       gstNumber: customer.gstNumber,
//       status: customer.status,
//       createdAt: customer.createdAt,
//       companyName: customer.companyName || (customer.tenantId as any).companyName, // Fallback to tenant companyName
//     }));
//     logger.info(`Fetched customers for tenant ${tenantId}`);
//     return successResponse(res, transformedCustomers, 'Customers fetched successfully');
//   } catch (error) {
//     logger.error(`Get customers error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch customers', 500);
//   }
// };

// export const updateCustomer = async (req: Request, res: Response) => {
//   try {
//     const data = customerSchema.parse(req.body);
//     const customerId = req.params.id;
//     const tenantId = req.tenant?._id;
//     if (!tenantId) {
//       return errorResponse(res, null, 'Tenant not found', 401);
//     }

//     const updatedCustomer = await Customer.findOneAndUpdate(
//       { _id: customerId, tenantId },
//       data,
//       { new: true }
//     );

//     if (!updatedCustomer) {
//       return errorResponse(res, null, 'Customer not found', 404);
//     }

//     logger.info(`Customer updated: ${customerId} for tenant ${tenantId}`);
//     return successResponse(
//       res,
//       {
//         id: updatedCustomer._id,
//         customerName: updatedCustomer.customerName,
//         email: updatedCustomer.email,
//         phone: updatedCustomer.phone,
//         address: updatedCustomer.address,
//         gstNumber: updatedCustomer.gstNumber,
//         companyName: updatedCustomer.companyName,
//         status: updatedCustomer.status, // Include status
//         createdAt: updatedCustomer.createdAt,
//       },
//       'Customer updated successfully'
//     );
//   } catch (error) {
//     logger.error(`Update customer error: ${error}`);
//     return errorResponse(res, error, 'Failed to update customer', 400);
//   }
// };

// export const deleteCustomer = async (req: Request, res: Response) => {
//   try {
//     const customerId = req.params.id;
//     const tenantId = req.tenant?._id;
//     if (!tenantId) {
//       return errorResponse(res, null, 'Tenant not found', 401);
//     }

//     const deletedCustomer = await Customer.findOneAndDelete({
//       _id: customerId,
//       tenantId,
//     });

//     if (!deletedCustomer) {
//       return errorResponse(res, null, 'Customer not found', 404);
//     }

//     logger.info(`Customer deleted: ${customerId} for tenant ${tenantId}`);
//     return successResponse(res, null, 'Customer deleted successfully');
//   } catch (error) {
//     logger.error(`Delete customer error: ${error}`);
//     return errorResponse(res, error, 'Failed to delete customer', 500);
//   }
// };


import { Request, Response } from 'express';
import z from 'zod';
import { isValidObjectId } from 'mongoose';
import Customer from '../models/Customer.model';
import { validateCustomFields } from '../utils/customFieldValidation';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

const customerSchema = z.object({
  fixedFields: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    company: z.string().optional(),
  }),
  customFields: z.record(z.any()).optional(),
});

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const { fixedFields, customFields = {} } = customerSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'customers', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    const customer = new Customer({
      tenantId,
      fixedFields,
      customFields,
    });
    await customer.save();

    logger.info(`Customer created: ${fixedFields.name} for tenant ${tenantId}`);
    return successResponse(res, customer, 'Customer created successfully', 201);
  } catch (error) {
    logger.error(`Create customer error: ${error}`);
    return errorResponse(res, error, 'Failed to create customer', 400);
  }
};

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const customers = await Customer.find({ tenantId });
    logger.info(`Fetched customers for tenant ${tenantId}`);
    return successResponse(res, customers, 'Customers fetched successfully');
  } catch (error) {
    logger.error(`Get customers error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch customers', 500);
  }
};

export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const customerId = req.params.id;
    if (!isValidObjectId(customerId)) return errorResponse(res, null, 'Invalid Customer ID', 400);

    const { fixedFields, customFields = {} } = customerSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'customers', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, tenantId },
      { $set: { fixedFields, customFields } },
      { new: true, runValidators: true }
    );

    if (!customer) {
      return errorResponse(res, null, 'Customer not found or not authorized to update', 404);
    }

    logger.info(`Customer updated: ${customerId} for tenant ${tenantId}`);
    return successResponse(res, customer, 'Customer updated successfully');
  } catch (error) {
    logger.error(`Update customer error: ${error}`);
    return errorResponse(res, error, 'Failed to update customer', 400);
  }
};

export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const customerId = req.params.id;
    if (!isValidObjectId(customerId)) return errorResponse(res, null, 'Invalid Customer ID', 400);

    const customer = await Customer.findOneAndDelete({ _id: customerId, tenantId });

    if (!customer) {
      return errorResponse(res, null, 'Customer not found', 404);
    }

    logger.info(`Customer deleted: ${customerId} for tenant ${tenantId}`);
    return successResponse(res, null, 'Customer deleted successfully');
  } catch (error) {
    logger.error(`Delete customer error: ${error}`);
    return errorResponse(res, error, 'Failed to delete customer', 500);
  }
};