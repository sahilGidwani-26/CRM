// import Handlebars from 'handlebars';
// import puppeteer from 'puppeteer';
// import fs from 'fs';
// import path from 'path';
// import AWS from 'aws-sdk';
// import Quotation from '../models/Quotation.model';

// const s3 = new AWS.S3();

// // export async function generateQuotationPDF(quotation: any, tenant: any): Promise<Buffer> {
// //   // Ensure quotation is populated
// //   const populatedQuotation = await Quotation.findById(quotation._id)
// //     .populate('customerId')
// //     .populate('items.inventoryId')
// //     .lean(); // Convert to plain JS object for Handlebars
// //   if (!populatedQuotation) {
// //     throw new Error('Quotation not found for PDF generation');
// //   }

// //   const templatePath = path.join(__dirname, '../../templates/quotation.hbs');
// //   const source = fs.readFileSync(templatePath, 'utf8');
// //   const template = Handlebars.compile(source);
// //   const html = template({ quotation: populatedQuotation, tenant, generatedAt: new Date().toLocaleString() });

// //   const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
// //   const page = await browser.newPage();
// //   await page.setContent(html, { waitUntil: 'networkidle0' });
// //   const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
// //   await browser.close();

// //   // Convert Uint8Array to Buffer
// //   return Buffer.from(pdfBuffer);
// // }


// export async function generateQuotationPDF(quotation: any, tenant: any): Promise<Buffer> {
//   const populatedQuotation = await Quotation.findById(quotation._id)
//     .populate('customerId')
//     .populate('items.inventoryId')
//     .lean();
//   if (!populatedQuotation) {
//     throw new Error('Quotation not found for PDF generation');
//   }

//   const templatePath = path.join(__dirname, '../../templates/quotation.hbs');
//   const source = fs.readFileSync(templatePath, 'utf8');
//   const template = Handlebars.compile(source);
//   const html = template({ quotation: populatedQuotation, tenant, generatedAt: new Date().toLocaleString() });

//   const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'], headless: true });  // Add headless: true for stability
//   const page = await browser.newPage();
//   await page.setContent(html, { waitUntil: 'networkidle0' });
//   const pdf = await page.pdf({ format: 'A4', printBackground: true });
//   await browser.close();

//   return Buffer.from(pdf);  // Explicit conversion from Uint8Array to Buffer
// }

// export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
//   // Local storage (for dev)
//   const localPath = path.join(__dirname, '../../public/quotations', `${quotationNumber}.pdf`);
//   fs.mkdirSync(path.dirname(localPath), { recursive: true });
//   fs.writeFileSync(localPath, pdfBuffer);
//   return `/quotations/${quotationNumber}.pdf`;

//   // S3 storage (uncomment for prod)
//   // const key = `quotations/${tenantId}/${quotationNumber}.pdf`;
//   // await s3.putObject({
//   //   Bucket: process.env.S3_BUCKET!,
//   //   Key: key,
//   //   Body: pdfBuffer,
//   //   ContentType: 'application/pdf',
//   //   ACL: 'private',
//   // }).promise();
//   // return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
// }


// import puppeteer from 'puppeteer';
// import Handlebars from 'handlebars';
// import path from 'path';
// import fs from 'fs';
// import Quotation from '../models/Quotation.model';
// import { logger } from './logger';

// export async function generateQuotationPDF(quotation: any, tenant: any): Promise<Buffer> {
//   try {
//     const populatedQuotation = await Quotation.findById(quotation._id)
//       .populate('customerId')
//       .populate('items.inventoryId')
//       .lean();
//     if (!populatedQuotation) {
//       throw new Error('Quotation not found for PDF generation');
//     }

//     const templatePath = path.join(__dirname, '../../templates/quotation.hbs');
//     if (!fs.existsSync(templatePath)) {
//       throw new Error(`Template not found at ${templatePath}`);
//     }

//     const source = fs.readFileSync(templatePath, 'utf8');
//     const template = Handlebars.compile(source);
//     const html = template({
//       quotation: populatedQuotation,
//       tenant,
//       generatedAt: new Date().toLocaleString(),
//     });

//     const browser = await puppeteer.launch({
//       args: ['--no-sandbox', '--disable-setuid-sandbox'],
//       headless: true,
//     });
//     const page = await browser.newPage();
//     await page.setContent(html, { waitUntil: 'networkidle0' });
//     const pdf = await page.pdf({ format: 'A4', printBackground: true });
//     await browser.close();

