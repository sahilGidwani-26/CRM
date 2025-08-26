// // // import { Request, Response } from 'express';
// // // import z from 'zod';
// // // import Lead from '../models/Lead.model';
// // // import { logger } from '../utils/logger';
// // // import { successResponse, errorResponse } from '../utils/response';
// // // import { validateCustomFields } from '../utils/customFieldValidation';

// // // const leadSchema = z.object({
// // //   fixedFields: z.object({
// // //     name: z.string().min(1, 'Name is required'),
// // //     email: z.string().email().optional(),
// // //     phone: z.string().optional(),
// // //     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
// // //     source: z.string().optional(),
// // //     followUpDate: z.string().optional(),
// // //     leadType: z.string().optional(),
// // //     leadSource: z.string().optional(),
// // //     referredBy: z.string().optional(),
// // //     nextFollowUp: z.string().optional(),
// // //     assignee: z.string().optional(),
// // //   }),
// // //   customFields: z.record(z.any()).optional(),
// // // });


// // // const updateLeadSchema = z.object({
// // //   fixedFields: z.object({
// // //     name: z.string().min(1, 'Name is required').optional(),
// // //     email: z.string().email().optional(),
// // //     phone: z.string().optional(),
// // //     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
// // //     source: z.string().optional(),
// // //     followUpDate: z.string().optional(),
// // //     leadType: z.string().optional(),
// // //     leadSource: z.string().optional(),
// // //     referredBy: z.string().optional(),
// // //     nextFollowUp: z.string().optional(),
// // //     assignee: z.string().optional(),
// // //   }).optional(),
// // //   customFields: z.record(z.any()).optional(),
// // // });


// // // export const createLead = async (req: Request, res: Response) => {
// // //   try {
// // //     const tenantId = req.tenant?._id;
// // //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// // //     const { fixedFields, customFields } = leadSchema.parse(req.body);

// // //     // Validate custom fields
// // //     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
// // //     if (!isValid) {
// // //       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
// // //     }

// // //     const lead = new Lead({
// // //       tenantId,
// // //       fixedFields: {
// // //         ...fixedFields,
// // //         followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : undefined,
// // //         nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : undefined,
// // //       },
// // //       customFields: customFields || {},
// // //     });

// // //     await lead.save();

// // //     logger.info(`Lead created: ${fixedFields.name} for tenant ${tenantId}`);
// // //     return successResponse(
// // //       res,
// // //       {
// // //         id: lead._id,
// // //         tenantId: lead.tenantId,
// // //         fixedFields: lead.fixedFields,
// // //         customFields: lead.customFields,
// // //         createdAt: lead.createdAt,
// // //       },
// // //       'Lead created successfully',
// // //       201
// // //     );
// // //   } catch (error) {
// // //     logger.error(`Create lead error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to create lead', 400);
// // //   }
// // // };



// // // export const getLeads = async (req: Request, res: Response) => {
// // //   try {
// // //     const tenantId = req.tenant?._id;
// // //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// // //     const leads = await Lead.find({ tenantId });

// // //     return successResponse(res, leads, 'Leads retrieved successfully', 200);
// // //   } catch (error) {
// // //     logger.error(`Get leads error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to retrieve leads', 400);
// // //   }
// // // };


// // // export const updateLead = async (req: Request, res: Response) => {
// // //   try {
// // //     const tenantId = req.tenant?._id;
// // //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// // //     const leadId = req.params.id;
// // //     if (!leadId) return errorResponse(res, null, 'Lead ID is required', 400);

// // //     const { fixedFields, customFields } = updateLeadSchema.parse(req.body);

// // //     // Validate custom fields
// // //     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
// // //     if (!isValid) {
// // //       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
// // //     }

// // //     const lead = await Lead.findOne({ _id: leadId, tenantId });
// // //     if (!lead) return errorResponse(res, null, 'Lead not found', 404);

// // //     if (fixedFields) {
// // //       Object.assign(lead.fixedFields, {
// // //         ...fixedFields,
// // //         followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : lead.fixedFields.followUpDate,
// // //         nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : lead.fixedFields.nextFollowUp,
// // //       });
// // //     }

// // //     if (customFields) {
// // //       lead.customFields = { ...lead.customFields, ...customFields };
// // //     }

// // //     await lead.save();

