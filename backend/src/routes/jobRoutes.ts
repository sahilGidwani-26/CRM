import express from 'express';
import { getJobs } from '../controllers/jobController';
const router = express.Router();
router.get('/', getJobs);
export default router;