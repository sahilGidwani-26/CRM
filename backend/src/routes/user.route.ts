import express from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = express.Router();

// All routes in this file are protected by the authMiddleware
router.use(authMiddleware);

router.get('/:id', getUserProfile);
router.put('/:id', updateUserProfile);

export default router;
