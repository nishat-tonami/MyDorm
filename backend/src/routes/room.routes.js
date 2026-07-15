import { Router } from 'express';
import {
  addBuilding,
  getBuildings,
  deleteBuilding,
  getBlocksByBuilding,
  getRoomsByBlock,
  getBedsByRoom,
  updateBuilding,
  updateBuildingStatus,
  updateBlockStatus,
  updateRoomStatus,
  updateBedStatus,
} from '../controllers/room.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/buildings', verifyToken, requireRole('admin'), addBuilding);
router.get('/buildings', verifyToken, requireRole('admin'), getBuildings);
router.patch('/buildings/:id', verifyToken, requireRole("admin"), updateBuilding);

router.delete('/buildings/:id', verifyToken, requireRole('admin'), deleteBuilding);

router.get('/buildings/:buildingId/blocks', verifyToken, requireRole('admin'), getBlocksByBuilding);

router.get('/blocks/:blockId/rooms', verifyToken, requireRole('admin'), getRoomsByBlock);

router.get('/rooms/:roomId/beds', verifyToken, requireRole('admin'), getBedsByRoom);
router.put('/beds/:id/status', verifyToken, requireRole('admin'), updateBedStatus);
router.patch('/buildings/:id/status', verifyToken, requireRole('admin'), updateBuildingStatus);
router.patch('/blocks/:id/status', verifyToken, requireRole('admin'), updateBlockStatus);
router.patch('/rooms/:id/status', verifyToken, requireRole('admin'), updateRoomStatus);

export default router;