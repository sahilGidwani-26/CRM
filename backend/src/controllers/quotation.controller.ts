// // // import { Request, Response } from 'express-serve-static-core';
// // // import z from 'zod';
// // // import Quotation from '../models/Quotation.model';
// // // import Inventory from '../models/Inventory.model';
// // // import { logger } from '../utils/logger';
// // // import { errorResponse, successResponse } from 'src/utils/response';

// // // const GST_RATE = 0.18; // 18% GST

// // // const quotationSchema = z.object({
// // //   customerId: z.string().min(1, 'Customer ID is required'),
// // //   leadId: z.string().optional(),
// // //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// // //   items: z
// // //     .array(
// // //       z.object({
// // //         inventoryId: z.string().optional(), // Optional for manual items
// // //         description: z.string().min(1, 'Description is required'),
// // //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// // //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// // //         total: z.number().min(0, 'Total must be non-negative'),
// // //       })
// // //     )
// // //     .optional(),
// // //   totalAmount: z.number().min(0, 'Total amount must be non-negative').optional(),
// // //   gstApplied: z.boolean().optional(),
// // //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// // // });

// // // export const createQuotation = async (req: Request, res: Response) => {
// // //   try {
// // //     const data = quotationSchema.parse(req.body);
// // //     const { items = [], gstApplied = false } = data;

// // //     // Validate inventory items
// // //     for (const item of items) {
// // //       if (item.inventoryId) {
// // //         const inventory = await Inventory.findById(item.inventoryId);
// // //         if (!inventory) {
// // //           return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
// // //         }
// // //         if (inventory.fixedFields.quantity < item.quantity) {
// // //           return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
// // //         }
// // //         // Update item details from inventory
// // //         item.unitPrice = inventory.fixedFields.unitPrice;
// // //         item.description = inventory.fixedFields.productName;
// // //         item.total = item.quantity * item.unitPrice;
// // //       } else {
// // //         item.total = item.quantity * item.unitPrice;
// // //       }
// // //     }

// // //     // Calculate total with GST if applied
// // //     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
// // //     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

// // //     const quotation = new Quotation({
// // //       ...data,
// // //       tenantId: req.tenant?._id,
// // //       items,
// // //       totalAmount: data.totalAmount || totalAmount,
// // //     });
// // //     await quotation.save();
// // //     logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
// // //     return successResponse(res, quotation, 'Quotation created successfully', 201);
// // //   } catch (error) {
// // //     logger.error(`Create quotation error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to create quotation', 500);
// // //   }
// // // };

// // // export const getQuotations = async (req: Request, res: Response) => {
// // //   try {
// // //     const quotations = await Quotation.find({ tenantId: req.tenant?._id })
// // //       .populate('customerId')
// // //       .populate('items.inventoryId');
// // //     return successResponse(res, quotations, 'Quotations fetched successfully', 200);
// // //   } catch (error) {
// // //     logger.error(`Get quotations error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to fetch quotations', 500);
// // //   }
// // // };

// // // export const updateQuotation = async (req: Request, res: Response) => {
// // //   try {
// // //     const { id } = req.params;
// // //     const data = quotationSchema.parse(req.body);
// // //     const { items = [], gstApplied = false } = data;

// // //     // Validate inventory items
// // //     for (const item of items) {
// // //       if (item.inventoryId) {
// // //         const inventory = await Inventory.findById(item.inventoryId);
// // //         if (!inventory) {
// // //           return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
// // //         }
// // //         if (inventory.fixedFields.quantity < item.quantity) {
// // //           return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
// // //         }
// // //         item.unitPrice = inventory.fixedFields.unitPrice;
// // //         item.description = inventory.fixedFields.productName;
// // //         item.total = item.quantity * item.unitPrice;
// // //       } else {
// // //         item.total = item.quantity * item.unitPrice;
// // //       }
// // //     }

// // //     // Calculate total with GST if applied
// // //     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
// // //     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

// // //     const quotation = await Quotation.findOneAndUpdate(
// // //       { _id: id, tenantId: req.tenant?._id },
// // //       { ...data, items, totalAmount },
// // //       { new: true }
// // //     );

// // //     if (!quotation) {
// // //       return errorResponse(res, null, 'Quotation not found', 404);
// // //     }

// // //     logger.info(`Quotation updated: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
// // //     return successResponse(res, quotation, 'Quotation updated successfully', 200);
// // //   } catch (error) {
// // //     logger.error(`Update quotation error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to update quotation', 500);
// // //   }
// // // };

// // // export const updateQuotationStatus = async (req: Request, res: Response) => {
// // //   try {
// // //     const { id } = req.params;
// // //     const { status } = z.object({ status: z.enum(['draft', 'sent', 'accepted', 'rejected']) }).parse(req.body);
// // //     const quotation = await Quotation.findOneAndUpdate(
// // //       { _id: id, tenantId: req.tenant?._id },
// // //       { status },
// // //       { new: true }
// // //     );
// // //     if (!quotation) {
// // //       return errorResponse(res, null, 'Quotation not found', 404);
// // //     }
// // //     logger.info(`Quotation status updated: ${quotation.quotationNumber} to ${status}`);
// // //     return successResponse(res, quotation, 'Quotation status updated successfully', 200);
// // //   } catch (error) {
// // //     logger.error(`Update quotation status error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to update quotation status', 500);
// // //   }
// // // };


