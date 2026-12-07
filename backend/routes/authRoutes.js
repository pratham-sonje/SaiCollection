import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  changePassword,
  forgotPassword,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  resetPassword,
} from '../controllers/authController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

router.post('/login', loginLimiter, loginAdmin);
router.post('/logout', logoutAdmin);
router.get('/me', requireAdmin, getCurrentAdmin);
router.post('/change-password', requireAdmin, changePassword);
router.post('/forgot-password', loginLimiter, forgotPassword);
router.post('/reset-password', loginLimiter, resetPassword);

export default router;
