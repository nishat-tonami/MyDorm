import { Router } from 'express';
import {
  submitComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
  getComplaintDetails,
} from '../controllers/complaint.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// Student
router.post('/',   verifyToken, requireRole('student'), submitComplaint);
router.get('/mine', verifyToken, requireRole('student'), getMyComplaints);

//  Admin 
router.get('/',    verifyToken, requireRole('admin'), getAllComplaints);
router.get(
  "/:id",
  verifyToken,
  requireRole('admin'),
  getComplaintDetails
);
router.put('/:id/status', verifyToken, requireRole('admin'), updateComplaintStatus);

export default router;