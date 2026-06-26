import { Router } from 'express';
import { applyForSeat, getApplicationStatus } from '../controllers/student.controller.js';
import { verifyToken, requireRole, requirePasswordChanged } from '../middleware/auth.js';
import { getNotices } from '../controllers/notice.controller.js';
import { getMealPlans } from '../controllers/meal.controller.js';

const router = Router();

router.post('/applications', verifyToken, requireRole('student'), requirePasswordChanged, applyForSeat);
router.get('/applications', verifyToken, requireRole('student'), requirePasswordChanged, getApplicationStatus);
router.get(
    '/notices',
    verifyToken,
    getNotices
);
router.get(
    '/meal-plans',
    verifyToken,
    getMealPlans
);
export default router;