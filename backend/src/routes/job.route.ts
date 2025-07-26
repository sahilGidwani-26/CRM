import { Router } from 'express';
import { createJob, getJobs, updateJob } from '../controllers/job.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician']), createJob);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician', 'sales']), getJobs);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician', 'sales']), updateJob);

export default router;