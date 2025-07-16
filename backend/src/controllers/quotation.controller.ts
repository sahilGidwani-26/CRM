import { Request, Response } from 'express-serve-static-core';
import z from 'zod';
import Quotation from '../models/Quotation.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';

const quotationSchema = z.object({
  customerId: z.string().min(1),
  quotationNumber: z.string().min(1),
  items: z.array(
    z.object({
      description: z.string().min(1),
      quantity: z.number().min(1),
      unitPrice: z.number().min(0),
      total: z.number().min(0),
    })
  ),
  totalAmount: z.number().min(0),
  status: z.enum(['draft', 'sent', 'accepted', 'rejected']).optional(),
});

export const createQuotation = async (req: Request, res: Response) => {
  try {
    const data = quotationSchema.parse(req.body);
    const quotation = new Quotation({
      ...data,
      tenantId: req.tenant?._id,
    });
    await quotation.save();
    logger.info(`Quotation created: ${data.quotationNumber} for tenant ${req.tenant?._id}`);
    // res.status(201).json(quotation);
    return successResponse(res, "", ' quotation created successfully', 201);

  } catch (error) {
    logger.error(`Create quotation error: ${error}`);
    // res.status(500).json({ message: 'Error creating quotation', error });
    return errorResponse(res, "", 'Fetch creating quotation ', 500);

  }
};

export const getQuotations = async (req: Request, res: Response) => {
  try {
    const quotations = await Quotation.find({ tenantId: req.tenant?._id }).populate('customerId');
    res.json(quotations);
  } catch (error) {
    logger.error(`Get quotations error: ${error}`);
    // res.status(500).json({ message: 'Error fetching quotations', error });
    return errorResponse(res, "", 'Fetch  quotation error ', 500);

  }
};