// // //     logger.info(`Lead updated: ${lead._id} for tenant ${tenantId}`);
// // //     return successResponse(res, lead, 'Lead updated successfully', 200);
// // //   } catch (error) {
// // //     logger.error(`Update lead error: ${error}`);
// // //     return errorResponse(res, error, 'Failed to update lead', 400);
// // //   }
// // // };

// // import { Request, Response } from 'express';
// // import z from 'zod';
// // import Lead from '../models/Lead.model';
// // import Quotation from '../models/Quotation.model';
// // import { logger } from '../utils/logger';
// // import { successResponse, errorResponse } from '../utils/response';
// // import { validateCustomFields } from '../utils/customFieldValidation';

// // const leadSchema = z.object({
// //   fixedFields: z.object({
// //     name: z.string().min(1, 'Name is required'),
// //     email: z.string().email().optional(),
// //     phone: z.string().optional(),
// //     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
// //     source: z.string().optional(),
// //     followUpDate: z.string().optional(),
// //     leadType: z.string().optional(),
// //     leadSource: z.string().optional(),
// //     referredBy: z.string().optional(),
// //     nextFollowUp: z.string().optional(),
// //     assignee: z.string().optional(),
// //   }),
// //   customFields: z.record(z.any()).optional(),
// // });


// // const updateLeadSchema = z.object({
// //   fixedFields: z.object({
// //     name: z.string().min(1, 'Name is required').optional(),
// //     email: z.string().email().optional(),
// //     phone: z.string().optional(),
// //     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
// //     source: z.string().optional(),
// //     followUpDate: z.string().optional(),
// //     leadType: z.string().optional(),
// //     leadSource: z.string().optional(),
// //     referredBy: z.string().optional(),
// //     nextFollowUp: z.string().optional(),
// //     assignee: z.string().optional(),
// //   }).optional(),
// //   customFields: z.record(z.any()).optional(),
// // });


// // export const createLead = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const { fixedFields, customFields } = leadSchema.parse(req.body);

// //     // Validate custom fields
// //     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
// //     if (!isValid) {
// //       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
// //     }

// //     const lead = new Lead({
// //       tenantId,
// //       fixedFields,
// //       customFields,
// //     });
// //     await lead.save();

// //     logger.info(`Lead created: ${lead._id} for tenant ${tenantId}`);
// //     return successResponse(res, lead, 'Lead created successfully', 201);
// //   } catch (error) {
// //     logger.error(`Create lead error: ${error}`);
// //     return errorResponse(res, error, 'Failed to create lead', 400);
// //   }
// // };

// // export const getLeads = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const leads = await Lead.find({ tenantId });

// //     return successResponse(res, leads, 'Leads retrieved successfully', 200);
// //   } catch (error) {
// //     logger.error(`Get leads error: ${error}`);
// //     return errorResponse(res, error, 'Failed to retrieve leads', 400);
// //   }
// // };

// // export const updateLead = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const leadId = req.params.id;
// //     if (!leadId) return errorResponse(res, null, 'Lead ID is required', 400);

// //     const { fixedFields, customFields } = updateLeadSchema.parse(req.body);

// //     // Validate custom fields
// //     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
// //     if (!isValid) {
// //       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
// //     }

// //     const lead = await Lead.findOne({ _id: leadId, tenantId });
// //     if (!lead) return errorResponse(res, null, 'Lead not found', 404);

// //     if (fixedFields) {
// //       Object.assign(lead.fixedFields, {
// //         ...fixedFields,
// //         followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : lead.fixedFields.followUpDate,
// //         nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : lead.fixedFields.nextFollowUp,
// //       });
// //     }

// //     if (customFields) {
// //       lead.customFields = { ...lead.customFields, ...customFields };
// //     }

// //     await lead.save();

// //     logger.info(`Lead updated: ${lead._id} for tenant ${tenantId}`);
// //     return successResponse(res, lead, 'Lead updated successfully', 200);
// //   } catch (error) {
// //     logger.error(`Update lead error: ${error}`);
// //     return errorResponse(res, error, 'Failed to update lead', 400);
// //   }
// // };

// // export const createQuotationFromLead = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const leadId = req.params.id;
// //     const lead = await Lead.findOne({ _id: leadId, tenantId });
// //     if (!lead) return errorResponse(res, null, 'Lead not found', 404);

// //     if (lead.fixedFields.status !== 'qualified') return errorResponse(res, null, 'Lead must be qualified to create quotation', 400);

