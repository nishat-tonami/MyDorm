import express from 'express';
import { login, requestOtp, changePassword, updatePassword,forgotPassword,resetPassword} from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/request-otp', verifyToken, requestOtp);
router.post('/change-password', verifyToken, changePassword);
router.post('/update-password', verifyToken, updatePassword);

router.post('/forgot-password',  forgotPassword);
router.post('/reset-password',   resetPassword);

export default router;