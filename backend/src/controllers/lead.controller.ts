import { Request, Response } from 'express';
import z from 'zod';
import Lead from '../models/Lead.model';
import { Tenant } from '../models/Tenant.model';
import { logger } from '../utils/logger';
import { sendTestMail } from '../utils/sendmail';
import { RequestHandler } from 'express'

interface CustomRequest extends Request {
  tenant?: Tenant;
}

const leadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  status: z.enum(['new', 'contacted', 'qualified', 'lost']).optional(),
  source: z.string().optional(),
  followUpDate: z.string().optional(),
});

export const createLead: RequestHandler = async (req: CustomRequest, res: Response): Promise<void> => {
  try {
    const data = leadSchema.parse(req.body);
    logger.info('Lead validation passed, proceeding to save...');

    const lead = new Lead({
      ...data,
      tenantId: req.tenant?._id,
      followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
    });

    await lead.save();
    logger.info('Lead saved. Sending notification email...');

    await sendTestMail({
      to: process.env.EMAIL_USER || '',
      subject: `New Lead Created - ${data.name}`,
      text: `Dear Team,

A new lead has been created in the system.

Details:
- Name: ${data.name}
- Email: ${data.email || 'N/A'}
- Phone: ${data.phone || 'N/A'}
- Source: ${data.source || 'N/A'}
- Status: ${data.status || 'new'}
- Follow-Up Date: ${data.followUpDate || 'Not Scheduled'}

Regards,
InduxCRM Notification Service`,
    });

    logger.info(`Lead created: ${data.name} for tenant ${req.tenant?._id}`);
    res.status(201).json({ message: 'Lead created successfully', lead });

  } catch (error: any) {
    logger.error(`Create lead error: ${error.message}`);
    res.status(500).json({ message: 'Error creating lead', error: error.message });
  }
};

export const getLeads: RequestHandler = async (req: CustomRequest, res: Response): Promise<void> => {
  try {
    const leads = await Lead.find({ tenantId: req.tenant?._id });
    res.status(200).json({ message: 'Leads fetched successfully', leads });
  } catch (error: any) {
    logger.error(`Get leads error: ${error.message}`);
    res.status(500).json({ message: 'Error fetching leads', error: error.message });
  }
};