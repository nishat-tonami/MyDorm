import { Router } from 'express';
import {
  addBuilding,
  getBuildings,
  deleteBuilding,
  getBlocksByBuilding,
  getRoomsByBlock,
  getBedsByRoom,
  updateBedStatus,
} from '../controllers/room.controller.js';

const router = Router();

router.post('/buildings',                     addBuilding);
router.get('/buildings',                      getBuildings);
router.delete('/buildings/:id',               deleteBuilding);

router.get('/buildings/:buildingId/blocks',   getBlocksByBuilding);

router.get('/blocks/:blockId/rooms',          getRoomsByBlock);

router.get('/rooms/:roomId/beds',             getBedsByRoom);
router.put('/beds/:id/status',                updateBedStatus);

export default router;