// // import { Request, Response } from 'express-serve-static-core';
// // import z from 'zod';
// // import Quotation from '../models/Quotation.model';
// // import Inventory from '../models/Inventory.model';
// // import { logger } from '../utils/logger';
// // import { errorResponse, successResponse } from 'src/utils/response';

// // const GST_RATE = 0.18;

// // const quotationSchema = z.object({
// //   customerId: z.string().min(1, 'Customer ID is required'),
// //   leadId: z.string().optional(),
// //   quotationNumber: z.string().min(1, 'Quotation number is required'),
// //   items: z
// //     .array(
// //       z.object({
// //         inventoryId: z.string().optional(),
// //         description: z.string().min(1, 'Description is required'),
// //         quantity: z.number().min(1, 'Quantity must be at least 1'),
// //         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
// //         total: z.number().min(0, 'Total must be non-negative'),
// //       })
// //     )
// //     .optional(),
// //   totalAmount: z.number().min(0, 'Total amount must be non-negative').optional(),
// //   gstApplied: z.boolean().optional(),
// //   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// //   notes: z.string().optional(),
// // });

// // export const createQuotation = async (req: Request, res: Response) => {
// //   try {
// //     const data = quotationSchema.parse(req.body);
// //     const { items = [], gstApplied = false } = data;

// //     for (const item of items) {
// //       if (item.inventoryId) {
// //         const inventory = await Inventory.findById(item.inventoryId);
// //         if (!inventory) {
// //           return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
// //         }
// //         if (inventory.fixedFields.quantity < item.quantity) {
// //           return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
// //         }
// //         item.unitPrice = inventory.fixedFields.unitPrice;
// //         item.description = inventory.fixedFields.productName;
// //         item.total = item.quantity * item.unitPrice;
// //       } else {
// //         item.total = item.quantity * item.unitPrice;
// //       }
// //     }

// //     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
// //     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

// //     const quotation = new Quotation({
// //       ...data,
// //       tenantId: req.tenant?._id,
// //       items,
// //       totalAmount: data.totalAmount || totalAmount,
// //     });
// //     await quotation.save();
// //     logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
// //     return successResponse(res, quotation, 'Quotation created successfully', 201);
// //   } catch (error) {
// //     logger.error(`Create quotation error: ${error}`);
// //     return errorResponse(res, error, 'Failed to create quotation', 500);
// //   }
// // };

// // export const getQuotations = async (req: Request, res: Response) => {
// //   try {
// //     const quotations = await Quotation.find({ tenantId: req.tenant?._id })
// //       .populate('customerId')
// //       .populate('items.inventoryId');
// //     return successResponse(res, quotations, 'Quotations fetched successfully', 200);
// //   } catch (error) {
// //     logger.error(`Get quotations error: ${error}`);
// //     return errorResponse(res, error, 'Failed to fetch quotations', 500);
// //   }
// // };

// // export const getQuotationById = async (req: Request, res: Response) => {
// //   try {
// //     const { id } = req.params;
// //     const quotation = await Quotation.findById(id)
// //       .populate('customerId')
// //       .populate('items.inventoryId');
// //     if (!quotation) {
// //       return errorResponse(res, null, 'Quotation not found', 404);
// //     }
// //     return successResponse(res, quotation, 'Quotation fetched successfully', 200);
// //   } catch (error) {
// //     logger.error(`Get quotation by ID error: ${error}`);
// //     return errorResponse(res, error, 'Failed to fetch quotation', 500);
// //   }
// // };

// // export const updateQuotation = async (req: Request, res: Response) => {
// //   try {
// //     const { id } = req.params;
// //     const data = quotationSchema.parse(req.body);
// //     const { items = [], gstApplied = false } = data;

// //     for (const item of items) {
// //       if (item.inventoryId) {
// //         const inventory = await Inventory.findById(item.inventoryId);
// //         if (!inventory) {
// //           return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
// //         }
// //         if (inventory.fixedFields.quantity < item.quantity) {
// //           return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
// //         }
// //         item.unitPrice = inventory.fixedFields.unitPrice;
// //         item.description = inventory.fixedFields.productName;
// //         item.total = item.quantity * item.unitPrice;
// //       } else {
// //         item.total = item.quantity * item.unitPrice;
// //       }
// //     }

// //     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
// //     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

// //     const quotation = await Quotation.findOneAndUpdate(
// //       { _id: id, tenantId: req.tenant?._id },
// //       { ...data, items, totalAmount },
// //       { new: true }
// //     );

// //     if (!quotation) {
// //       return errorResponse(res, null, 'Quotation not found', 404);
// //     }

// //     logger.info(`Quotation updated: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
// //     return successResponse(res, quotation, 'Quotation updated successfully', 200);
// //   } catch (error) {
// //     logger.error(`Update quotation error: ${error}`);
// //     return errorResponse(res, error, 'Failed to update quotation', 500);
// //   }
// // };

// // export const updateQuotationStatus = async (req: Request, res: Response) => {
// //   try {
// //     const { id } = req.params;
// //     const { status, notes } = z.object({
// //       status: z.enum(['draft', 'sent', 'accepted', 'rejected']),
// //       notes: z.string().optional(),
// //     }).parse(req.body);
// //     const quotation = await Quotation.findOneAndUpdate(
// //       { _id: id, tenantId: req.tenant?._id },
// //       { status, notes },
// //       { new: true }
// //     );
// //     if (!quotation) {
// //       return errorResponse(res, null, 'Quotation not found', 404);
// //     }
// //     logger.info(`Quotation status updated: ${quotation.quotationNumber} to ${status}`);
// //     return successResponse(res, quotation, 'Quotation status updated successfully', 200);
// //   } catch (error) {
// //     logger.error(`Update quotation status error: ${error}`);
// //     return errorResponse(res, error, 'Failed to update quotation status', 500);
// //   }
// // };

