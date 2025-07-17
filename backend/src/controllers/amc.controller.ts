import { Request, Response } from 'express';
import z from 'zod';
import AMC from '../models/AMC.model';
import { logger } from '../utils/logger';
import { sendEmail } from '../services/email.service';
import { errorResponse, successResponse } from 'src/utils/response';

const amcSchema = z.object({
  customerId: z.string().min(1),
  contractNumber: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
  details: z.string().optional(),
  status: z.enum(['active', 'expired', 'cancelled']).optional(),
});

export const createAMC = async (req: Request, res: Response) => {
  try {
    const data = amcSchema.parse(req.body);
    const amc = new AMC({
      ...data,
      tenantId: req.tenant?._id,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
    await amc.save();
    logger.info(`AMC created: ${data.contractNumber} for tenant ${req.tenant?._id}`);
    await sendEmail(
      'user@example.com',
      `New AMC Created: ${data.contractNumber}`,
      `AMC ${data.contractNumber} has been created for tenant ${req.tenant?.subdomain || 'unknown'}.`
    );
    // res.status(201).json(amc);
    return successResponse(res, amc, 'AMC created successfully', 200);
  } catch (error) {
    logger.error(`Create AMC error: ${error}`);
    // res.status(500).json({ message: 'Error creating AMC', error });
    return errorResponse(res, error, 'Failed to fetch AMCs');
  }
};

export const getAMCs = async (req: Request, res: Response) => {
  try {
    const amcs = await AMC.find({ tenantId: req.tenant?._id }).populate('customerId');
    // res.json(amcs);
    return successResponse(res, AMC, 'AMC fetch successfully', 200);
  } catch (error) {
    logger.error(`Get AMCs error: ${error}`);
    // res.status(500).json({ message: 'Error fetching AMCs', error });
    return errorResponse(res, error, 'Failed to fetch AMC');
  }
};
