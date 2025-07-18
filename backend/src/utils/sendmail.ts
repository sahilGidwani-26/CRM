// src/utils/sendmail.ts
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

type MailOptions = {
  to: string;
  subject: string;
  text: string;
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER as string,
    pass: process.env.EMAIL_PASS as string,
  },
});

export const sendTestMail = async ({ to, subject, text }: MailOptions): Promise<void> => {
  try {
    console.log(`Traynig to send email to: `,to);
    
    const info = await transporter.sendMail({
      from:` InduxCRM <${process.env.EMAIL_USER}>`, 
      to,
      subject,
      text,
    });

    console.log('✅ Email sent:', info.response);
  } catch (err) {
    if (err instanceof Error) {
      console.error(' Error sending email:', err.message);
    } else {
      console.error(' Unknown error:', err);
    }
  }
};