// // quotation.controller.ts
// import { Request, Response } from 'express';
// import z from 'zod';
// import { isValidObjectId } from 'mongoose';
// import Quotation from '../models/Quotation.model';
// import Inventory from '../models/Inventory.model';
// import SalesOrder from '../models/SalesOrder.model';
// import { logger } from '../utils/logger';
// import { errorResponse, successResponse } from '../utils/response';

// const GST_RATE = 0.18;

// const quotationSchema = z.object({
//   customerId: z.string().refine((val) => isValidObjectId(val), { message: 'Invalid Customer ID' }),
//   leadId: z.string().refine((val) => isValidObjectId(val), { message: 'Invalid Lead ID' }).optional(),
//   quotationNumber: z.string().min(1, 'Quotation number is required'),
//   items: z
//     .array(
//       z.object({
//         inventoryId: z.string().refine((val) => isValidObjectId(val), { message: 'Invalid Inventory ID' }).optional(),
//         description: z.string().min(1, 'Description is required'),
//         quantity: z.number().min(1, 'Quantity must be at least 1'),
//         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
//         total: z.number().min(0, 'Total must be non-negative'),
//       })
//     )
//     .min(1, 'At least one item is required'),
//   totalAmount: z.number().min(0, 'Total amount must be non-negative'),
//   gstApplied: z.boolean(),
//   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// });

// export const createQuotation = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const data = quotationSchema.parse(req.body);
//     const { items = [], gstApplied = false } = data;

//     for (const item of items) {
//       if (item.inventoryId) {
//         const inventory = await Inventory.findById(item.inventoryId);
//         if (!inventory) {
//           return errorResponse(res, null, `Inventory item with ID ${item.inventoryId} not found`, 400);
//         }
//         if (inventory.fixedFields.quantity < item.quantity) {
//           return errorResponse(res, null, `Insufficient stock for ${inventory.fixedFields.productName}`, 400);
//         }
//         item.unitPrice = inventory.fixedFields.unitPrice;
//         item.description = inventory.fixedFields.productName;
//         item.total = item.quantity * item.unitPrice;
//       } else {
//         item.total = item.quantity * item.unitPrice;
//       }
//     }

//     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

//     const quotation = new Quotation({
//       tenantId,
//       ...data,
//       items,
//       totalAmount: data.totalAmount || totalAmount,
//       status: data.status || 'draft',
//     });
//     await quotation.save();

//     logger.info(`Quotation created: ${data.quotationNumber} for tenant ${tenantId}`);
//     return successResponse(res, quotation, 'Quotation created successfully', 201);
//   } catch (error: any) {
//     logger.error(`Create quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to create quotation', 400);
//   }
// };

// export const getQuotations = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const quotations = await Quotation.find({ tenantId })
//       .populate('customerId', 'fixedFields.name')
//       .populate('items.inventoryId', 'fixedFields.productName fixedFields.sku fixedFields.quantity fixedFields.unitPrice');
//     return successResponse(res, quotations, 'Quotations fetched successfully');
//   } catch (error: any) {
//     logger.error(`Get quotations error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch quotations', 500);
//   }
// };

// export const getQuotationById = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { id } = req.params;
//     if (!isValidObjectId(id)) return errorResponse(res, null, 'Invalid Quotation ID', 400);

//     const quotation = await Quotation.findOne({ _id: id, tenantId })
//       .populate('customerId', 'fixedFields.name fixedFields.email fixedFields.phone fixedFields.address fixedFields.company')
//       .populate('items.inventoryId', 'fixedFields.productName fixedFields.sku fixedFields.quantity fixedFields.unitPrice');
//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }
//     return successResponse(res, quotation, 'Quotation fetched successfully');
//   } catch (error: any) {
//     logger.error(`Get quotation by ID error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch quotation', 500);
//   }
// };

// export const updateQuotation = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { id } = req.params;
//     if (!isValidObjectId(id)) return errorResponse(res, null, 'Invalid Quotation ID', 400);

//     const data = quotationSchema.parse(req.body);
//     const { items = [], gstApplied = false } = data;

//     for (const item of items) {
//       if (item.inventoryId) {
//         const inventory = await Inventory.findById(item.inventoryId);
//         if (!inventory) {
//           return errorResponse(res, null, `Inventory item with ID ${item.inventoryId} not found`, 400);
//         }
//         if (inventory.fixedFields.quantity < item.quantity) {
//           return errorResponse(res, null, `Insufficient stock for ${inventory.fixedFields.productName}`, 400);
//         }
//         item.unitPrice = inventory.fixedFields.unitPrice;
//         item.description = inventory.fixedFields.productName;
//         item.total = item.quantity * item.unitPrice;
//       } else {
//         item.total = item.quantity * item.unitPrice;
//       }
//     }

//     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

//     const quotation = await Quotation.findOneAndUpdate(
//       { _id: id, tenantId },
//       { ...data, items, totalAmount, status: data.status || 'draft' },
//       { new: true, runValidators: true }
//     );

