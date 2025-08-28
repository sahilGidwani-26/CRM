import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import Lead from '../models/Lead.model';
import Customer from '../models/Customer.model';
import Quotation from '../models/Quotation.model';
import { logger } from '../utils/logger';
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

export const createLead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const { fixedFields, customFields } = leadSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    const lead = new Lead({
      tenantId,
      fixedFields: {
        ...fixedFields,
        followUpDate: fixedFields.followUpDate ? new Date(fixedFields.followUpDate) : undefined,
        nextFollowUp: fixedFields.nextFollowUp ? new Date(fixedFields.nextFollowUp) : undefined,
      },
      customFields,
    });

    await lead.save();

    logger.info(`Lead created: ${fixedFields.name} for tenant ${tenantId}`);
    res.status(201).json({ message: 'Lead created successfully', lead });
  } catch (error) {
    logger.error(`Create lead error: ${error}`);
    next(error);
  }
};

export const getLeads = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const leads = await Lead.find(query);

    res.json({ message: 'Leads retrieved successfully', leads });
  } catch (error) {
    logger.error(`Get leads error: ${error}`);
    next(error);
  }
};

export const updateLead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const leadId = req.params.id;
    if (!leadId) {
      res.status(400).json({ message: 'Lead ID is required' });
      return;
    }

    const { fixedFields, customFields } = updateLeadSchema.parse(req.body);

    // Validate custom fields
    const { isValid, errors } = await validateCustomFields(tenantId.toString(), 'leads', customFields);
    if (!isValid) {
      res.status(400).json({ message: `Custom field validation failed: ${errors.join('; ')}` });
      return;
    }

    const leadQuery: {
      _id: string;
      tenantId: mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = {
      _id: leadId,
      tenantId: new mongoose.Types.ObjectId(tenantId),
    };
    if (req.user?.role !== 'admin') {
      leadQuery['fixedFields.assignee'] = req.user!.id.toString();
    }

    const lead = await Lead.findOne(leadQuery);
    if (!lead) {
      res.status(404).json({ message: 'Lead not found or not assigned to you' });
      return;
    }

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
    res.json({ message: 'Lead updated successfully', lead });
  } catch (error) {
    logger.error(`Update lead error: ${error}`);
    next(error);
  }
};

export const createQuotationFromLead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const leadId = req.params.id;
    const leadQuery: {
      _id: string;
      tenantId: mongoose.Types.ObjectId;
      'fixedFields.assignee'?: string;
    } = {
      _id: leadId,
      tenantId: new mongoose.Types.ObjectId(tenantId),
    };
    if (req.user?.role !== 'admin') {
      leadQuery['fixedFields.assignee'] = req.user!.id.toString();
    }

    const lead = await Lead.findOne(leadQuery);
    if (!lead) {
      res.status(404).json({ message: 'Lead not found or not assigned to you' });
      return;
    }

    if (lead.fixedFields.status !== 'qualified') {
      res.status(400).json({ message: 'Lead must be qualified to create quotation' });
      return;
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
      assignee: lead.fixedFields.assignee || req.user!.id.toString(),
    });
    await quotation.save();

    logger.info(`Quotation created from lead: ${lead._id} for tenant ${tenantId} with assignee ${quotation.assignee}`);
    res.status(201).json({ message: 'Quotation created successfully', quotation });
  } catch (error) {
    logger.error(`Create quotation from lead error: ${error}`);
    next(error);
  }
};