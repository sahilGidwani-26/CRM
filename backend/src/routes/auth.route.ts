import express from 'express';
import { login, register, unifiedLogin } from '../controllers/auth.controller';
import { authMiddleware } from 'src/middleware/auth.middleware';

const router = express.Router();

router.post('/unified-login', unifiedLogin); // New unified login endpoint
router.post('/login', login);
router.post('/register', authMiddleware, register);

export default router;