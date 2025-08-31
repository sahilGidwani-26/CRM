// import { Router } from 'express';
// import { createQuotation, getQuotationById, getQuotations, publicUpdateQuotationStatus, updateQuotation, sendQuotation, generatePdf } from '../controllers/quotation.controller';
// import { authMiddleware } from '../middleware/auth.middleware';
// import { tenantMiddleware } from '../middleware/tenant.middleware';
// import { roleMiddleware } from '../middleware/role.middleware';

// const router = Router();

// router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createQuotation);
// router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotations);
// router.get('/:id', getQuotationById);
// router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateQuotation);
// router.put('/:id/status', publicUpdateQuotationStatus);
// router.post('/:id/send', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), sendQuotation);
// router.post('/:id/generate-pdf', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), generatePdf);

// export default router;

import { Router } from 'express';
import { createQuotation, getQuotationById, getQuotations, publicUpdateQuotationStatus, updateQuotation, sendQuotation, generatePdf, getQuotationByNumber } from '../controllers/quotation.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createQuotation);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotations);
router.get('/number/:quotationNumber', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotationByNumber);
router.get('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), getQuotationById); 
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateQuotation);
router.put('/:id/status', publicUpdateQuotationStatus);
router.post('/:id/send', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), sendQuotation);
router.post('/:id/generate-pdf', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), generatePdf);

export default router;