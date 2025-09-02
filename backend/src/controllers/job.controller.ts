import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import { isValidObjectId } from 'mongoose';
import Category from '../models/Category.model';
import { validateCustomFields } from '../utils/customFieldValidation';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import JobsModel from '../models/Jobs.model';
import mongoose from 'mongoose';

const objectIdSchema = z.string().refine((val) => isValidObjectId(val), {
  message: 'Invalid ObjectId format',
});

const jobSchema = z.object({
  fixedFields: z.object({
    customer: objectIdSchema,
    source: z.string().min(1, 'Source is required'),
    referredBy: z.string().optional(),
    serviceType: z.enum(['Carried by User', 'Courier', 'On Site', 'Pickup'], { message: 'Invalid service type' }),
    jobType: z.enum(['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], { message: 'Invalid job type' }),
    assignee: objectIdSchema,
    category: objectIdSchema.optional(),
    status: z.enum(['open', 'in-progress', 'completed']).default('open'),
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    dueDate: z.string().optional(),
    comments: z.array(z.string()).optional(),
    serviceInfo: z
      .object({
        service: z.string().optional(),
        tags: z.array(z.string()).optional(),
        remarks: z.string().optional(),
      })
      .optional(),
  }),
  customFields: z.record(z.any()).optional(),
});

export const createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { fixedFields, customFields = {} } = jobSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'jobs', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    // Validate category if provided
    if (fixedFields.category) {
      const category = await Category.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
      if (!category) {
        res.status(400).json({ message: 'Invalid or non-existent job category' });
        return;
      }
    }

    const job = new JobsModel({
      tenantId,
      fixedFields: {
        ...fixedFields,
        dueDate: fixedFields.dueDate ? new Date(fixedFields.dueDate) : undefined,
      },
      customFields,
    });
    await job.save();

    const populatedJob = await JobsModel.findById(job._id).populate('fixedFields.customer fixedFields.assignee fixedFields.category');

    logger.info(`Job created: ${fixedFields.title} for tenant ${tenantId}`);
    res.status(201).json({ message: 'Job created successfully', populatedJob });
  } catch (error) {
    logger.error(`Create job error: ${error}`);
    next(error);
  }
};

export const getJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const query: {
      tenantId: string | mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = { tenantId: tenantId.toString() };

    if (req.user?.role !== 'admin') {
      query['fixedFields.assignee'] = req.user!.id.toString();
    }

    const jobs = await JobsModel.find(query).populate('fixedFields.customer fixedFields.assignee fixedFields.category');

    res.json({ message: 'Jobs fetched successfully', jobs });
  } catch (error) {
    logger.error(`Get jobs error: ${error}`);
    next(error);
  }
};

export const updateJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      res.status(400).json({ message: 'Invalid Job ID' });
      return;
    }

    const { fixedFields, customFields = {} } = jobSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'jobs', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    // Validate category if provided
    if (fixedFields.category) {
      const category = await Category.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
      if (!category) {
        res.status(400).json({ message: 'Invalid or non-existent job category' });
        return;
      }
    }

    const job = await JobsModel.findOneAndUpdate(
      { _id: jobId, tenantId },
      {
        $set: {
          fixedFields: {
            ...fixedFields,
            dueDate: fixedFields.dueDate ? new Date(fixedFields.dueDate) : undefined,
          },
          customFields,
        },
      },
      { new: true, runValidators: true }
    ).populate('fixedFields.customer fixedFields.assignee fixedFields.category');

    if (!job) {
      res.status(404).json({ message: 'Job not found or not authorized to update' });
      return;
    }

    logger.info(`Job updated: ${jobId} for tenant ${tenantId}`);
    res.json({ message: 'Job updated successfully', job });
  } catch (error) {
    logger.error(`Update job error: ${error}`);
    next(error);
  }
};

export const deleteJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      res.status(400).json({ message: 'Invalid Job ID' });
      return;
    }

    const job = await JobsModel.findOneAndDelete({ _id: jobId, tenantId });

    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }

    logger.info(`Job deleted: ${jobId} for tenant ${tenantId}`);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    logger.error(`Delete job error: ${error}`);
    next(error);
  }
};


export const getJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      res.status(400).json({ message: 'Invalid Job ID' });
      return;
    }

    const query: any = { _id: jobId, tenantId };
    if (req.user?.role !== 'admin') {
      query['fixedFields.assignee'] = req.user!.id.toString();
    }

    const job = await JobsModel.findOne(query).populate('fixedFields.customer fixedFields.assignee fixedFields.category');

    if (!job) {
      res.status(404).json({ message: 'Job not found or not authorized' });
      return;
    }

    res.json({ message: 'Job fetched successfully', job });
  } catch (error) {
    logger.error(`Get job by id error: ${error}`);
    next(error);
  }
};