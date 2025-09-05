import { NextFunction, Request, Response } from "express";
import nodemailer from "nodemailer";

export async function sendPOReceivedEmail(email: string, quotationNumber: string) {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "PO Received",
    text: `We have received your PO for quotation ${quotationNumber}.`,
  });
}

export async function sendInvoiceEmail(req: Request, res: Response, next: NextFunction){
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: req.body.email,
    subject: "Invoice",
    text: `We have received your PO for quotation ${req.body.invoiceNumber}.\n You can view the invoice here ${req.body.invoicePdfUrl}`,
  })

  return res.status(200).json({"success": true, "message": "Invoice sent successfully"})
}
