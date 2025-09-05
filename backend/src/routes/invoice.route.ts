import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';
import { createInvoice, getInvoiceById, getInvoices } from 'src/controllers/invoice.controller';
import { sendInvoiceEmail } from 'src/utils/mailSender';

const router = Router();

router.post('/send-invoice', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createInvoice);
router.get('/get-invoices', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getInvoices);
router.get('/get-invoices/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getInvoiceById);
router.post('/send-invoice-email', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), sendInvoiceEmail);

export default router;