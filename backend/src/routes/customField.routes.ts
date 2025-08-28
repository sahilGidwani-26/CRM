import { Router } from 'express';
import { getFieldsForModule, createCustomField, getCustomFields, deleteCustomField } from '../controllers/customField.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get('/:module', roleMiddleware(['admin', 'sales']), getFieldsForModule);
router.post('/', roleMiddleware(['admin']), createCustomField);
router.get('/', roleMiddleware(['admin', 'sales']), getCustomFields);
router.delete('/:id', roleMiddleware(['admin']), deleteCustomField);

export default router;