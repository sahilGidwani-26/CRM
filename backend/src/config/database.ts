import { PrismaClient } from '@prisma/client';
require('dotenv').config();
const { Pool } = require('pg');

const prisma = new PrismaClient();
export default prisma;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
