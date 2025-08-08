// // import { Request, Response } from 'express';
// // import z from 'zod';
// // import Job from '../models/Jobs.model';
// // import { logger } from '../utils/logger';
// // import { errorResponse, successResponse } from '../utils/response';

// // const jobSchema = z.object({
// //   customer: z.string().min(1, 'Customer ID is required'),
// //   source: z.string().min(1, 'Source is required'),
// //   referredBy: z.string().optional(),
// //   serviceType: z.enum(['Carried by User', 'Courier', 'On Site', 'Pickup'], { message: 'Invalid service type' }),
// //   jobType: z.enum(['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], { message: 'Invalid job type' }),
// //   assignee: z.string().min(1, 'Assignee ID is required'),
// //   deviceInfo: z.object({
// //     deviceType: z.enum(['Laptop', 'Desktop', 'All in One', 'Monitor', 'Projector', 'CCTV', 'Motherboard', 'Printer'], { message: 'Invalid device type' }),
// //     deviceBrand: z.string().min(1, 'Device brand is required'),
// //     deviceModel: z.string().min(1, 'Device model is required'),
// //     serialNumber: z.string().min(1, 'Serial number is required'),
// //     accessories: z.string().optional(),
// //     storageLocation: z.string().optional(),
// //     devicePassword: z.string().optional(),
// //   }),
// //   serviceInfo: z.object({
// //     service: z.string().optional(),
// //     tags: z.array(z.string()).optional(),
// //     hardwareConfigurations: z.string().optional(),
// //     remarks: z.string().optional(),
// //   }),
// // });

// // export const createJob = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const data = jobSchema.parse(req.body);
// //     const job = new Job({
// //       ...data,
// //       tenantId,
// //     });
// //     await job.save();

// //     logger.info(`Job created: ${data.customer} for tenant ${tenantId}`);
// //     return successResponse(
// //       res,
// //       {
// //         id: job._id,
// //         customer: job.customer,
// //         source: job.source,
// //         referredBy: job.referredBy,
// //         serviceType: job.serviceType,
// //         jobType: job.jobType,
// //         assignee: job.assignee,
// //         deviceInfo: job.deviceInfo,
// //         serviceInfo: job.serviceInfo,
// //         status: job.status,
// //       },
// //       'Job created successfully',
// //       201
// //     );
// //   } catch (error) {
// //     logger.error(`Create job error: ${error}`);
// //     return errorResponse(res, error, 'Failed to create job', 400);
// //   }
// // };

// // export const getJobs = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const jobs = await Job.find({ tenantId }).populate('customer assignee');
// //     logger.info(`Fetched jobs for tenant ${tenantId}`);
// //     return successResponse(res, jobs, 'Jobs fetched successfully');
// //   } catch (error) {
// //     logger.error(`Get jobs error: ${error}`);
// //     return errorResponse(res, error, 'Failed to fetch jobs', 500);
// //   }
// // };


// // export const updateJob = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const jobId = req.params.id;
// //     if (!jobId) return errorResponse(res, null, 'Job ID is required', 400);

// //     const data = jobSchema.parse(req.body);

// //     const job = await Job.findOneAndUpdate(
// //       { _id: jobId, tenantId },
// //       { $set: data },
// //       { new: true, runValidators: true }
// //     ).populate('customer assignee');

// //     if (!job) {
// //       return errorResponse(res, null, 'Job not found or not authorized to update', 404);
// //     }

// //     logger.info(`Job updated: ${jobId} for tenant ${tenantId}`);
// //     return successResponse(
// //       res,
// //       {
// //         id: job._id,
// //         customer: job.customer,
// //         source: job.source,
// //         referredBy: job.referredBy,
// //         serviceType: job.serviceType,
// //         jobType: job.jobType,
// //         assignee: job.assignee,
// //         deviceInfo: job.deviceInfo,
// //         serviceInfo: job.serviceInfo,
// //         status: job.status,
// //       },
// //       'Job updated successfully'
// //     );
// //   } catch (error) {
// //     logger.error(`Update job error: ${error}`);
// //     return errorResponse(res, error, 'Failed to update job', 400);
// //   }
// // };