// //     const quotation = new Quotation({
// //       tenantId,
// //       leadId,
// //       customerId: null, // You may need to link or create a customer
// //       quotationNumber: `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
// //       items: [],
// //       totalAmount: 0,
// //       gstApplied: false,
// //       status: 'draft',
// //     });
// //     await quotation.save();

// //     // Update lead with quotationId if added to model
// //     // lead.quotationId = quotation._id;
// //     // await lead.save();

// //     logger.info(`Quotation created from lead: ${leadId} for tenant ${tenantId}`);
// //     return successResponse(res, quotation, 'Quotation created from lead successfully', 201);
// //   } catch (error) {
// //     logger.error(`Create quotation from lead error: ${error}`);
// //     return errorResponse(res, error, 'Failed to create quotation from lead', 500);
// //   }
// // };


// import { Request, Response } from 'express';
// import z from 'zod';
// import Lead from '../models/Lead.model';
// import Quotation from '../models/Quotation.model';
// import Customer from '../models/Customer.model';
// import { logger } from '../utils/logger';
// import { successResponse, errorResponse } from '../utils/response';
// import { validateCustomFields } from '../utils/customFieldValidation';
// import { getNextQuotationNumber } from 'src/utils/getNextQuotationNumber';

// const leadSchema = z.object({
//   fixedFields: z.object({
//     name: z.string().min(1, 'Name is required'),
//     email: z.string().email().optional(),
//     phone: z.string().optional(),
//     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
//     source: z.string().optional(),
//     followUpDate: z.string().optional(),
//     leadType: z.string().optional(),
//     leadSource: z.string().optional(),
//     referredBy: z.string().optional(),
//     nextFollowUp: z.string().optional(),
//     assignee: z.string().optional(),
//   }),
//   customFields: z.record(z.any()).optional(),
// });

// const updateLeadSchema = z.object({
//   fixedFields: z.object({
//     name: z.string().min(1, 'Name is required').optional(),
//     email: z.string().email().optional(),
//     phone: z.string().optional(),
//     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
//     source: z.string().optional(),
//     followUpDate: z.string().optional(),
//     leadType: z.string().optional(),
//     leadSource: z.string().optional(),
//     referredBy: z.string().optional(),
//     nextFollowUp: z.string().optional(),
//     assignee: z.string().optional(),
//   }).optional(),
//   customFields: z.record(z.any()).optional(),
// });

// export const createLead = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { fixedFields, customFields } = leadSchema.parse(req.body);

//     // Validate custom fields
//     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
//     if (!isValid) {
//       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
//     }

//     const lead = new Lead({
//       tenantId,
//       fixedFields,
//       customFields,
//     });
//     await lead.save();

//     logger.info(`Lead created: ${lead._id} for tenant ${tenantId}`);
//     return successResponse(res, lead, 'Lead created successfully', 201);
//   } catch (error) {
//     logger.error(`Create lead error: ${error}`);
//     return errorResponse(res, error, 'Failed to create lead', 500);
//   }
// };

// export const getLeads = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const leads = await Lead.find({ tenantId });

//     return successResponse(res, leads, 'Leads retrieved successfully', 200);
//   } catch (error) {
//     logger.error(`Get leads error: ${error}`);
//     return errorResponse(res, error, 'Failed to retrieve leads', 400);
//   }
// };

// export const updateLead = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const leadId = req.params.id;
//     if (!leadId) return errorResponse(res, null, 'Lead ID is required', 400);

//     const { fixedFields, customFields } = updateLeadSchema.parse(req.body);

//     // Validate custom fields
//     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
//     if (!isValid) {
//       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
//     }

//     const lead = await Lead.findOne({ _id: leadId, tenantId });
//     if (!lead) return errorResponse(res, null, 'Lead not found', 404);

//     if (fixedFields) {
//       Object.assign(lead.fixedFields, {
//         ...fixedFields,
//         followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : lead.fixedFields.followUpDate,
//         nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : lead.fixedFields.nextFollowUp,
//       });
//     }

//     if (customFields) {
//       lead.customFields = { ...lead.customFields, ...customFields };
//     }

//     await lead.save();

//     logger.info(`Lead updated: ${lead._id} for tenant ${tenantId}`);
//     return successResponse(res, lead, 'Lead updated successfully', 200);
//   } catch (error) {
//     logger.error(`Update lead error: ${error}`);
//     return errorResponse(res, error, 'Failed to update lead', 400);
//   }
// };

// // export const createQuotationFromLead = async (req: Request, res: Response) => {
// //   try {
// //     const tenantId = req.tenant?._id;
// //     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

