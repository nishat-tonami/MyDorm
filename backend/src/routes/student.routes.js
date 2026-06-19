import { Router } from 'express';
import { applyForSeat, getApplicationStatus } from '../controllers/student.controller.js';
import { verifyToken, requireRole, requirePasswordChanged } from '../middleware/auth.js';

const router = Router();

router.post('/applications', verifyToken, requireRole('student'), requirePasswordChanged, applyForSeat);
router.get('/applications', verifyToken, requireRole('student'), requirePasswordChanged, getApplicationStatus);

export default router;