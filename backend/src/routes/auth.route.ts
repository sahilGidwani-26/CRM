import { Router } from 'express';
import { login, register, unifiedLogin } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/unified-login', unifiedLogin);
router.post('/login', login);
router.post('/register', authMiddleware, tenantMiddleware, roleMiddleware(['admin']), register);

export default router;