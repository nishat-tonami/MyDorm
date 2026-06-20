import { Router } from 'express';
import {
  submitRoomChangeRequest,
  getMyRoomChangeRequests,
} from '../controllers/roomChange.controller.js';
import { verifyToken, requireRole, requirePasswordChanged } from '../middleware/auth.js';

const router = Router();

router.post('/',    verifyToken, requireRole('student'), requirePasswordChanged, submitRoomChangeRequest);
router.get('/mine', verifyToken, requireRole('student'), requirePasswordChanged, getMyRoomChangeRequests);

export default router;