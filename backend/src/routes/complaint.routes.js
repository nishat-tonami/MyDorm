import { Router } from 'express';
import {
  submitComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
} from '../controllers/complaint.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// Student
router.post('/',   verifyToken, requireRole('student'), submitComplaint);
router.get('/mine', verifyToken, requireRole('student'), getMyComplaints);

//  Admin 
router.get('/',    verifyToken, requireRole('admin'), getAllComplaints);
router.put('/:id', verifyToken, requireRole('admin'), updateComplaintStatus);

export default router;