import { Request, Response } from 'express';
import z from 'zod';
import Lead from '../models/Lead.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from 'src/utils/response';

const leadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
  source: z.string().optional(),
  followUpDate: z.string().optional(),
});

export const createLead = async (req: Request, res: Response) => {
  try {
    const data = leadSchema.parse(req.body);
    const lead = new Lead({
      ...data,
      tenantId: req.tenant?._id,
      followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
    });
    await lead.save();
    logger.info(`Lead created: ${data.name} for tenant ${req.tenant?._id}`);
    // res.status(201).json(lead);
    return successResponse(res, "", 'lead created successfully', 201);

  } catch (error) {
    logger.error(`Create lead error: ${error}`);
    // res.status(500).json({ message: 'Error creating lead', error });
    return errorResponse(res, "", 'failer create lead ', 500);

  }
};

export const getLeads = async (req: Request, res: Response) => {
  try {
    const leads = await Lead.find({ tenantId: req.tenant?._id });
    res.json(leads);
  } catch (error) {
    logger.error(`Get leads error: ${error}`);
    // res.status(500).json({ message: 'Error fetching leads', error });
    return errorResponse(res, "", ' fetch leads error ', 500);

  }
};
