// import { Router } from 'express';
// import { createQuotation, getQuotationById, getQuotations, updateQuotation, updateQuotationStatus } from '../controllers/quotation.controller';
// import { authMiddleware } from '../middleware/auth.middleware';
// import { tenantMiddleware } from '../middleware/tenant.middleware';
// import { roleMiddleware } from '../middleware/role.middleware';

// const router = Router();

// router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createQuotation);
// router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotations);
// router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateQuotation);
// router.get('/:id', getQuotationById); // Public access for client
// router.put('/:id/status', updateQuotationStatus); // Public for client accept/reject

// export default router;


import { Router } from 'express';
import { createQuotation, getQuotationById, getQuotations, publicUpdateQuotationStatus, updateQuotation, sendQuotation, generatePdf } from '../controllers/quotation.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createQuotation);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotations);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateQuotation);
router.put('/:id/status', publicUpdateQuotationStatus);
router.get('/:id', getQuotationById);
router.post('/:id/send', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), sendQuotation); // Add send route
router.post('/:id/generate-pdf', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), generatePdf); // Add generate PDF route

export default router;