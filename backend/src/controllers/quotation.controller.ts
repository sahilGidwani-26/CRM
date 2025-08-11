// import { Request, Response } from 'express-serve-static-core';
// import z from 'zod';
// import Quotation from '../models/Quotation.model';
// import Inventory from '../models/Inventory.model';
// import { logger } from '../utils/logger';
// import { errorResponse, successResponse } from 'src/utils/response';

// const GST_RATE = 0.18; // 18% GST

// const quotationSchema = z.object({
//   customerId: z.string().min(1, 'Customer ID is required'),
//   leadId: z.string().optional(),
//   quotationNumber: z.string().min(1, 'Quotation number is required'),
//   items: z
//     .array(
//       z.object({
//         inventoryId: z.string().optional(), // Optional for manual items
//         description: z.string().min(1, 'Description is required'),
//         quantity: z.number().min(1, 'Quantity must be at least 1'),
//         unitPrice: z.number().min(0, 'Unit price must be non-negative'),
//         total: z.number().min(0, 'Total must be non-negative'),
//       })
//     )
//     .optional(),
//   totalAmount: z.number().min(0, 'Total amount must be non-negative').optional(),
//   gstApplied: z.boolean().optional(),
//   status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
// });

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
//     await quotation.save();
//     logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
//     return successResponse(res, quotation, 'Quotation created successfully', 201);
//   } catch (error) {
//     logger.error(`Create quotation error: ${error}`);
//     return errorResponse(res, error, 'Failed to create quotation', 500);
//   }
// };

// export const getQuotations = async (req: Request, res: Response) => {
//   try {
//     const quotations = await Quotation.find({ tenantId: req.tenant?._id })
//       .populate('customerId')
//       .populate('items.inventoryId');
//     return successResponse(res, quotations, 'Quotations fetched successfully', 200);
//   } catch (error) {
//     logger.error(`Get quotations error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch quotations', 500);
//   }
// };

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
//       return errorResponse(res, null, 'Quotation not found', 404);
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
//     const { status } = z.object({ status: z.enum(['draft', 'sent', 'accepted', 'rejected']) }).parse(req.body);
//     const quotation = await Quotation.findOneAndUpdate(
//       { _id: id, tenantId: req.tenant?._id },
//       { status },
//       { new: true }
//     );
//     if (!quotation) {
//       return errorResponse(res, null, 'Quotation not found', 404);
//     }
//     logger.info(`Quotation status updated: ${quotation.quotationNumber} to ${status}`);
//     return successResponse(res, quotation, 'Quotation status updated successfully', 200);
//   } catch (error) {
//     logger.error(`Update quotation status error: ${error}`);
//     return errorResponse(res, error, 'Failed to update quotation status', 500);
//   }
// };


import { Request, Response } from 'express-serve-static-core';
import z from 'zod';
import Quotation from '../models/Quotation.model';
import Inventory from '../models/Inventory.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';

const GST_RATE = 0.18;

const quotationSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  leadId: z.string().optional(),
  quotationNumber: z.string().min(1, 'Quotation number is required'),
  items: z
    .array(
      z.object({
        inventoryId: z.string().optional(),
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

export const createQuotation = async (req: Request, res: Response) => {
  try {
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

    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

    const quotation = new Quotation({
      ...data,
      tenantId: req.tenant?._id,
      items,
      totalAmount: data.totalAmount || totalAmount,
    });
    await quotation.save();
    logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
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
      return errorResponse(res, null, 'Quotation not found', 404);
    }
    return successResponse(res, quotation, 'Quotation fetched successfully', 200);
  } catch (error) {
    logger.error(`Get quotation by ID error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch quotation', 500);
  }
};

export const updateQuotation = async (req: Request, res: Response) => {
  try {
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

    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = gstApplied ? subtotal * (1 + GST_RATE) : subtotal;

    const quotation = await Quotation.findOneAndUpdate(
      { _id: id, tenantId: req.tenant?._id },
      { ...data, items, totalAmount },
      { new: true }
    );

    if (!quotation) {
      return errorResponse(res, null, 'Quotation not found', 404);
    }

    logger.info(`Quotation updated: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
    return successResponse(res, quotation, 'Quotation updated successfully', 200);
  } catch (error) {
    logger.error(`Update quotation error: ${error}`);
    return errorResponse(res, error, 'Failed to update quotation', 500);
  }
};

export const updateQuotationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes } = z.object({
      status: z.enum(['draft', 'sent', 'accepted', 'rejected']),
      notes: z.string().optional(),
    }).parse(req.body);
    const quotation = await Quotation.findOneAndUpdate(
      { _id: id, tenantId: req.tenant?._id },
      { status, notes },
      { new: true }
    );
    if (!quotation) {
      return errorResponse(res, null, 'Quotation not found', 404);
    }
    logger.info(`Quotation status updated: ${quotation.quotationNumber} to ${status}`);
    return successResponse(res, quotation, 'Quotation status updated successfully', 200);
  } catch (error) {
    logger.error(`Update quotation status error: ${error}`);
    return errorResponse(res, error, 'Failed to update quotation status', 500);
  }
};