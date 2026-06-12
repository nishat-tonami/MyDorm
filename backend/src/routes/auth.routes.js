import express from 'express';
import { login, requestOtp, changePassword } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/request-otp', verifyToken, requestOtp);
router.post('/change-password', verifyToken, changePassword);

export default router;