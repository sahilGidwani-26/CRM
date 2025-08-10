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
import employeeRoutes from './routes/employee.route'
import jobRoutes from './routes/job.route'
import customFieldRoutes from './routes/customField.routes'
import { errorMiddleware } from './middleware/error.middleware';
import { setupCronJobs } from './utils/cron';

import dashboardRoutes from './routes/dashboard';


dotenv.config();

const app = express();


connectDB();


app.use(helmet());
app.use(cors());
app.use(express.json());


app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/sales-orders', salesOrderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/amcs', amcRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/superadmin', superadminRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/employee', employeeRoutes)
app.use('/api/jobs', jobRoutes);
app.use('/api/custom-fields', customFieldRoutes)
app.use('/api/dashboard', dashboardRoutes);


app.use(errorMiddleware);

app.get('/', (_: Request, res: Response) => {
  res.send('CRM Backend is Live 🚀');
});

setupCronJobs();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));