"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
require('dotenv').config();
const { Pool } = require('pg');
const prisma = new client_1.PrismaClient();
exports.default = prisma;
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});
module.exports = pool;
