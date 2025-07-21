import { Router } from 'express';
import {
  updateSubscription,
  getAnalytics,
  loginSuperAdmin,
  createSubscription,
  updateSubscriptionPlan,
  getSubscriptionPlans,
  createSubscriptionPlan,
  registerSuperAdmin,
} from '../controllers/superadmin.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

//  Public Route for First SuperAdmin Registration
router.post('/register', registerSuperAdmin);

//  Protected Login Route (if needed, can keep public too)
router.post('/login', loginSuperAdmin);

//  Protected Routes (Only accessible by logged-in superadmin)
router.post('/subscription-plan', authMiddleware, roleMiddleware(['superadmin']), createSubscriptionPlan);
router.put('/subscription-plan/:id', authMiddleware, roleMiddleware(['superadmin']), updateSubscriptionPlan);
router.get('/subscription-plan', authMiddleware, roleMiddleware(['superadmin']), getSubscriptionPlans);

router.post('/subscription', authMiddleware, roleMiddleware(['superadmin']), updateSubscription);
router.get('/analytics', authMiddleware, roleMiddleware(['superadmin']), getAnalytics);

export default router;
