import express from 'express';
import { login, register } from '../controllers/auth.controller';
import { authMiddleware } from 'src/middleware/auth.middleware';

const router = express.Router();

router.post('/login', login);
router.post('/register', authMiddleware, register);

export default router;