//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found or not authorized to update', 404);
//     }

//     logger.info(`Quotation updated: ${quotation.quotationNumber} for tenant ${tenantId}`);
//     return successResponse(res, quotation, 'Quotation updated successfully');
//   } catch (error: any) {
//     logger.error(`Update quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to update quotation', 400);
//   }
// };

// export const updateQuotationStatus = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { id } = req.params;
//     if (!isValidObjectId(id)) return errorResponse(res, null, 'Invalid Quotation ID', 400);

//     const { status, notes } = z.object({
//       status: z.enum(['draft', 'sent', 'accepted', 'rejected']),
//       notes: z.string().optional(),
//     }).parse(req.body);

//     const quotation = await Quotation.findOneAndUpdate(
//       { _id: id, tenantId },
//       { status, notes },
//       { new: true, runValidators: true }
//     ).populate('items.inventoryId');

//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found or not authorized to update', 404);
//     }

//     if (status === 'accepted') {
//       // Create sales order
//       const salesOrder = new SalesOrder({
//         tenantId: quotation.tenantId,
//         customerId: quotation.customerId,
//         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         quotationId: quotation._id,
//         referredBy: '', // Can be populated if needed
//         items: quotation.items.map((item: any) => ({
//           partName: item.description,
//           serialNumber: item.serialNumber,
//           description: item.description,
//           quantity: item.quantity,
//           rate: item.unitPrice,
//           warranty: '1 Year',
//           gstAmount: quotation.gstApplied ? item.total * GST_RATE : 0,
//           total: item.total,
//         })),
//         totalAmount: quotation.totalAmount,
//         status: 'pending',
//         saleDate: new Date(),
//       });
//       await salesOrder.save();

//       // Reduce inventory
//       for (const item of quotation.items) {
//         if (item.inventoryId) {
//           const inv = item.inventoryId as any; // Populated document
//           inv.fixedFields.quantity -= item.quantity;
//           await inv.save();
//         }
//       }
//     }

//     logger.info(`Quotation status updated: ${quotation.quotationNumber} to ${status} for tenant ${tenantId}`);
//     return successResponse(res, quotation, 'Quotation status updated successfully');
//   } catch (error: any) {
//     logger.error(`Update quotation status error: ${error}`);
//     return errorResponse(res, error, 'Failed to update quotation status', 400);
//   }
// };

// export const deleteQuotation = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { id } = req.params;
//     if (!isValidObjectId(id)) return errorResponse(res, null, 'Invalid Quotation ID', 400);

//     const quotation = await Quotation.findOneAndDelete({ _id: id, tenantId });

//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }

//     logger.info(`Quotation deleted: ${id} for tenant ${tenantId}`);
//     return successResponse(res, null, 'Quotation deleted successfully');
//   } catch (error: any) {
//     logger.error(`Delete quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to delete quotation', 500);
//   }
// };

import { Request, Response } from 'express-serve-static-core';
import z from 'zod';
import Quotation from '../models/Quotation.model';
import Inventory from '../models/Inventory.model';
import SalesOrder from '../models/SalesOrder.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';
import { getNextQuotationNumber } from 'src/utils/getNextQuotationNumber';
import { generateQuotationPDF, storePDF } from 'src/utils/pdfGenerator';
import TenantModel from 'src/models/Tenant.model';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
const GST_RATE = 0.18; // 18% GST

const quotationSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  leadId: z.string().optional(),
  quotationNumber: z.string().min(1, 'Quotation number is required'),
  items: z
    .array(
      z.object({
        inventoryId: z.string().optional(), // Optional for manual items
        description: z.string().min(1, 'Description is required'),
        quantity: z.number().min(1, 'Quantity must be at least 1'),
        unitPrice: z.number().min(0, 'Unit price must be non-negative'),
        total: z.number().min(0, 'Total must be non-negative'),
      })
    )
    .optional(),
  totalAmount: z.number().min(0, 'Total amount must be non-negative').optional(),
  gstApplied: z.boolean().optional(),
  status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
  notes: z.string().optional(),
});

// export const createQuotation = async (req: Request, res: Response) => {
//   try {
//     const data = quotationSchema.parse(req.body);
//     const { items = [], gstApplied = false } = data;

//     // Validate inventory items
//     for (const item of items) {
//       if (item.inventoryId) {
//         const inventory = await Inventory.findById(item.inventoryId);
//         if (!inventory) {
//           return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
//         }
//         if (inventory.fixedFields.quantity < item.quantity) {
//           return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
//         }
//         // Update item details from inventory
//         item.unitPrice = inventory.fixedFields.unitPrice;
//         item.description = inventory.fixedFields.productName;
//         item.total = item.quantity * item.unitPrice;
//       } else {
//         item.total = item.quantity * item.unitPrice;
//       }
//     }

//     // Calculate total with GST if applied
//     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

//     const quotation = new Quotation({
//       ...data,
//       tenantId: req.tenant?._id,
//       items,
//       totalAmount: data.totalAmount || totalAmount,
//     });

//     if (!data.quotationNumber) {
//     data.quotationNumber = await getNextQuotationNumber(req.tenant?._id);
//   }

//     await quotation.save();
//     logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
//     return successResponse(res, quotation, 'Quotation created successfully', 201);
//   } catch (error) {
//     logger.error(`Create quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to create quotation', 500);
//   }
// };


