import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';
import dotenv from "dotenv"
dotenv.config()
console.log("process.env.EMAIL_USER,", process.env.EMAIL_USER);

export const sendEmail = async (to: string, subject: string, text: string) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });
    logger.info(`Email sent to ${to}`);
  } catch (error) {
    logger.error(`Email send error: ${error}`);
    throw new Error('Failed to send email');
  }
};