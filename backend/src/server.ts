import express from 'express';
import { Request, Response } from 'express-serve-static-core';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import authRoutes from './routes/auth.route';
import tenantRoutes from './routes/tenant.route';
import customerRoutes from './routes/customer.route';
import leadRoutes from './routes/lead.route';
import quotationRoutes from './routes/quotation.route';
import salesOrderRoutes from './routes/salesOrder.route';
import inventoryRoutes from './routes/inventory.route';
import amcRoutes from './routes/amc.route';
import taskRoutes from './routes/task.route';
import superadminRoutes from './routes/superadmin.route';
import expensesRoutes from './routes/expenses.routes';
import employeeRoutes from './routes/employee.route';
import jobRoutes from './routes/job.route';
import customFieldRoutes from './routes/customField.routes';
import dashboardRoutes from './routes/dashboard';
import userRoutes from './routes/user.route'
import invoiceRoutes from './routes/invoice.route';
import { errorMiddleware } from './middleware/error.middleware';
import { setupCronJobs } from './utils/cron';
import fs from 'fs';
import path from 'path';
import './smtpServer';
import "./utils/emailListener";
import { sendInvoiceEmail, sendPOReceivedEmail } from './utils/mailSender';

// dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });


const app = express();

connectDB();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-eval'"],
        imgSrc: ["'self'", 'data:', 'http://localhost:5000'],
        frameAncestors: ["'self'", 'http://localhost:5173'],
      },
    },
  })
);

app.use(cors());
app.use(express.json());
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// const uploadsPath = '/media/hdd/thepro/induxCRM/backend/uploads';
const uploadsPath = path.resolve(__dirname, '../uploads'); // points to backend/uploads

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

app.get('/debug/uploads', (req: Request, res: Response) => {
  const dirPath = path.join(uploadsPath, 'Quotations', req.query.tenantId as string || 'default');
  fs.readdir(dirPath, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read directory', details: err.message });
    }
    res.json({ files });
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/sales-orders', salesOrderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/amcs', amcRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);
app.use('/api/superadmin', superadminRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/custom-fields', customFieldRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/invoices', invoiceRoutes);

app.use(errorMiddleware);

app.get('/', (_: Request, res: Response) => {
  res.send('CRM Backend is Live');
});

app.post("/send-po-email", async (req, res) => {
  const { email, quotationNumber } = req.body;
  await sendPOReceivedEmail(email, quotationNumber);
  res.json({ success: true });
});

setupCronJobs();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));