export const createQuotation = async (req: Request, res: Response) => {
  try {
    if (!req.tenant?._id) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }
    const data = quotationSchema.parse(req.body);
    const { items = [], gstApplied = false } = data;

    // Set quotationNumber if not provided
    if (!data.quotationNumber) {
      data.quotationNumber = await getNextQuotationNumber(req.tenant._id.toString());
    }

    // Validate inventory items
    for (const item of items) {
      if (item.inventoryId) {
        const inventory = await Inventory.findById(item.inventoryId);
        if (!inventory) {
          return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
        }
        if (inventory.fixedFields.quantity < item.quantity) {
          return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
        }
        item.unitPrice = inventory.fixedFields.unitPrice;
        item.description = inventory.fixedFields.productName;
        item.total = item.quantity * item.unitPrice;
      } else {
        item.total = item.quantity * item.unitPrice;
      }
    }

    const subtotal = items.reduce((sum, item) => sum + (item.total ?? 0), 0);
    const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

    const quotation = new Quotation({
      ...data,
      tenantId: req.tenant._id,
      items,
      totalAmount: data.totalAmount || totalAmount,
    });
    await quotation.save();
    logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant._id}`);
    return successResponse(res, quotation, 'Quotation created successfully', 201);
  } catch (error) {
    logger.error(`Create quotation error: ${error}`);
    return errorResponse(res, error, 'Failed to create quotation', 500);
  }
};

export const getQuotations = async (req: Request, res: Response) => {
  try {
    const quotations = await Quotation.find({ tenantId: req.tenant?._id })
      .populate('customerId')
      .populate('items.inventoryId');
    return successResponse(res, quotations, 'Quotations fetched successfully', 200);
  } catch (error) {
    logger.error(`Get quotations error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch quotations', 500);
  }
};

export const getQuotationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const quotation = await Quotation.findById(id)
      .populate('customerId')
      .populate('items.inventoryId');
    if (!quotation) {
      return errorResponse(res, null, 'Quotation not found By ID', 404);
    }
    return successResponse(res, quotation, 'Quotation fetched successfully', 200);
  } catch (error) {
    logger.error(`Get quotation by ID error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch quotation', 500);
  }
};

// export const updateQuotation = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const data = quotationSchema.parse(req.body);
//     const { items = [], gstApplied = false } = data;

//     // Validate inventory items
//     for (const item of items) {
//       if (item.inventoryId) {
//         const inventory = await Inventory.findById(item.inventoryId);
//         if (!inventory) {
//           return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
//         }
//         if (inventory.fixedFields.quantity < item.quantity) {
//           return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
//         }
//         item.unitPrice = inventory.fixedFields.unitPrice;
//         item.description = inventory.fixedFields.productName;
//         item.total = item.quantity * item.unitPrice;
//       } else {
//         item.total = item.quantity * item.unitPrice;
//       }
//     }

//     // Calculate total with GST if applied
//     const subtotal = items.reduce((sum, item) => sum + item.total, 0);
//     const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

//     const quotation = await Quotation.findOneAndUpdate(
//       { _id: id, tenantId: req.tenant?._id },
//       { ...data, items, totalAmount },
//       { new: true }
//     );

//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found Update', 404);
//     }

//     logger.info(`Quotation updated: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
//     return successResponse(res, quotation, 'Quotation updated successfully', 200);
//   } catch (error) {
//     logger.error(`Update quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to update quotation', 500);
//   }
// };

// export const updateQuotationStatus = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const { status, notes } = z.object({
//       status: z.enum(['draft', 'sent', 'accepted', 'rejected']),
//       notes: z.string().optional(),
//     }).parse(req.body);

//     const quotation = await Quotation.findOneAndUpdate(
//       { _id: id, tenantId: req.tenant?._id },
//       { status, notes },
//       { new: true }
//     );
//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found Status', 404);
//     }

//     if (status === 'accepted') {
//       // Create sales order from quotation
//       const salesOrderData = {
//         tenantId: quotation.tenantId,
//         customerId: quotation.customerId,
//         orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
//         quotationId: quotation._id,
//         referredBy: '', // Can be fetched from quotation or lead if needed
//         items: quotation.items.map((item) => ({
//           partName: item.description,
//           serialNumber: '',
//           description: item.description,
//           quantity: item.quantity,
//           rate: item.unitPrice,
//           warranty: '1 Year', // Default
//           gstAmount: quotation.gstApplied ? item.total * GST_RATE : 0,
//           total: item.total,
//         })),
//         totalAmount: quotation.totalAmount,
//         status: 'pending',
//         saleDate: new Date(),
//       };

//       const salesOrder = new SalesOrder(salesOrderData);
//       await salesOrder.save();

//       logger.info(`Sales order created from quotation: ${quotation.quotationNumber}`);
//     }

//     logger.info(`Quotation status updated: ${quotation.quotationNumber} to ${status}`);
//     return successResponse(res, quotation, 'Quotation status updated successfully', 200);
//   } catch (error) {
//     logger.error(`Update quotation status error: ${error}`);
//     return errorResponse(res, error, 'Failed to update quotation status', 500);
//   }
// };




// Public endpoint for accepting/rejecting quotation


export const updateQuotation = async (req: Request, res: Response) => {
  try {
    if (!req.tenant?._id) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }
    const { id } = req.params;
    const data = quotationSchema.parse(req.body);
    const { items = [], gstApplied = false } = data;

    for (const item of items) {
      if (item.inventoryId) {
        const inventory = await Inventory.findById(item.inventoryId);
        if (!inventory) {
          return errorResponse(res, null, `Inventory item ${item.description} not found`, 400);
        }
        if (inventory.fixedFields.quantity < item.quantity) {
          return errorResponse(res, null, `Insufficient stock for ${item.description}`, 400);
        }
        item.unitPrice = inventory.fixedFields.unitPrice;
        item.description = inventory.fixedFields.productName;
        item.total = item.quantity * item.unitPrice;
      } else {
        item.total = item.quantity * item.unitPrice;
      }
    }

    const subtotal = items.reduce((sum, item) => sum + (item.total ?? 0), 0);
    const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

    const quotation = await Quotation.findOneAndUpdate(
      { _id: id, tenantId: req.tenant._id },
      { ...data, items, totalAmount },
      { new: true }
    ).populate('customerId');

    if (!quotation) {
      return errorResponse(res, null, 'Quotation not found', 404);
    }

    // Regenerate PDF if items or GST changed
    const tenant = await TenantModel.findById(quotation.tenantId);
    if (tenant) {
      const pdfBuffer = await generateQuotationPDF(quotation, tenant);
      quotation.pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
      await quotation.save();
    }

    logger.info(`Quotation updated: ${data.quotationNumber} for tenant ${req.tenant._id}`);
    return successResponse(res, quotation, 'Quotation updated successfully', 200);
  } catch (error) {
    logger.error(`Update quotation error: ${error}`);
    return errorResponse(res, error, 'Failed to update quotation', 500);
  }
};


export const publicUpdateQuotationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = z.object({
      status: z.enum(['accepted', 'rejected', 'sent',]),
    }).parse(req.body);

    const quotation = await Quotation.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!quotation) {
      return errorResponse(res, null, 'Quotation not found', 404);
    }

    // If accepted, create sales order
    if (status === 'accepted') {
      const salesOrderData = {
        tenantId: quotation.tenantId,
        customerId: quotation.customerId,
        orderNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        quotationId: quotation._id,
        items: quotation.items.map((item) => ({
          partName: item.description,
          description: item.description,
          quantity: item.quantity,
          rate: item.unitPrice,
          warranty: '1 Year',
          gstAmount: quotation.gstApplied ? item.total * GST_RATE : 0,
          total: item.total,
        })),
        totalAmount: quotation.totalAmount,
        status: 'pending',
        saleDate: new Date(),
      };

      await SalesOrder.create(salesOrderData);
    }

    return successResponse(res, quotation, 'Quotation status updated successfully', 200);
  } catch (error) {
    logger.error(`Public quotation update error: ${error}`);
    return errorResponse(res, error, 'Failed to update quotation status', 500);
  }
};


