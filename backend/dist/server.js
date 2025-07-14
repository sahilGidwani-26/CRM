"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
const auth_route_1 = __importDefault(require("./routes/auth.route"));
const tenant_route_1 = __importDefault(require("./routes/tenant.route"));
const customer_route_1 = __importDefault(require("./routes/customer.route"));
const lead_route_1 = __importDefault(require("./routes/lead.route"));
const quotation_route_1 = __importDefault(require("./routes/quotation.route"));
const salesOrder_route_1 = __importDefault(require("./routes/salesOrder.route"));
const inventory_route_1 = __importDefault(require("./routes/inventory.route"));
const amc_route_1 = __importDefault(require("./routes/amc.route"));
const task_route_1 = __importDefault(require("./routes/task.route"));
const superadmin_route_1 = __importDefault(require("./routes/superadmin.route"));
const error_middleware_1 = require("./middleware/error.middleware");
const cron_1 = require("./utils/cron");
// Load environment variables
dotenv_1.default.config();
// Initialize Express
const app = (0, express_1.default)();
// Connect to MongoDB
(0, db_1.connectDB)();
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_route_1.default);
app.use('/api/tenants', tenant_route_1.default);
app.use('/api/customers', customer_route_1.default);
app.use('/api/leads', lead_route_1.default);
app.use('/api/quotations', quotation_route_1.default);
app.use('/api/sales-orders', salesOrder_route_1.default);
app.use('/api/inventory', inventory_route_1.default);
app.use('/api/amcs', amc_route_1.default);
app.use('/api/tasks', task_route_1.default);
app.use('/api/superadmin', superadmin_route_1.default);
// Error Middleware
app.use(error_middleware_1.errorMiddleware);
// Root Route
app.get('/', (_, res) => {
    res.send('CRM Backend is Live 🚀');
});
// Setup Cron Jobs
(0, cron_1.setupCronJobs)();
// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
