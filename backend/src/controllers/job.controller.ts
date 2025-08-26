// import { Request, Response } from 'express';
// import z from 'zod';
// import { isValidObjectId } from 'mongoose';
// import Category from '../models/Category.model';
// import { validateCustomFields } from '../utils/customFieldValidation';
// import { logger } from '../utils/logger';
// import { errorResponse, successResponse } from '../utils/response';
// import CategoryModel from '../models/Category.model';
// import JobsModel from 'src/models/Jobs.model';
// import mongoose from 'mongoose';

// const objectIdSchema = z.string().refine((val) => isValidObjectId(val), {
//   message: 'Invalid ObjectId format',
// });

// const jobSchema = z.object({
//   fixedFields: z.object({
//     customer: objectIdSchema,
//     source: z.string().min(1, 'Source is required'),
//     referredBy: z.string().optional(),
//     serviceType: z.enum(['Carried by User', 'Courier', 'On Site', 'Pickup'], { message: 'Invalid service type' }),
//     jobType: z.enum(['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], { message: 'Invalid job type' }),
//     assignee: objectIdSchema,
//     category: objectIdSchema.optional(),
//     status: z.enum(['open', 'in-progress', 'completed']).default('open'),
//     title: z.string().min(1, 'Title is required'),
//     description: z.string().optional(),
//     priority: z.enum(['low', 'medium', 'high']).default('medium'),
//     dueDate: z.string().optional(),
//     comments: z.array(z.string()).optional(),
//     serviceInfo: z
//       .object({
//         service: z.string().optional(),
//         tags: z.array(z.string()).optional(),
//         remarks: z.string().optional(),
//       })
//       .optional(),
//   }),
//   customFields: z.record(z.any()).optional(),
// });

// export const createJob = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { fixedFields, customFields = {} } = jobSchema.parse(req.body);

//     // Validate custom fields
//     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'jobs', customFields);
//     if (!isValid) {
//       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
//     }

//     // Validate category if provided
//     if (fixedFields.category) {
//       const category = await CategoryModel.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
//       if (!category) {
//         return errorResponse(res, null, 'Invalid or non-existent job category', 400);
//       }
//     }

//     const job = new JobsModel({
//       tenantId,
//       fixedFields: {
//         ...fixedFields,
//         dueDate: fixedFields.dueDate ? new Date(fixedFields.dueDate) : undefined,
//       },
//       customFields,
//     });
//     await job.save();

//     const populatedJob = await JobsModel.findById(job._id).populate('fixedFields.customer fixedFields.assignee fixedFields.category')

//     logger.info(`Job created: ${fixedFields.title} for tenant ${tenantId}`);
//     return successResponse(res, populatedJob, 'Job created successfully', 201);
//   } catch (error) {
//     logger.error(`Create job error: ${error}`);
//     return errorResponse(res, error, 'Failed to create job', 400);
//   }
// };

// export const getJobs = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const jobs = await JobsModel.find({ tenantId }).populate('fixedFields.customer fixedFields.assignee fixedFields.category')

//     logger.info(`Fetched jobs for tenant ${tenantId}`);
//     return successResponse(res, jobs, 'Jobs fetched successfully');
//   } catch (error) {
//     logger.error(`Get jobs error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch jobs', 500);
//   }
// };


import { Request, Response } from 'express';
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
}).optional();

const jobSchema = z.object({
  fixedFields: z.object({
    customer: objectIdSchema,
    source: z.string().min(1, 'Source is required'),
    referredBy: z.string().optional(),
    serviceType: z.enum(['Carried by User', 'Courier', 'On Site', 'Pickup'], { message: 'Invalid service type' }),
    jobType: z.enum(['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], { message: 'Invalid job type' }),
    assignee: objectIdSchema,
    category: objectIdSchema,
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

export const createJob = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const { fixedFields, customFields = {} } = jobSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'jobs', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    // Validate category if provided
    if (fixedFields.category) {
      const category = await Category.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
      if (!category) {
        return errorResponse(res, null, 'Invalid or non-existent job category', 400);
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
    return successResponse(res, populatedJob, 'Job created successfully', 201);
  } catch (error) {
    logger.error(`Create job error: ${error}`);
    return errorResponse(res, error, 'Failed to create job', 400);
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) return errorResponse(res, null, 'Invalid Job ID', 400);

    const { fixedFields, customFields = {} } = jobSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'jobs', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    // Validate category if provided
    if (fixedFields.category) {
      const category = await Category.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
      if (!category) {
        return errorResponse(res, null, 'Invalid or non-existent job category', 400);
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
      return errorResponse(res, null, 'Job not found or not authorized to update', 404);
    }

    logger.info(`Job updated: ${jobId} for tenant ${tenantId}`);
    return successResponse(res, job, 'Job updated successfully');
  } catch (error) {
    logger.error(`Update job error: ${error}`);
    return errorResponse(res, error, 'Failed to update job', 400);
  }
};


export const getJobs = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    // const query = { tenantId };
    const query: {
      tenantId: string | mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = { tenantId: tenantId.toString() };

    if (req.user?.role !== 'admin') {
      query['fixedFields.assignee'] = req.user!.id.toString();
    }


    const jobs = await JobsModel.find(query);
    return successResponse(res, jobs, 'Jobs fetched successfully', 200);
  } catch (error) {
    logger.error(`Get jobs error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch jobs', 500);
  }
};


// export const updateJob = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const jobId = req.params.id;
//     if (!isValidObjectId(jobId)) return errorResponse(res, null, 'Invalid Job ID', 400);

//     const { fixedFields, customFields = {} } = jobSchema.parse(req.body);

//     // Validate custom fields
//     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'jobs', customFields);
//     if (!isValid) {
//       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
//     }

//     // Validate category if provided
//     if (fixedFields.category) {
//       const category = await Category.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
//       if (!category) {
//         return errorResponse(res, null, 'Invalid or non-existent job category', 400);
//       }
//     }

//     const job = await JobsModel.findOneAndUpdate(
//       { _id: jobId, tenantId },
//       {
//         $set: {
//           fixedFields: {
//             ...fixedFields,
//             dueDate: fixedFields.dueDate ? new Date(fixedFields.dueDate) : undefined,
//           },
//           customFields,
//         },
//       },
//       { new: true, runValidators: true }
//     ).populate('fixedFields.customer fixedFields.assignee fixedFields.category')


//     if (!job) {
//       return errorResponse(res, null, 'Job not found or not authorized to update', 404);
//     }

//     logger.info(`Job updated: ${jobId} for tenant ${tenantId}`);
//     return successResponse(res, job, 'Job updated successfully');
//   } catch (error) {
//     logger.error(`Update job error: ${error}`);
//     return errorResponse(res, error, 'Failed to update job', 400);
//   }
// };

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) return errorResponse(res, null, 'Invalid Job ID', 400);

    const job = await JobsModel.findOneAndDelete({ _id: jobId, tenantId });

    if (!job) {
      return errorResponse(res, null, 'Job not found', 404);
    }

    logger.info(`Job deleted: ${jobId} for tenant ${tenantId}`);
    return successResponse(res, null, 'Job deleted successfully');
  } catch (error) {
    logger.error(`Delete job error: ${error}`);
    return errorResponse(res, error, 'Failed to delete job', 500);
  }
};