// export const sendQuotation = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const quotation = await Quotation.findById(id);
//     if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }

//     const tenant = await TenantModel.findById(quotation.tenantId);
//     if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

//     // Generate PDF if not exists
//     let pdfUrl = quotation.pdfUrl;
//     if (!pdfUrl) {
//       const pdfBuffer = await generateQuotationPDF(quotation, tenant);
//       pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
//       quotation.pdfUrl = pdfUrl;
//       await quotation.save();
//     }

//     // Update status to 'sent'
//     quotation.status = 'sent';
//     await quotation.save();

//     // Optional: Send email with PDF (using Nodemailer)

//     const transporter = nodemailer.createTransport({
//       service: 'gmail', // Or SES/SendGrid
//       auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
//     });
//     await transporter.sendMail({
//       from: `"Indux Technology" <${process.env.EMAIL_USER}>`,
//       to: quotation.customerId.fixedFields.email,
//       subject: `Quotation ${quotation.quotationNumber}`,
//       text: `Dear ${quotation.customerId.fixedFields.name},\n\nPlease find attached your quotation.\n\nView online: ${req.protocol}://${req.get('host')}/quotation/${id}`,
//       attachments: [{ filename: `${quotation.quotationNumber}.pdf`, path: pdfUrl }],
//     });
//     // const transporter = nodemailer.createTransport({ /* config */ });
//     // await transporter.sendMail({
//     //   from: 'your@email.com',
//     //   to: quotation.customerId.fixedFields.email,
//     //   subject: `Quotation ${quotation.quotationNumber}`,
//     //   text: 'Please find attached your quotation.',
//     //   attachments: [{ filename: `${quotation.quotationNumber}.pdf`, path: pdfUrl }],  // Or buffer
//     // });

//     // Provide shareable URL for acceptance
//     const acceptanceUrl = `${req.protocol}://${req.get('host')}/quotation/${id}`;

//     return successResponse(res, { quotation, pdfUrl, acceptanceUrl }, 'Quotation sent successfully', 200);
//   } catch (error) {
//     logger.error(`Send quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to send quotation', 500);
//   }
// };

// export const sendQuotation = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const quotation = await Quotation.findById(id)
//       .populate('customerId')
//       .populate('items.inventoryId');
//     if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }

//     console.log("@@@@@@@@@@@@@@@@Send Quotation____", )

//     const tenant = await TenantModel.findById(quotation.tenantId);
//     if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

//     if (!quotation.customerId || !('fixedFields' in quotation.customerId)) {
//       return errorResponse(res, null, 'Customer data not found', 404);
//     }

