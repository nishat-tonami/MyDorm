import { Router } from 'express';
import { getMyAllocation } from '../controllers/allocation.controller.js';
import { verifyToken, requireRole, requirePasswordChanged } from '../middleware/auth.js';

const router = Router();

router.get('/', verifyToken, requireRole('student'), requirePasswordChanged, getMyAllocation);

export default router;