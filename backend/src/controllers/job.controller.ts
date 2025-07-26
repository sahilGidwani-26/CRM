import { Request, Response } from 'express';
import z from 'zod';
import Job from '../models/Jobs.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';

const jobSchema = z.object({
  customer: z.string().min(1, 'Customer ID is required'),
  source: z.string().min(1, 'Source is required'),
  referredBy: z.string().optional(),
  serviceType: z.enum(['Carried by User', 'Courier', 'On Site', 'Pickup'], { message: 'Invalid service type' }),
  jobType: z.enum(['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], { message: 'Invalid job type' }),
  assignee: z.string().min(1, 'Assignee ID is required'),
  deviceInfo: z.object({
    deviceType: z.enum(['Laptop', 'Desktop', 'All in One', 'Monitor', 'Projector', 'CCTV', 'Motherboard', 'Printer'], { message: 'Invalid device type' }),
    deviceBrand: z.string().min(1, 'Device brand is required'),
    deviceModel: z.string().min(1, 'Device model is required'),
    serialNumber: z.string().min(1, 'Serial number is required'),
    accessories: z.string().optional(),
    storageLocation: z.string().optional(),
    devicePassword: z.string().optional(),
  }),
  serviceInfo: z.object({
    service: z.string().optional(),
    tags: z.array(z.string()).optional(),
    hardwareConfigurations: z.string().optional(),
    remarks: z.string().optional(),
  }),
});

export const createJob = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const data = jobSchema.parse(req.body);
    const job = new Job({
      ...data,
      tenantId,
    });
    await job.save();

    logger.info(`Job created: ${data.customer} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: job._id,
        customer: job.customer,
        source: job.source,
        referredBy: job.referredBy,
        serviceType: job.serviceType,
        jobType: job.jobType,
        assignee: job.assignee,
        deviceInfo: job.deviceInfo,
        serviceInfo: job.serviceInfo,
        status: job.status,
      },
      'Job created successfully',
      201
    );
  } catch (error) {
    logger.error(`Create job error: ${error}`);
    return errorResponse(res, error, 'Failed to create job', 400);
  }
};

export const getJobs = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const jobs = await Job.find({ tenantId }).populate('customer assignee');
    logger.info(`Fetched jobs for tenant ${tenantId}`);
    return successResponse(res, jobs, 'Jobs fetched successfully');
  } catch (error) {
    logger.error(`Get jobs error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch jobs', 500);
  }
};


export const updateJob = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const jobId = req.params.id;
    if (!jobId) return errorResponse(res, null, 'Job ID is required', 400);

    const data = jobSchema.parse(req.body);

    const job = await Job.findOneAndUpdate(
      { _id: jobId, tenantId },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('customer assignee');

    if (!job) {
      return errorResponse(res, null, 'Job not found or not authorized to update', 404);
    }

    logger.info(`Job updated: ${jobId} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: job._id,
        customer: job.customer,
        source: job.source,
        referredBy: job.referredBy,
        serviceType: job.serviceType,
        jobType: job.jobType,
        assignee: job.assignee,
        deviceInfo: job.deviceInfo,
        serviceInfo: job.serviceInfo,
        status: job.status,
      },
      'Job updated successfully'
    );
  } catch (error) {
    logger.error(`Update job error: ${error}`);
    return errorResponse(res, error, 'Failed to update job', 400);
  }
};