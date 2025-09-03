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
