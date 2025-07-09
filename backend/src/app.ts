import express, { Express } from 'express';
import cors from 'cors';
import taskRoutes from './routes/taskRoutes';
import authRoutes from './routes/authRoutes';
import customerRoutes from './routes/customerRoutes';
import jobRoutes from './routes/jobRoutes';

import { PrismaClient } from '../generated/prisma'; // Adjust path based on structure
import { config } from 'dotenv';

config();

const app: Express = express();
app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();

async function checkDatabaseConnection() {
  try {
    await prisma.$connect();
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
}

const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key';

app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/jobs', jobRoutes);


checkDatabaseConnection()
  .then(() => {
    app.listen(3000, () => {
      console.log('Server running on port 3000');
    });
  })
  .catch((error) => {
    console.error('Failed to start server due to database error:', error);
    process.exit(1);
  });

export { app, prisma, SECRET_KEY };