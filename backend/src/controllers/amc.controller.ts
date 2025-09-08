import { NextFunction, Request, Response } from 'express';
import z from 'zod';
import { Types } from 'mongoose';
import AMC from '../models/AMC.model';
import { logger } from '../utils/logger';
import { sendEmail } from '../services/email.service';
import { errorResponse, successResponse } from '../utils/response';

const amcSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  contractNumber: z.string().optional(),
  customername: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  price: z.number().min(0, 'Price must be non-negative'),
  details: z.string().optional(),
  status: z.enum(['active', 'expired', 'pending', 'cancelled']).optional().default('active'),
  serviceFrequency: z.enum(['monthly', 'annually', 'quarterly', 'half-yearly', 'yearly']).optional(),
});

export const createAMC = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(400).json({ message: 'Tenant ID missing' });
      return;
    }
    const lastAmc = await AMC.findOne().sort({ createdAt: -1 });
    let nextNumber = "AMC4001"; // default if no record

    if (lastAmc?.contractNumber) {
      const lastNumber = parseInt(lastAmc.contractNumber.replace("AMC", ""), 10);
      nextNumber = "AMC" + (lastNumber + 1);
    }
    const data = amcSchema.parse(req.body);
    const amc = new AMC({
      ...data,
      tenantId,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      contractNumber: nextNumber,
    });
    await amc.save();

    // await sendEmail(
    //   'user@example.com', // Replace with dynamic recipient, e.g., customer email
    //   `New AMC Created: ${data.contractNumber}`,
    //   `AMC ${data.contractNumber} has been created.`
    // );

    logger.info(`AMC created: ${data.contractNumber} for tenant ${tenantId}`);

    res.status(201).json({
      message: 'AMC created successfully',
      data: amc   // 👈 yaha pure amc bhejo, sirf "data" nahi
    });
  } catch (error) {
    logger.error(`Create AMC error: ${error}`);
    next(error);
  }
};

export const getAMCs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(400).json({ message: 'Tenant ID missing' });
      return;
    }

    const amcs = await AMC.find({ tenantId }).populate('customerId', 'fixedFields.name');

    // yahan customername manually add karte hain
    const formatted = amcs.map((amc: any) => ({
      ...amc.toObject(),
      customername: amc.customerId?.fixedFields?.name || "Unknown"
    }));

    res.status(200).json({ message: 'AMCs fetched successfully', data: formatted });
  } catch (error) {
    logger.error(`Get AMCs error: ${error}`);
    next(error);
  }
};


export const updateAMC = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { id } = req.params;
    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid AMC ID' });
      return;
    }

    const updateData = amcSchema.partial().parse(req.body);
    if (updateData.customerId && !Types.ObjectId.isValid(updateData.customerId)) {
      res.status(400).json({ message: 'Invalid Customer ID' });
      return;
    }

    // Transform dates for Mongoose update
    const updateFields: { [key: string]: any } = { ...updateData };
    if (updateData.startDate) {
      updateFields.startDate = new Date(updateData.startDate);
    }
    if (updateData.endDate) {
      updateFields.endDate = new Date(updateData.endDate);
    }

    const updatedAMC = await AMC.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: updateFields },
      { new: true, runValidators: true }
    ).populate('customerId');

    if (!updatedAMC) {
      res.status(404).json({ message: 'AMC not found' });
      return;
    }

    logger.info(`AMC updated: ${id} for tenant ${tenantId}`);
    res.json({
      id: updatedAMC._id,
      customerId: updatedAMC.customerId,
      contractNumber: updatedAMC.contractNumber,
      customername: updatedAMC.customername,
      startDate: updatedAMC.startDate,
      endDate: updatedAMC.endDate,
      price: updatedAMC.price,
      details: updatedAMC.details,
      status: updatedAMC.status,
      serviceFrequency: updatedAMC.serviceFrequency,
    });
  } catch (error) {
    logger.error(`Update AMC error: ${error}`);
    next(error);
  }
};

export const deleteAMC = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { id } = req.params;
    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid AMC ID' });
      return;
    }

    const deletedAMC = await AMC.findOneAndDelete({ _id: id, tenantId });
    if (!deletedAMC) {
      res.status(404).json({ message: 'AMC not found' });
      return;
    }

    logger.info(`AMC deleted: ${id} for tenant ${tenantId}`);
    res.json({ message: 'AMC deleted successfully' });
  } catch (error) {
    logger.error(`Delete AMC error: ${error}`);
    next(error);
  }
}; 