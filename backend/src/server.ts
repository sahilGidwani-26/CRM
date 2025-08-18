// // import express from 'express';
// // import { Request, Response } from 'express-serve-static-core';
// // import cors from 'cors';
// // import helmet from 'helmet';
// // import dotenv from 'dotenv';
// // import { connectDB } from './config/db';
// // import authRoutes from './routes/auth.route';
// // import tenantRoutes from './routes/tenant.route';
// // import customerRoutes from './routes/customer.route';
// // import leadRoutes from './routes/lead.route';
// // import quotationRoutes from './routes/quotation.route';
// // import salesOrderRoutes from './routes/salesOrder.route';
// // import inventoryRoutes from './routes/inventory.route';
// // import amcRoutes from './routes/amc.route';
// // import taskRoutes from './routes/task.route';
// // import superadminRoutes from './routes/superadmin.route';
// // import expensesRoutes from './routes/expenses.routes';
// // import employeeRoutes from './routes/employee.route'
// // import jobRoutes from './routes/job.route'
// // import customFieldRoutes from './routes/customField.routes'
// // import { errorMiddleware } from './middleware/error.middleware';
// // import { setupCronJobs } from './utils/cron';
// // import fs from 'fs';
// // import dashboardRoutes from './routes/dashboard';
// // import path from 'path';


// // dotenv.config();

// // const app = express();


// // connectDB();


// // app.use(helmet());
// // app.use(cors());
// // app.use(express.json());


// // app.use('/api/auth', authRoutes);
// // app.use('/api/tenants', tenantRoutes);
// // app.use('/api/customers', customerRoutes);
// // app.use('/api/leads', leadRoutes);
// // app.use('/api/quotations', quotationRoutes);
// // app.use('/api/sales-orders', salesOrderRoutes);
// // app.use('/api/inventory', inventoryRoutes);
// // app.use('/api/amcs', amcRoutes);
// // app.use('/api/tasks', taskRoutes);
// // app.use('/api/superadmin', superadminRoutes);
// // app.use('/api/expenses', expensesRoutes);
// // app.use('/api/employee', employeeRoutes)
// // app.use('/api/jobs', jobRoutes);
// // app.use('/api/custom-fields', customFieldRoutes)
// // app.use('/api/dashboard', dashboardRoutes);
// // app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// // app.get('/debug/uploads', (req, res) => {
// //   const dirPath = path.join(__dirname, 'Uploads/Quotations/687e22457d7e94b99a86c566');
// //   fs.readdir(dirPath, (err, files) => {
// //     if (err) {
// //       return res.status(500).json({ error: 'Failed to read directory', details: err.message });
// //     }
// //     res.json({ files });
// //   });
// // });

// // app.use(errorMiddleware);

// // app.get('/', (_: Request, res: Response) => {
// //   res.send('CRM Backend is Live 🚀');
// // });

// // setupCronJobs();

// // const PORT = process.env.PORT || 5000;
// // app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// import express from 'express';
// import { Request, Response } from 'express-serve-static-core';
// import cors from 'cors';
// import helmet from 'helmet';
// import dotenv from 'dotenv';
// import { connectDB } from './config/db';
// import authRoutes from './routes/auth.route';
// import tenantRoutes from './routes/tenant.route';
// import customerRoutes from './routes/customer.route';
// import leadRoutes from './routes/lead.route';
// import quotationRoutes from './routes/quotation.route';
// import salesOrderRoutes from './routes/salesOrder.route';
// import inventoryRoutes from './routes/inventory.route';
// import amcRoutes from './routes/amc.route';
// import taskRoutes from './routes/task.route';
// import superadminRoutes from './routes/superadmin.route';
// import expensesRoutes from './routes/expenses.routes';
// import employeeRoutes from './routes/employee.route';
// import jobRoutes from './routes/job.route';
// import customFieldRoutes from './routes/customField.routes';
// import { errorMiddleware } from './middleware/error.middleware';
// import { setupCronJobs } from './utils/cron';
// import fs from 'fs';
// import dashboardRoutes from './routes/dashboard';
// import path from 'path';

