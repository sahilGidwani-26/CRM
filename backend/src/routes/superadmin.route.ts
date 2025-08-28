import { Router } from 'express';
import {
  registerSuperAdmin,
  loginSuperAdmin,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  createSubscription,
  getAnalytics,
  getSubscriptionPlans,
} from '../controllers/superadmin.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/register', registerSuperAdmin);
router.post('/login', loginSuperAdmin);
router.post('/subscription-plan', authMiddleware, roleMiddleware(['superadmin']), createSubscriptionPlan);
router.put('/subscription-plan/:id', authMiddleware, roleMiddleware(['superadmin']), updateSubscriptionPlan);
router.get('/subscription-plans', authMiddleware, roleMiddleware(['superadmin']), getSubscriptionPlans);
router.post('/subscription', authMiddleware, roleMiddleware(['superadmin']), createSubscription);
router.get('/analytics', authMiddleware, roleMiddleware(['superadmin']), getAnalytics);

export default router;