import cron from 'node-cron';
import Lead from '../models/Lead.model';
import AMC from '../models/AMC.model';
import { sendEmail } from '../services/email.service';
import { logger } from './logger';

export const setupCronJobs = () => {
  cron.schedule('0 9 * * *', async () => {
    try {
      const today = new Date();
      const leads = await Lead.find({
        followUpDate: { $lte: today },
        status: { $in: ['new', 'contacted'] },
      });
      for (const lead of leads) {
        await sendEmail(
          'user@example.com', 
          `Follow-up Reminder: ${lead.get("name")}`,
          `Follow up with lead ${lead.get("name")} today.`,
        );
        logger.info(`Sent follow-up reminder for lead ${lead._id}`);
      }
    } catch (error) {
      logger.error(`Lead cron job error: ${error}`);
    }
  });

  // AMC expiry reminders (every day at 10 AM)
  cron.schedule('0 10 * * *', async () => {
    try {
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      const amcs = await AMC.find({
        endDate: { $lte: thirtyDaysFromNow },
        status: 'active',
      });
      for (const amc of amcs) {
        await sendEmail(
          'user@example.com', // Replace with actual user email
          `AMC Expiry Reminder: ${amc.contractNumber}`,
          `AMC ${amc.contractNumber} is expiring on ${amc.endDate.toISOString().split('T')[0]}.`,
        );
        logger.info(`Sent expiry reminder for AMC ${amc._id}`);
      }
    } catch (error) {
      logger.error(`AMC cron job error: ${error}`);
    }
  });
};