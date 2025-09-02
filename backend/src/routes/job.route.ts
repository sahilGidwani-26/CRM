import { Router } from 'express';
import { createJob, deleteJob, getJobs, updateJob, getJobById } from '../controllers/job.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician']), createJob);
router.get('/', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician', 'sales']), getJobs);
router.get('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician', 'sales']), getJobById);
router.put('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'technician', 'sales']), updateJob);
router.delete('/:id', authMiddleware, tenantMiddleware, roleMiddleware(['admin']), deleteJob);

export default router;