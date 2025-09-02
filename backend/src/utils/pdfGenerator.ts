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
  console.log("Generate PDF Function Called");
  try {
    const populatedQuotation = await Quotation.findById(quotation._id)
      .populate('customerId')
      .populate('items.inventoryId')
      .lean();

    if (!populatedQuotation) {
      throw new Error('Quotation not found for PDF generation');
    }
    console.log("✅ Quotation populated:", populatedQuotation._id);

    const templatePath = path.join(__dirname, '../../templates/quotation.hbs');
    console.log("🔍 Looking for template at:", templatePath);
    console.log("📂 Template exists:", fs.existsSync(templatePath));

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found at ${templatePath}`);
    }

    const source = fs.readFileSync(templatePath, 'utf8');
    console.log("✅ Template loaded (length):", source.length);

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
    console.log("✅ Generated HTML (preview):", html.substring(0, 300));

    console.log("🚀 Launching Puppeteer...");
    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      headless: true,
    });
    console.log("✅ Puppeteer launched");

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    console.log("✅ HTML set in Puppeteer");

    const pdf = await page.pdf({ format: 'A4', printBackground: true });
    console.log("✅ PDF generated (bytes):", pdf.length);

    await browser.close();
    console.log("✅ Puppeteer closed");

    return Buffer.from(pdf);
  } catch (error) {
    console.error("❌ PDF generation error:", error);
    throw error;
  }
}

// export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
//   const pdfDir = path.join(__dirname, "../uploads/Quotations", tenantId);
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

export async function storePDF(
  pdfBuffer: Buffer,
  quotationNumber: string,
  tenantId: string
): Promise<string> {
  // ✅ Save inside project uploads folder
  const pdfDir = path.join(__dirname, "../uploads/Quotations", tenantId);
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
    console.log(`Created directory: ${pdfDir}`);
  }

  // ✅ Unique filename
  const fileName = `${quotationNumber}-${Date.now()}.pdf`;
  const pdfPath = path.join(pdfDir, fileName);

  // ✅ Write file
  fs.writeFileSync(pdfPath, pdfBuffer);
  console.log(`PDF written to: ${pdfPath}`);

  // ✅ Return accessible URL
  const pdfUrl = `${process.env.BASE_URL}/uploads/Quotations/${tenantId}/${fileName}`;
  console.log(`Generated PDF URL: ${pdfUrl}`);

  return pdfUrl;
}