// //     const leadId = req.params.id;
// //     const lead = await Lead.findOne({ _id: leadId, tenantId });
// //     if (!lead) return errorResponse(res, null, 'Lead not found', 404);

// //     if (lead.fixedFields.status !== 'qualified') {
// //       return errorResponse(res, null, 'Lead must be qualified to create quotation', 400);
// //     }

// //     // Create or find customer
// //     let customer = await Customer.findOne({ 'fixedFields.email': lead.fixedFields.email });
// //     if (!customer) {
// //       customer = new Customer({
// //         tenantId,
// //         fixedFields: {
// //           name: lead.fixedFields.name,
// //           email: lead.fixedFields.email,
// //           phone: lead.fixedFields.phone,
// //         },
// //       });
// //       await customer.save();
// //     }

// //     // Create quotation
// //     const quotationNumber = `QUO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
// //     const quotation = new Quotation({
// //       tenantId,
// //       customerId: customer._id,
// //       leadId: lead._id,
// //       quotationNumber,
// //       items: [], // Start with empty items
// //       totalAmount: 0,
// //       gstApplied: false,
// //       status: 'draft',
// //     });
// //     await quotation.save();

// //     // Update lead with quotation ID if needed (add quotationId to Lead model if not present)
// //     // lead.quotationId = quotation._id;
// //     // await lead.save();

// //     logger.info(`Quotation created from lead: ${lead._id} for tenant ${tenantId}`);
// //     return successResponse(res, quotation, 'Quotation created from lead successfully', 201);
// //   } catch (error) {
// //     logger.error(`Create quotation from lead error: ${error}`);
// //     return errorResponse(res, error, 'Failed to create quotation from lead', 500);
// //   }
// // };


// export const createQuotationFromLead = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const leadId = req.params.id;
//     const lead = await Lead.findOne({ _id: leadId, tenantId });
//     if (!lead) return errorResponse(res, null, 'Lead not found', 404);

//     if (lead.fixedFields.status !== 'qualified') {
//       return errorResponse(res, null, 'Lead must be qualified to create quotation', 400);
//     }

//     // Create or find customer
//     let customer = await Customer.findOne({ 'fixedFields.email': lead.fixedFields.email });
//     if (!customer) {
//       customer = new Customer({
//         tenantId,
//         fixedFields: {
//           name: lead.fixedFields.name,
//           email: lead.fixedFields.email,
//           phone: lead.fixedFields.phone,
//         },
//       });
//       await customer.save();
//     }

//     // Create quotation
//     const quotationNumber = await getNextQuotationNumber(tenantId.toString());
//     const quotation = new Quotation({
//       tenantId,
//       customerId: customer._id,
//       leadId: lead._id,
//       quotationNumber,
//       items: [],
//       totalAmount: 0,
//       gstApplied: false,
//       status: 'draft',
//       assignee: lead.fixedFields.assignee || null, // Inherit assignee from lead
//     });
//     await quotation.save();

//     logger.info(`Quotation created from lead: ${lead._id} for tenant ${tenantId} with assignee ${quotation.assignee}`);
//     return successResponse(res, quotation, 'Quotation created from lead successfully', 201);
//   } catch (error) {
//     logger.error(`Create quotation from lead error: ${error}`);
//     return errorResponse(res, error, 'Failed to create quotation from lead', 500);
//   }
// };

// import { Request, Response } from 'express';
// import z from 'zod';
// import Lead from '../models/Lead.model';
// import Quotation from '../models/Quotation.model';
// import Customer from '../models/Customer.model';
// import { logger } from '../utils/logger';
// import { successResponse, errorResponse } from '../utils/response';
// import { validateCustomFields } from '../utils/customFieldValidation';
// import mongoose from 'mongoose';
// import { getNextQuotationNumber } from 'src/utils/getNextQuotationNumber';

// const leadSchema = z.object({
//   fixedFields: z.object({
//     name: z.string().min(1, 'Name is required'),
//     email: z.string().email().optional(),
//     phone: z.string().optional(),
//     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
//     source: z.string().optional(),
//     followUpDate: z.string().optional(),
//     leadType: z.string().optional(),
//     leadSource: z.string().optional(),
//     referredBy: z.string().optional(),
//     nextFollowUp: z.string().optional(),
//     assignee: z.string().optional(),
//   }),
//   customFields: z.record(z.any()).optional(),
// });