//     return Buffer.from(pdf);
//   } catch (error) {
//     logger.error(`PDF generation error: ${error}`);
//     throw error;
//   }
// }

// // export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
// //   // Implement your storage logic (e.g., S3, local filesystem)
// //   // For example, save to local filesystem
// //   const pdfPath = path.join(__dirname, `../../uploads/Quotations/${tenantId}/${quotationNumber}.pdf`);
// //   fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
// //   fs.writeFileSync(pdfPath, pdfBuffer);
// //   return pdfPath; // Adjust based on your storage (e.g., return S3 URL)
// // }

// // export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
// //   const pdfPath = path.join(__dirname, `../../Uploads/Quotations/${tenantId}/${quotationNumber}.pdf`);
// //   fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
// //   fs.writeFileSync(pdfPath, pdfBuffer);
// //   // Return absolute URL
// //   return `http://localhost:5000/uploads/Quotations/${tenantId}/${quotationNumber}.pdf`;
// // }

// export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
//   const pdfDir = path.join('/media/hdd/thepro/induxCRM/backend/uploads/Quotations', tenantId);
//   const pdfPath = path.join(pdfDir, `${quotationNumber}.pdf`);

//   try {
//     fs.mkdirSync(pdfDir, { recursive: true });
//     console.log(`Creating directory: ${pdfDir}`);

//     fs.writeFileSync(pdfPath, pdfBuffer);
//     console.log(`PDF written to: ${pdfPath}`);

//     if (!fs.existsSync(pdfPath)) {
//       throw new Error(`Failed to verify PDF at: ${pdfPath}`);
//     }

//     const pdfUrl = `http://localhost:5000/uploads/Quotations/${tenantId}/${quotationNumber}.pdf`;
//     console.log(`Generated PDF URL: ${pdfUrl}`);
//     return pdfUrl;
//   } catch (error) {
//     console.error(`Store PDF error: ${error}`);
//     throw error;
//   }
// }


import puppeteer from 'puppeteer';
import Handlebars from 'handlebars';
import path from 'path';
import fs from 'fs';
import Quotation from '../models/Quotation.model';
import { logger } from './logger';

// Define the type for the Handlebars context
interface HandlebarsContext {
  quotation: any; // Replace with Quotation type if defined
  tenant: any; // Replace with Tenant type if defined
  generatedAt: string;
}

export async function generateQuotationPDF(quotation: any, tenant: any): Promise<Buffer> {
  try {
    const populatedQuotation = await Quotation.findById(quotation._id)
      .populate('customerId')
      .populate('items.inventoryId')
      .lean();
    if (!populatedQuotation) {
      throw new Error('Quotation not found for PDF generation');
    }

    const templatePath = path.join(__dirname, '../../templates/quotation.hbs');
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found at ${templatePath}`);
    }

    const source = fs.readFileSync(templatePath, 'utf8');
    Handlebars.registerHelper('ifDefined', function (this: HandlebarsContext, value: any, options: Handlebars.HelperOptions) {
      return value != null ? options.fn(this) : options.inverse(this);
    });
    const template = Handlebars.compile(source, { strict: false });
    const html = template({
      quotation: populatedQuotation,
      tenant: {
        ...tenant.toObject(),
        logoUrl: tenant.fixedFields?.logoUrl || '',
      },
      generatedAt: new Date().toLocaleString(),
    });

    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      headless: true,
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();

    return Buffer.from(pdf);
  } catch (error) {
    logger.error(`PDF generation error: ${error}`);
    throw error;
  }
}

export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
  const pdfDir = path.join('/media/hdd/thepro/induxCRM/backend/uploads/Quotations', tenantId);
  const pdfPath = path.join(pdfDir, `${quotationNumber}.pdf`);

  try {
    fs.mkdirSync(pdfDir, { recursive: true });
    console.log(`Creating directory: ${pdfDir}`);

    fs.writeFileSync(pdfPath, pdfBuffer);
    console.log(`PDF written to: ${pdfPath}`);

    if (!fs.existsSync(pdfPath)) {
      throw new Error(`Failed to verify PDF at: ${pdfPath}`);
    }

    const pdfUrl = `http://localhost:5000/uploads/Quotations/${tenantId}/${quotationNumber}.pdf`;
    console.log(`Generated PDF URL: ${pdfUrl}`);
    return pdfUrl;
  } catch (error) {
    console.error(`Store PDF error: ${error}`);
    throw error;
  }
}