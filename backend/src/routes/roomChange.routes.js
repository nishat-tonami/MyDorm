import { Router } from 'express';
import {
  submitRoomChangeRequest,
  getMyRoomChangeRequests,
  getAllRoomChangeRequests,
  getAvailableBeds,
} from '../controllers/roomChange.controller.js';
import { verifyToken, requireRole, requirePasswordChanged } from '../middleware/auth.js';

const router = Router();

router.post('/',    verifyToken, requireRole('student'), requirePasswordChanged, submitRoomChangeRequest);
router.get('/mine', verifyToken, requireRole('student'), requirePasswordChanged, getMyRoomChangeRequests);

router.get('/',               verifyToken, requireRole('admin'), getAllRoomChangeRequests);
router.get('/available-beds', verifyToken, requireRole('admin'), getAvailableBeds);

export default router;