//     let pdfUrl = quotation.pdfUrl;
//     if (!pdfUrl) {
//       const pdfBuffer = await generateQuotationPDF(quotation, tenant);
//       pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
//       quotation.pdfUrl = pdfUrl;
//       await quotation.save();
//     }

//     quotation.status = 'sent';
//     await quotation.save();

//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
//     });
//     await transporter.sendMail({
//       from: `"Indux Technology" <${process.env.EMAIL_USER}>`,
//       // to: quotation.customerId.fixedFields.email,  // Uncommented
//       to: "laxmanjadhavjl@gmail.com",
//       subject: `Quotation ${quotation.quotationNumber}`,
//       // text: `Dear ${quotation.customerId.fixedFields.name},\n\nPlease find attached your quotation.\n\nView online: ${req.protocol}://${req.get('host')}/quotation/${id}`,  // Uncommented
//       text: "Test ",
//       attachments: [{ filename: `${quotation.quotationNumber}.pdf`, path: pdfUrl }],
//     });

//     const acceptanceUrl = `${req.protocol}://${req.get('host')}/quotation/${id}`;
//     return successResponse(res, { quotation, pdfUrl, acceptanceUrl }, 'Quotation sent successfully', 200);
//   } catch (error) {
//     logger.error(`Send quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to send quotation', 500);
//   }
// };



// interface Customer {
//   _id: mongoose.Types.ObjectId;
//   fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string };
// }

// // export const generatePdf = async (req: Request, res: Response) => {
// //   try {
// //     const { id } = req.params;
// //     const quotation = await Quotation.findById(id)
// //       .populate<{ customerId: Customer }>('customerId')
// //       .populate('items.inventoryId');
// //     if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
// //       return errorResponse(res, null, 'Quotation not found', 404);
// //     }

// //     const tenant = await TenantModel.findById(quotation.tenantId);
// //     if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

// //     let pdfUrl = quotation.pdfUrl;
// //     if (!pdfUrl) {
// //       const pdfBuffer = await generateQuotationPDF(quotation, tenant);
// //       pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
// //       quotation.pdfUrl = pdfUrl;
// //       await quotation.save();
// //     }

// //     return successResponse(res, { pdfUrl }, 'PDF generated successfully', 200);
// //   } catch (error) {
// //     logger.error(`Generate PDF error: ${error}`);
// //     return errorResponse(res, error, 'Failed to generate PDF', 500);
// //   }
// // };


// export const generatePdf = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const quotation = await Quotation.findById(id)
//       .populate<{ customerId: Customer }>('customerId')
//       .populate('items.inventoryId');
//     if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }

//     const tenant = await TenantModel.findById(quotation.tenantId);
//     if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

//     let pdfUrl = quotation.pdfUrl;
//     if (!pdfUrl) {
//       const pdfBuffer = await generateQuotationPDF(quotation, tenant);
//       pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
//       console.log("Laxman PDF Generated", pdfUrl)
//       quotation.pdfUrl = pdfUrl;
//       await quotation.save();
//     }

//     return successResponse(res, { pdfUrl }, 'PDF generated successfully', 200);
//   } catch (error) {
//     logger.error(`Generate PDF error: ${error}`);
//     return errorResponse(res, error, 'Failed to generate PDF', 500);
//   }
// };


// export const sendQuotation = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const quotation = await Quotation.findById(id)
//       .populate<{ customerId: Customer }>('customerId')
//       .populate('items.inventoryId');
//     if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }

//     const tenant = await TenantModel.findById(quotation.tenantId);
//     if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

//     if (!quotation.customerId || !('fixedFields' in quotation.customerId)) {
//       return errorResponse(res, null, 'Customer data not found', 404);
//     }

//     if (!quotation.customerId.fixedFields.email) {
//       return errorResponse(res, null, 'Customer email not provided', 400);
//     }

//     let pdfUrl = quotation.pdfUrl;
//     let pdfPath: string | null = null;
//     if (!pdfUrl) {
//       const pdfBuffer = await generateQuotationPDF(quotation, tenant);
//       pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
//       pdfPath = path.join(__dirname, `../../Uploads/Quotations/${quotation.tenantId}/${quotation.quotationNumber}.pdf`);
//       quotation.pdfUrl = pdfUrl;
//       await quotation.save();
//     } else {
//       // Convert pdfUrl to file path
//       pdfPath = path.join(__dirname, `../../Uploads/Quotations/${quotation.tenantId}/${quotation.quotationNumber}.pdf`);
//     }

//     // Verify PDF file exists
//     if (!fs.existsSync(pdfPath)) {
//       logger.error(`PDF file not found at: ${pdfPath}`);
//       return errorResponse(res, null, 'PDF file not found', 404);
//     }

//     quotation.status = 'sent';
//     await quotation.save();

//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: {
//         // user: process.env.EMAIL_USER,
//         // pass: process.env.EMAIL_PASS, // Must be a Gmail App Password
//         user: 'laxmanjadhavjl@gmail.com',
//         pass: 'tqyeozjjslxwzsyz', 
//       },
//     });

//     try {
//       const info = await transporter.sendMail({
//         from: `"Indux Technology" <${process.env.EMAIL_USER}>`,
//         to: quotation.customerId.fixedFields.email,
//         subject: `Quotation ${quotation.quotationNumber}`,
//         text: `Dear ${quotation.customerId.fixedFields.name},\n\nPlease find attached your quotation.\n\nView online: ${req.protocol}://${req.get('host')}/quotation/${id}\nDownload PDF: ${pdfUrl}`,
//         attachments: [{ filename: `${quotation.quotationNumber}.pdf`, path: pdfPath }],
//       });
//       logger.info(`Email sent: ${info.messageId}`);
//     } catch (emailError) {
//       logger.error(`Email sending failed: ${emailError}`);
//       return errorResponse(res, emailError, `Failed to send email: ${emailError || 'Unknown error'}`, 500);
//     }

