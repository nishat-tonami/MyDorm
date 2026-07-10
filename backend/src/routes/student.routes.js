import { Router } from 'express';
import { applyForSeat,getApplicationStatus,getMyProfile } from '../controllers/student.controller.js';
import { verifyToken, requireRole, requirePasswordChanged } from '../middleware/auth.js';
import { getNotices } from '../controllers/notice.controller.js';
import { getMealPlans } from '../controllers/meal.controller.js';

const router = Router();

router.get('/profile', verifyToken, requireRole('student'), requirePasswordChanged, getMyProfile);

router.post('/applications', verifyToken, requireRole('student'), requirePasswordChanged, applyForSeat);
router.get('/applications', verifyToken, requireRole('student'), requirePasswordChanged, getApplicationStatus);

router.get('/notices', verifyToken, requireRole('student'), requirePasswordChanged, getNotices);
router.get('/meal-plans', verifyToken, requireRole('student'), requirePasswordChanged, getMealPlans);

export default router;