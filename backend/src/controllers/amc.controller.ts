import { Request, Response } from 'express';
import z from 'zod';
import { Types } from 'mongoose';
import AMC from '../models/AMC.model';
import { logger } from '../utils/logger';
import { sendEmail } from '../services/email.service';
import { errorResponse, successResponse } from '../utils/response';

const amcSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  contractNumber: z.string().min(1, 'Contract number is required'),
  customername: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  price: z.number().min(0, 'Price must be non-negative'),
  details: z.string().optional(),
  status: z.enum(['active', 'expired', 'cancelled']).optional().default('active'),
  serviceFrequency: z.enum(['monthly', 'annually', 'quarterly', 'half-yearly', 'yearly']).optional(),
});

export const createAMC = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const data = amcSchema.parse(req.body);
    const amc = new AMC({
      ...data,
      tenantId,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
    await amc.save();

    await sendEmail(
      'user@example.com', // Replace with dynamic recipient, e.g., customer email
      `New AMC Created: ${data.contractNumber}`,
      `AMC ${data.contractNumber} has been created for tenant ${req.tenant?.subdomain || 'unknown'}.`
    );

    logger.info(`AMC created: ${data.contractNumber} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: amc._id,
        customerId: amc.customerId,
        contractNumber: amc.contractNumber,
        customername: amc.customername,
        startDate: amc.startDate,
        endDate: amc.endDate,
        price: amc.price,
        details: amc.details,
        status: amc.status,
        serviceFrequency: amc.serviceFrequency,
      },
      'AMC created successfully',
      201
    );
  } catch (error) {
    logger.error(`Create AMC error: ${error}`);
    return errorResponse(res, error, 'Failed to create AMC', 400);
  }
};

export const getAMCs = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const amcs = await AMC.find({ tenantId }).populate('customerId');
    logger.info(`Fetched AMCs for tenant ${tenantId}`);
    return successResponse(res, amcs, 'AMCs fetched successfully');
  } catch (error) {
    logger.error(`Get AMCs error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch AMCs', 500);
  }
};

export const updateAMC = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const { id } = req.params;
    if (!Types.ObjectId.isValid(id)) {
      return errorResponse(res, null, 'Invalid AMC ID', 400);
    }

    const updateData = amcSchema.partial().parse(req.body);
    if (updateData.contractNumber) {
      return errorResponse(res, null, 'Contract number cannot be updated', 400);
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
      return errorResponse(res, null, 'AMC not found', 404);
    }

    logger.info(`AMC updated: ${id} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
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
      },
      'AMC updated successfully'
    );
  } catch (error) {
    logger.error(`Update AMC error: ${error}`);
    return errorResponse(res, error, 'Failed to update AMC', 400);
  }
};

export const deleteAMC = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const { id } = req.params;
    if (!Types.ObjectId.isValid(id)) {
      return errorResponse(res, null, 'Invalid AMC ID', 400);
    }

    const deletedAMC = await AMC.findOneAndDelete({ _id: id, tenantId });
    if (!deletedAMC) {
      return errorResponse(res, null, 'AMC not found', 404);
    }

    logger.info(`AMC deleted: ${id} for tenant ${tenantId}`);
    return successResponse(res, null, 'AMC deleted successfully');
  } catch (error) {
    logger.error(`Delete AMC error: ${error}`);
    return errorResponse(res, error, 'Failed to delete AMC', 500);
  }
};