//     const acceptanceUrl = `${req.protocol}://${req.get('host')}/quotation/${id}`;
//     return successResponse(res, { quotation, pdfUrl, acceptanceUrl }, 'Quotation sent successfully', 200);
//   } catch (error) {
//     logger.error(`Send quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to send quotation', 500);
//   }
// };


interface Customer {
  _id: mongoose.Types.ObjectId;
  fixedFields: { name: string; email: string; phone?: string; address?: string; company?: string };
}


export const generatePdf = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const quotation = await Quotation.findById(id)
      .populate<{ customerId: Customer }>('customerId')
      .populate('items.inventoryId');
    if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
      return errorResponse(res, null, 'Quotation not found', 404);
    }

    const tenant = await TenantModel.findById(quotation.tenantId);
    if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

    let pdfUrl = quotation.pdfUrl;
    if (!pdfUrl) {
      const pdfBuffer = await generateQuotationPDF(quotation, tenant);
      pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
      console.log("Laxman PDF Generated", pdfUrl);
      if (!pdfUrl.startsWith('http')) {
        logger.error(`Invalid PDF URL generated: ${pdfUrl}`);
        throw new Error('Invalid PDF URL generated');
      }
      quotation.pdfUrl = pdfUrl;
      await quotation.save();
    }

    return successResponse(res, { pdfUrl }, 'PDF generated successfully', 200);
  } catch (error: any) {
    logger.error(`Generate PDF error: ${error.message}`);
    return errorResponse(res, error, 'Failed to generate PDF', 500);
  }
};

export const sendQuotation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const quotation = await Quotation.findById(id)
      .populate<{ customerId: Customer }>('customerId')
      .populate('items.inventoryId');
    if (!quotation || quotation.tenantId.toString() !== req.tenant?._id.toString()) {
      return errorResponse(res, null, 'Quotation not found', 404);
    }

    const tenant = await TenantModel.findById(quotation.tenantId);
    if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

    if (!quotation.customerId || !('fixedFields' in quotation.customerId)) {
      return errorResponse(res, null, 'Customer data not found', 404);
    }

    if (!quotation.customerId.fixedFields.email) {
      return errorResponse(res, null, 'Customer email not provided', 400);
    }

    let pdfUrl = quotation.pdfUrl;
    let pdfPath: string | null = null;
    if (!pdfUrl) {
      const pdfBuffer = await generateQuotationPDF(quotation, tenant);
      pdfUrl = await storePDF(pdfBuffer, quotation.quotationNumber, quotation.tenantId.toString());
      pdfPath = path.join('/media/hdd/thepro/induxCRM/backend/uploads/Quotations', quotation.tenantId.toString(), `${quotation.quotationNumber}.pdf`);
      if (!pdfUrl.startsWith('http')) {
        logger.error(`Invalid PDF URL generated: ${pdfUrl}`);
        throw new Error('Invalid PDF URL generated');
      }
      quotation.pdfUrl = pdfUrl;
      await quotation.save();
    } else {
      pdfPath = path.join('/media/hdd/thepro/induxCRM/backend/uploads/Quotations', quotation.tenantId.toString(), `${quotation.quotationNumber}.pdf`);
    }

    console.log(`Checking PDF at: ${pdfPath}`);
    if (!fs.existsSync(pdfPath)) {
      logger.error(`PDF file not found at: ${pdfPath}`);
      return errorResponse(res, null, 'PDF file not found', 404);
    }

    quotation.status = 'sent';
    await quotation.save();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'laxmanjadhavjl@gmail.com',
        pass: 'tqyeozjjslxwzsyz',
      },
    });

    await transporter.verify().catch((err) => {
      logger.error(`Nodemailer verification failed: ${err.message}`);
      throw new Error(`Email configuration error: ${err.message}`);
    });

    try {
      const info = await transporter.sendMail({
        from: `"Indux Technology" <laxmanjadhavjl@gmail.com>`,
        to: quotation.customerId.fixedFields.email,
        subject: `Quotation ${quotation.quotationNumber}`,
        text: `Dear ${quotation.customerId.fixedFields.name},\n\nPlease find attached your quotation.\n\nView online: ${req.protocol}://${req.get('host')}/quotation/${id}\nDownload PDF: ${pdfUrl}`,
        attachments: [{ filename: `${quotation.quotationNumber}.pdf`, path: pdfPath }],
      });
      logger.info(`Email sent: ${info.messageId}`);
    } catch (emailError: any) {
      logger.error(`Email sending failed: ${emailError.message}`);
      return errorResponse(res, emailError, `Failed to send email: ${emailError.message}`, 500);
    }

    const acceptanceUrl = `${req.protocol}://${req.get('host')}/quotation/${id}`;
    return successResponse(res, { quotation, pdfUrl, acceptanceUrl }, 'Quotation sent successfully', 200);
  } catch (error: any) {
    logger.error(`Send quotation error: ${error.message}`);
    return errorResponse(res, error, 'Failed to send quotation', 500);
  }
};