"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SECRET_KEY = exports.pool = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const customerRoutes_1 = __importDefault(require("./routes/customerRoutes"));
const taskRoutes_1 = __importDefault(require("./routes/taskRoutes"));
const pg_1 = require("pg");
const app = (0, express_1.default)();
exports.app = app;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const pool = new pg_1.Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'crm_db',
    password: 'Laxman@136',
    port: 5432,
});
exports.pool = pool;
const SECRET_KEY = 'your-secret-key';
exports.SECRET_KEY = SECRET_KEY;
app.use('/api/customers', customerRoutes_1.default);
app.use('/api/tasks', taskRoutes_1.default);
