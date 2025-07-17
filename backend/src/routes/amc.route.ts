import { Router } from 'express';
import { createAMC, deleteAMC, getAMCs, updateAMC } from '../controllers/amc.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/create-amc', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), createAMC);
router.get('/getAmc', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), getAMCs);
router.get('/updateAmc/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), updateAMC);
router.get('/deleteAmc/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales']), deleteAMC);

export default router;