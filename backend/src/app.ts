import express, { Express } from 'express';
import cors from 'cors';
import customerRoutes from './routes/customerRoutes';
import taskRoutes from './routes/taskRoutes';
import { Pool } from 'pg';

const app: Express = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'crm_db',
  password: 'Laxman@136',
  port: 5432,
});

const SECRET_KEY = 'your-secret-key';
app.use('/api/customers', customerRoutes);
app.use('/api/tasks', taskRoutes);

export { app, pool, SECRET_KEY };