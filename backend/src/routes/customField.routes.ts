import express from 'express';
import { getFieldsForModule, createCustomField, getCustomFields, deleteCustomField } from '../controllers/customField.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from 'src/middleware/role.middleware';

const router = express.Router();

router.use(authMiddleware);
router.use(tenantMiddleware);

router.get('/:module', getFieldsForModule); // GET /api/custom-fields/leads
router.post('/', createCustomField); // POST /api/custom-fields
router.get('/', getCustomFields); // GET /api/custom-fields?module=leads
router.delete('/:id', roleMiddleware(['admin']), deleteCustomField);

export default router;