// import { Request, Response } from 'express';
// import z from 'zod';
// import { isValidObjectId } from 'mongoose';
// import CustomField from '../models/CustomField.model';
// import Category from '../models/Category.model';
// import { logger } from '../utils/logger';
// import { errorResponse, successResponse } from '../utils/response';
// import JobsModel from 'src/models/Jobs.model';

// // Dynamic validation for deviceInfo based on CustomField
// const validateDeviceInfo = async (tenantId: string, deviceInfo: any) => {
//   if (!deviceInfo || typeof deviceInfo !== 'object' || Array.isArray(deviceInfo)) {
//     throw new Error('deviceInfo must be an object');
//   }

//   const customFields = await CustomField.find({ tenantId });
//   const fieldNames = customFields.map((field) => field.name);

//   for (const key in deviceInfo) {
//     if (!fieldNames.includes(key)) {
//       throw new Error(`Invalid field: ${key}. Field must be defined in custom fields.`);
//     }
//     const fieldDef = customFields.find((f) => f.name === key);
//     if (!fieldDef) continue;

//     if (fieldDef.required && !deviceInfo[key]) {
//       throw new Error(`${key} is required`);
//     }

//     switch (fieldDef.type) {
//       case 'string':
//         if (typeof deviceInfo[key] !== 'string') throw new Error(`${key} must be a string`);
//         break;
//       case 'number':
//         if (typeof deviceInfo[key] !== 'number' || isNaN(deviceInfo[key])) throw new Error(`${key} must be a number`);
//         break;
//       case 'boolean':
//         if (typeof deviceInfo[key] !== 'boolean') throw new Error(`${key} must be a boolean`);
//         break;
//     }
//   }

//   return true;
// };

// const objectIdSchema = z.string().refine((val) => isValidObjectId(val), {
//   message: 'Invalid ObjectId format',
// });

// const jobSchema = z.object({
//   customer: objectIdSchema,
//   source: z.string().min(1, 'Source is required'),
//   referredBy: z.string().optional(),
//   serviceType: z.enum(['Carried by User', 'Courier', 'On Site', 'Pickup'], { message: 'Invalid service type' }),
//   jobType: z.enum(['AMC', 'Free', 'No Warranty', 'Return', 'Warranty'], { message: 'Invalid job type' }),
//   assignee: objectIdSchema,
//   category: objectIdSchema.optional(),
//   deviceInfo: z.record(z.any()).refine((val) => validateDeviceInfo, { message: 'Invalid deviceInfo structure' }), // Dynamic validation
//   serviceInfo: z.object({
//     service: z.string().optional(),
//     tags: z.array(z.string()).optional(),
//     hardwareConfigurations: z.string().optional(),
//     remarks: z.string().optional(),
//   }).optional(),
//   status: z.enum(['open', 'in-progress', 'completed']).default('open'),
//   title: z.string().min(1, 'Title is required'),
//   description: z.string().optional(),
//   priority: z.enum(['low', 'medium', 'high']).default('medium'),
//   dueDate: z.string().optional(),
//   comments: z.array(z.string()).optional(),
// });

// export const createJob = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const data = jobSchema.parse(req.body);

//     // Validate deviceInfo dynamically
//     await validateDeviceInfo(tenantId, data.deviceInfo);

//     // Validate category if provided
//     if (data.category) {
//       const category = await Category.findOne({ _id: data.category, tenantId, type: 'job' });
//       if (!category) {
//         return errorResponse(res, null, 'Invalid or non-existent job category', 400);
//       }
//     }

//     const job = new JobsModel({
//       ...data,
//       tenantId,
//       dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
//     });
//     await job.save();

//     logger.info(`Job created: ${data.title} for tenant ${tenantId}`);
//     return successResponse(
//       res,
//       {
//         _id: job._id,
//         tenantId: job.tenantId,
//         customer: job.customer,
//         source: job.source,
//         referredBy: job.referredBy,
//         serviceType: job.serviceType,
//         jobType: job.jobType,
//         assignee: job.assignee,
//         category: job.category,
//         deviceInfo: job.deviceInfo,
//         serviceInfo: job.serviceInfo,
//         status: job.status,
//         title: job.title,
//         description: job.description,
//         priority: job.priority,
//         dueDate: job.dueDate,
//         comments: job.comments,
//         createdAt: job.createdAt,
//         updatedAt: job.updatedAt,
//       },
//       'Job created successfully',
//       201
//     );
//   } catch (error) {
//     logger.error(`Create job error: ${error}`);
//     return errorResponse(res, error, 'Failed to create job', 400);
//   }
// };

