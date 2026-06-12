import express from 'express';
import { createStudent } from '../controllers/admin.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/students', verifyToken, requireRole('admin'), createStudent);

export default router;