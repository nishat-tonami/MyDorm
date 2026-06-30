import express from 'express';
import { login, requestOtp, changePassword, updatePassword,forgotPassword,resetPassword} from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.js';
import { loginLimiter, otpLimiter, resetLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/login',            loginLimiter,  login);
router.post('/request-otp',      otpLimiter,    verifyToken, requestOtp);
router.post('/change-password',                 verifyToken, changePassword);
router.post('/update-password',                 verifyToken, updatePassword);

router.post('/forgot-password',  resetLimiter,  forgotPassword);
router.post('/reset-password',   resetLimiter,  resetPassword);

export default router;