// const updateLeadSchema = z.object({
//   fixedFields: z.object({
//     name: z.string().min(1, 'Name is required').optional(),
//     email: z.string().email().optional(),
//     phone: z.string().optional(),
//     status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
//     source: z.string().optional(),
//     followUpDate: z.string().optional(),
//     leadType: z.string().optional(),
//     leadSource: z.string().optional(),
//     referredBy: z.string().optional(),
//     nextFollowUp: z.string().optional(),
//     assignee: z.string().optional(),
//   }).optional(),
//   customFields: z.record(z.any()).optional(),
// });

// export const createLead = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

//     const { fixedFields, customFields } = leadSchema.parse(req.body);

//     // Validate custom fields
//     const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
//     if (!isValid) {
//       return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
//     }

//     const lead = new Lead({
//       tenantId,
//       fixedFields,
//       customFields,
//     });
//     await lead.save();

//     logger.info(`Lead created: ${lead._id} for tenant ${tenantId}`);
//     return successResponse(res, lead, 'Lead created successfully', 201);
//   } catch (error) {
//     logger.error(`Create lead error: ${error}`);
//     return errorResponse(res, error, 'Failed to create lead', 500);
//   }
// };


import { Request, Response } from 'express';
import z from 'zod';
import Lead from '../models/Lead.model';
import Customer from '../models/Customer.model';
import Quotation from '../models/Quotation.model';
import { logger } from '../utils/logger';
import { successResponse, errorResponse } from '../utils/response';
import { validateCustomFields } from '../utils/customFieldValidation';
import mongoose from 'mongoose';
import { getNextQuotationNumber } from 'src/utils/getNextQuotationNumber';

const leadSchema = z.object({
  fixedFields: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
    source: z.string().optional(),
    followUpDate: z.string().optional(),
    leadType: z.string().optional(),
    leadSource: z.string().optional(),
    referredBy: z.string().optional(),
    nextFollowUp: z.string().optional(),
    assignee: z.string().optional(),
  }),
  customFields: z.record(z.any()).optional(),
});

const updateLeadSchema = z.object({
  fixedFields: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
    source: z.string().optional(),
    followUpDate: z.string().optional(),
    leadType: z.string().optional(),
    leadSource: z.string().optional(),
    referredBy: z.string().optional(),
    nextFollowUp: z.string().optional(),
    assignee: z.string().optional(),
  }).optional(),
  customFields: z.record(z.any()).optional(),
});

