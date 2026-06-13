import { Router } from 'express';
import {
  submitComplaint,
  getMyComplaints,
} from '../controllers/complaint.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// Student
router.post('/',    verifyToken, requireRole('student'), submitComplaint);
router.get('/mine', verifyToken, requireRole('student'), getMyComplaints);

export default router;