import { Request, Response } from 'express';
import z from 'zod';
import { Types } from 'mongoose';
import AMC from '../models/AMC.model';
import { logger } from '../utils/logger';
import { sendEmail } from 'src/services/email.service';
import { errorResponse, successResponse } from 'src/utils/response';


const amcSchema = z.object({
  customerId: z.string().min(1),
  contractNumber: z.string().min(1),
  customername: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  price: z.number(),
  details: z.string().optional(),
  status: z.enum(['active', 'expired', 'cancelled']).optional(),
  serviceFrequency: z.enum(["monthly", "annualy", "quarterly", "half-yearly", "yearly"]).optional()
});

export const createAMC = async (req: Request, res: Response) => {
  try {
    const data = amcSchema.parse(req.body);
    const amc = new AMC({
      ...data,
      // price: Number(data.price),
      tenantId: req.tenant?._id,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
    await amc.save();
    logger.info(`AMC created: ${data.contractNumber} for tenant ${req.tenant?._id}`);
    await sendEmail(
      'user@example.com',
      `New AMC Created: ${data.contractNumber}`, // subject
      `AMC ${data.contractNumber} has been created for tenant ${req.tenant?.subdomain || 'unknown'}.` // message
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
    res.status(500).json({ message: 'Error fetching AMCs', error });
  }
};

export const updateAMC = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate MongoDB ObjectId
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid AMC ID' });
    }

    // Optional: Prevent contractNumber update (if it's unique and shouldn't change)
    if (updateData.contractNumber) {
      return res.status(400).json({ message: 'contractNumber cannot be updated' });
    }

    const updatedAMC = await AMC.findByIdAndUpdate(id, updateData, {
      new: true, // return the updated document
      runValidators: true, // run schema validators on update
    });

    if (!updatedAMC) {
      return res.status(404).json({ message: 'AMC not found' });
    }

    return res.status(200).json({
      message: 'AMC updated successfully',
      updatedAMC,
    });
  } catch (error) {
    console.error('Update AMC error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};


export const deleteAMC = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid AMC ID' });
    }

    const deletedAMC = await AMC.findByIdAndDelete(id);

    if (!deletedAMC) {
      return res.status(404).json({ message: 'AMC not found' });
    }

    return res.status(200).json({
      message: 'AMC deleted successfully',
      deletedAMC,
    });
  } catch (error) {
    console.error('Delete AMC error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
