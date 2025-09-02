import { SMTPServer } from 'smtp-server';
import { simpleParser } from 'mailparser';
import Tenant from './models/Tenant.model';
import Lead from './models/Lead.model';
import JobsModel from './models/Jobs.model';
import { logger } from './utils/logger';

const smtpServer = new SMTPServer({
  authOptional: true, // Allow unauthenticated emails for simplicity
  onData(stream, session, callback) {
    stream.pipe(process.stdout); // For debugging
    stream.on('end', () => {
      callback();
    });

    // Parse the email
    simpleParser(stream, async (err:any, parsed:any) => {
      if (err) {
        logger.error(`Email parsing error: ${err}`);
        return;
      }

      const toEmail = session.envelope.rcptTo[0].address.toLowerCase();
      const fromEmail = session.envelope.mailFrom ? session.envelope.mailFrom.address : '';
      const subject = parsed.subject || 'No Subject';
      const body = parsed.text || '';
      
      try {
        // Find tenant by email address
        const tenant = await Tenant.findOne({
          $or: [{ leadEmail: toEmail }, { supportEmail: toEmail }],
        });

        if (!tenant) {
          logger.error(`No tenant found for email: ${toEmail}`);
          return;
        }

        if (toEmail === tenant.leadEmail) {
          // Create a lead
          const lead = new Lead({
            tenantId: tenant._id,
            fixedFields: {
              name: fromEmail.split('@')[0] || 'Unknown', // Use email prefix as name
              email: fromEmail,
              status: 'new',
              source: 'email',
              followUpDate: new Date(),
            },
            customFields: {
              emailSubject: subject,
              emailBody: body,
            },
          });
          await lead.save();
          logger.info(`Lead created from email to ${toEmail}: ${lead._id}`);
        } else if (toEmail === tenant.supportEmail) {
          // Create a job
          const job = new JobsModel({
            tenantId: tenant._id,
            fixedFields: {
              customer: null, // Customer will be null initially
              source: 'email',
              serviceType: 'On Site',
              jobType: 'Warranty',
              assignee: null, // Assignee will be set manually
              status: 'open',
              title: subject,
              description: body,
              priority: 'medium',
            },
            customFields: {
              emailFrom: fromEmail,
            },
          });
          await job.save();
          logger.info(`Job created from email to ${toEmail}: ${job._id}`);
        }
      } catch (error) {
        logger.error(`Error processing email to ${toEmail}: ${error}`);
      }
    });
  },
});

// const SMTP_PORT = process.env.SMTP_PORT;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '2525', 10);

smtpServer.listen(SMTP_PORT, () => {
  logger.info(`SMTP server running on port ${SMTP_PORT}`);
});