// export const getJobs = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const jobs = await JobsModel.find({ tenantId }).populate('customer assignee category');
//     logger.info(`Fetched jobs for tenant ${tenantId}`);
//     return successResponse(res, jobs, 'Jobs fetched successfully');
//   } catch (error) {
//     logger.error(`Get jobs error: ${error}`);
//     return errorResponse(res, error, 'Failed to fetch jobs', 500);
//   }
// };

// export const updateJob = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const jobId = req.params.id;
//     if (!jobId) return errorResponse(res, null, 'Job ID is required', 400);

//     const data = jobSchema.parse(req.body);

//     // Validate deviceInfo dynamically
//     await validateDeviceInfo(tenantId, data.deviceInfo);

//     // Validate category if provided
//     if (data.category) {
//       const category = await Category.findOne({ _id: data.category, tenantId, type: 'job' });
//       if (!category) {
//         return errorResponse(res, null, 'Invalid or non-existent job category', 400);
//       }
//     }

//     const job = await JobsModel.findOneAndUpdate(
//       { _id: jobId, tenantId },
//       { $set: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : undefined } },
//       { new: true, runValidators: true }
//     ).populate('customer assignee category');

//     if (!job) {
//       return errorResponse(res, null, 'Job not found or not authorized to update', 404);
//     }

//     logger.info(`Job updated: ${jobId} for tenant ${tenantId}`);
//     return successResponse(
//       res,
//       {
//         _id: job._id,
//         tenantId: job.tenantId,
//         customer: job.customer,
//         source: job.source,
//         referredBy: job.referredBy,
//         serviceType: job.serviceType,
//         jobType: job.jobType,
//         assignee: job.assignee,
//         category: job.category,
//         deviceInfo: job.deviceInfo,
//         serviceInfo: job.serviceInfo,
//         status: job.status,
//         title: job.title,
//         description: job.description,
//         priority: job.priority,
//         dueDate: job.dueDate,
//         comments: job.comments,
//         createdAt: job.createdAt,
//         updatedAt: job.updatedAt,
//       },
//       'Job updated successfully'
//     );
//   } catch (error) {
//     logger.error(`Update job error: ${error}`);
//     return errorResponse(res, error, 'Failed to update job', 400);
//   }
// };

// export const deleteJob = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const jobId = req.params.id;
//     const job = await JobsModel.findOneAndDelete({ _id: jobId, tenantId });

//     if (!job) {
//       return errorResponse(res, null, 'Job not found', 404);
//     }

//     logger.info(`Job deleted: ${jobId} for tenant ${tenantId}`);
//     return successResponse(res, null, 'Job deleted successfully');
//   } catch (error) {
//     logger.error(`Delete job error: ${error}`);
//     return errorResponse(res, error, 'Failed to delete job', 500);
//   }
// };


import { Request, Response } from 'express';
import z from 'zod';
import { isValidObjectId } from 'mongoose';
import Category from '../models/Category.model';
import { validateCustomFields } from '../utils/customFieldValidation';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import CategoryModel from '../models/Category.model';
import JobsModel from 'src/models/Jobs.model';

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
      const category = await CategoryModel.findOne({ _id: fixedFields.category, tenantId, type: 'job' });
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

    const populatedJob = await JobsModel.findById(job._id).populate('fixedFields.customer fixedFields.assignee fixedFields.category')

    logger.info(`Job created: ${fixedFields.title} for tenant ${tenantId}`);
    return successResponse(res, populatedJob, 'Job created successfully', 201);
  } catch (error) {
    logger.error(`Create job error: ${error}`);
    return errorResponse(res, error, 'Failed to create job', 400);
  }
};

export const getJobs = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const jobs = await JobsModel.find({ tenantId }).populate('fixedFields.customer fixedFields.assignee fixedFields.category')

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
    ).populate('fixedFields.customer fixedFields.assignee fixedFields.category')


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