// dotenv.config();

// const app = express();

// connectDB();

// app.use(helmet());
// app.use(cors());
// app.use(express.json());


// const uploadsPath = '/media/hdd/thepro/induxCRM/backend/uploads';
// console.log(`Serving static files from: ${uploadsPath}`);
// if (!fs.existsSync(uploadsPath)) {
//   console.error(`Uploads directory does not exist: ${uploadsPath}`);
//   fs.mkdirSync(uploadsPath, { recursive: true });
//   console.log(`Created uploads directory: ${uploadsPath}`);
// }
// app.use('/uploads', express.static(uploadsPath));

// // Debug route
// app.get('/debug/uploads', (req: Request, res: Response) => {
//   const dirPath = path.join(uploadsPath, 'Quotations/687e22457d7e94b99a86c566');
//   console.log(`Debugging directory: ${dirPath}`);
//   fs.readdir(dirPath, (err, files) => {
//     if (err) {
//       console.error(`Debug uploads error: ${err.message}`);
//       return res.status(500).json({ error: 'Failed to read directory', details: err.message });
//     }
//     res.json({ files });
//   });
// });


// app.use('/api/auth', authRoutes);
// app.use('/api/tenants', tenantRoutes);
// app.use('/api/customers', customerRoutes);
// app.use('/api/leads', leadRoutes);
// app.use('/api/quotations', quotationRoutes);
// app.use('/api/sales-orders', salesOrderRoutes);
// app.use('/api/inventory', inventoryRoutes);
// app.use('/api/amcs', amcRoutes);
// app.use('/api/tasks', taskRoutes);
// app.use('/api/superadmin', superadminRoutes);
// app.use('/api/expenses', expensesRoutes);
// app.use('/api/employee', employeeRoutes);
// app.use('/api/jobs', jobRoutes);
// app.use('/api/custom-fields', customFieldRoutes);
// app.use('/api/dashboard', dashboardRoutes);

// app.use(errorMiddleware);

// app.get('/', (_: Request, res: Response) => {
//   res.send('CRM Backend is Live 🚀');
// });

// setupCronJobs();

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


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
import { errorMiddleware } from './middleware/error.middleware';
import { setupCronJobs } from './utils/cron';
import fs from 'fs';
import dashboardRoutes from './routes/dashboard';
import path from 'path';

dotenv.config();

const app = express();

connectDB();

// Configure Helmet with custom CSP
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-eval'"],
        imgSrc: ["'self'", 'data:'],
        frameAncestors: ["'self'", 'http://localhost:5173'], // Allow frontend origin
      },
    },
  })
);

app.use(cors());
app.use(express.json());

const uploadsPath = '/media/hdd/thepro/induxCRM/backend/uploads';
console.log(`Serving static files from: ${uploadsPath}`);
if (!fs.existsSync(uploadsPath)) {
  console.error(`Uploads directory does not exist: ${uploadsPath}`);
  fs.mkdirSync(uploadsPath, { recursive: true });
  console.log(`Created uploads directory: ${uploadsPath}`);
}
app.use('/uploads', express.static(uploadsPath));

// Debug route to list files
app.get('/debug/uploads', (req: Request, res: Response) => {
  const dirPath = path.join(uploadsPath, 'Quotations/687e22457d7e94b99a86c566');
  console.log(`Debugging directory: ${dirPath}`);
  fs.readdir(dirPath, (err, files) => {
    if (err) {
      console.error(`Debug uploads error: ${err.message}`);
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
app.use('/api/superadmin', superadminRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/custom-fields', customFieldRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(errorMiddleware);

app.get('/', (_: Request, res: Response) => {
  res.send('CRM Backend is Live 🚀');
});

setupCronJobs();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));