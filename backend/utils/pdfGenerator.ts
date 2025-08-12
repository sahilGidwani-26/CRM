import Handlebars from 'handlebars';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import AWS from 'aws-sdk';

const s3 = new AWS.S3();  // For S3 storage (comment out for local)

export async function generateQuotationPDF(quotation: any, tenant: any): Promise<Buffer> {
  const templatePath = path.join(__dirname, '../../templates/quotation.hbs');
  const source = fs.readFileSync(templatePath, 'utf8');
  const template = Handlebars.compile(source);
  const html = template({ quotation, tenant, generatedAt: new Date().toLocaleString() });

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
  await browser.close();

  return pdfBuffer;
}

export async function storePDF(pdfBuffer: Buffer, quotationNumber: string, tenantId: string): Promise<string> {
  // Local storage (for dev)
  const localPath = path.join(__dirname, '../../public/quotations', `${quotationNumber}.pdf`);
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, pdfBuffer);
  return `/quotations/${quotationNumber}.pdf`;  // Relative URL

  // S3 storage (uncomment for prod)
  // const key = `quotations/${tenantId}/${quotationNumber}.pdf`;
  // await s3.putObject({
  //   Bucket: process.env.S3_BUCKET!,
  //   Key: key,
  //   Body: pdfBuffer,
  //   ContentType: 'application/pdf',
  //   ACL: 'private',
  // }).promise();
  // return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}