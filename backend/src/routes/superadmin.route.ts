import { Router } from 'express';
import { updateSubscription, getAnalytics, loginSuperAdmin, createSubscription, updateSubscriptionPlan, getSubscriptionPlans, createSubscriptionPlan } from '../controllers/superadmin.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.post('/subscription-plan', authMiddleware, roleMiddleware(['superadmin']), createSubscriptionPlan);
router.put('/subscription-plan/:id', authMiddleware, roleMiddleware(['superadmin']), updateSubscriptionPlan);
router.get('/subscription-plan', authMiddleware, roleMiddleware(['superadmin']), getSubscriptionPlans);

router.post('/subscription', authMiddleware, roleMiddleware(['superadmin']), updateSubscription);
router.get('/analytics', authMiddleware, roleMiddleware(['superadmin']), getAnalytics);
router.post('/login', loginSuperAdmin);

export default router;