export const createLead = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    const { fixedFields, customFields } = leadSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    const lead = new Lead({
      tenantId,
      fixedFields: {
        ...fixedFields,
        followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : undefined,
        nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : undefined,
      },
      customFields: customFields || {},
    });

    await lead.save();

    logger.info(`Lead created: ${fixedFields.name} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: lead._id,
        tenantId: lead.tenantId,
        fixedFields: lead.fixedFields,
        customFields: lead.customFields,
        createdAt: lead.createdAt,
      },
      'Lead created successfully',
      201
    );
  } catch (error) {
    logger.error(`Create lead error: ${error}`);
    return errorResponse(res, error, 'Failed to create lead', 400);
  }
};

// export const getLeads = async (req: Request, res: Response) => {
//   try {
//     const tenantId = req.tenant?._id;
//     if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);
//     if (!req.user?.id) return errorResponse(res, null, 'User not authenticated', 401);

//     // const query: { tenantId: mongoose.Types.ObjectId; 'fixedFields.assignee'?: string } = { tenantId };
//     // const query: { tenantId: string | mongoose.Types.ObjectId; assignee?: string } = {
//     //   tenantId: tenantId,
//     // };

//     // if (req.user.role !== 'admin') {
//     //   query['fixedFields.assignee'] = req.user.id.toString(); // Filter by employee ID
//     // }

//     const query: {
//       tenantId: string | mongoose.Types.ObjectId;
//       'fixedFields.assignee'?: string;
//     } = { tenantId };

//     if (req.user.role !== 'admin') {
//       query['fixedFields.assignee'] = req.user.id.toString();
//     }


//     const leads = await Lead.find(query);
//     return successResponse(res, leads, 'Leads retrieved successfully', 200);
//   } catch (error) {
//     logger.error(`Get leads error: ${error}`);
//     return errorResponse(res, error, 'Failed to retrieve leads', 400);
//   }
// };


export const getLeads = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);

    // const query = { tenantId };

    const query: {
      tenantId: string | mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = { tenantId: tenantId.toString() };
    // if (req.user.role !== 'admin') {
    //   query['fixedFields.assignee'] = req.user.id.toString(); // Filter by employee ID
    // }

    if (req.user && req.user.role !== 'admin') {
      query['fixedFields.assignee'] = req.user.id.toString();
    }


    const leads = await Lead.find(query);
    return successResponse(res, leads, 'Leads retrieved successfully', 200);
  } catch (error) {
    logger.error(`Get leads error: ${error}`);
    return errorResponse(res, error, 'Failed to retrieve leads', 400);
  }
};


export const updateLead = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);
    if (!req.user?.id) return errorResponse(res, null, 'User not authenticated', 401);

    const leadId = req.params.id;
    if (!leadId) return errorResponse(res, null, 'Lead ID is required', 400);

    const { fixedFields, customFields } = updateLeadSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
    if (!isValid) {
      return errorResponse(res, null, `Custom field validation failed: ${errors.join('; ')}`, 400);
    }

    // const leadQuery: { _id: string; tenantId: mongoose.Types.ObjectId; 'fixedFields.assignee'?: string } = { _id: leadId, tenantId };
    const leadQuery: {
      _id: string;
      tenantId: mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = {
      _id: leadId,
      tenantId: new mongoose.Types.ObjectId(tenantId), // cast to ObjectId
    };
    if (req.user.role !== 'admin') {
      leadQuery['fixedFields.assignee'] = req.user.id.toString(); // Ensure employee can only update assigned leads
    }

    const lead = await Lead.findOne(leadQuery);
    if (!lead) return errorResponse(res, null, 'Lead not found or not assigned to you', 404);

    if (fixedFields) {
      Object.assign(lead.fixedFields, {
        ...fixedFields,
        followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : lead.fixedFields.followUpDate,
        nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : lead.fixedFields.nextFollowUp,
      });
    }

    if (customFields) {
      lead.customFields = { ...lead.customFields, ...customFields };
    }

    await lead.save();

    logger.info(`Lead updated: ${lead._id} for tenant ${tenantId}`);
    return successResponse(res, lead, 'Lead updated successfully', 200);
  } catch (error) {
    logger.error(`Update lead error: ${error}`);
    return errorResponse(res, error, 'Failed to update lead', 400);
  }
};

export const createQuotationFromLead = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) return errorResponse(res, null, 'Tenant not found', 401);
    if (!req.user?.id) return errorResponse(res, null, 'User not authenticated', 401);

    const leadId = req.params.id;
    // const leadQuery: { _id: string; tenantId: mongoose.Types.ObjectId; 'fixedFields.assignee'?: string } = { _id: leadId, tenantId };
    const leadQuery: {
      _id: string;
      tenantId: mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = {
      _id: leadId,
      tenantId: new mongoose.Types.ObjectId(tenantId), // cast to ObjectId
    };
    if (req.user.role !== 'admin') {
      leadQuery['fixedFields.assignee'] = req.user.id.toString(); // Ensure employee can only create quotation from assigned leads
    }

    const lead = await Lead.findOne(leadQuery);
    if (!lead) return errorResponse(res, null, 'Lead not found or not assigned to you', 404);

    if (lead.fixedFields.status !== 'qualified') {
      return errorResponse(res, null, 'Lead must be qualified to create quotation', 400);
    }

    // Create or find customer
    let customer = await Customer.findOne({ 'fixedFields.email': lead.fixedFields.email });
    if (!customer) {
      customer = new Customer({
        tenantId,
        fixedFields: {
          name: lead.fixedFields.name,
          email: lead.fixedFields.email,
          phone: lead.fixedFields.phone,
        },
      });
      await customer.save();
    }

    // Create quotation
    const quotationNumber = await getNextQuotationNumber(tenantId.toString());
    const quotation = new Quotation({
      tenantId,
      customerId: customer._id,
      leadId: lead._id,
      quotationNumber,
      items: [],
      totalAmount: 0,
      gstApplied: false,
      status: 'draft',
      category: '',
      assignee: lead.fixedFields.assignee || req.user.id.toString(), // Inherit from lead or set to current user
    });
    await quotation.save();

    logger.info(`Quotation created from lead: ${lead._id} for tenant ${tenantId} with assignee ${quotation.assignee}`);
    return successResponse(res, quotation, 'Quotation created from lead successfully', 201);
  } catch (error) {
    logger.error(`Create quotation from lead error: ${error}`);
    return errorResponse(res, error, 'Failed to create quotation from lead', 500);
  }
};