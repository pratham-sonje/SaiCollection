import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { COOKIE_NAME } from '../middleware/auth.js';

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

function signToken(adminId) {
  return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function loginAdmin(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select(
      '+passwordHash'
    );
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(admin._id);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    res.json({
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Unable to log in right now. Please try again.' });
  }
}

export async function logoutAdmin(req, res) {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });
  res.json({ message: 'Logged out successfully.' });
}

export async function getCurrentAdmin(req, res) {
  res.json({ admin: req.admin });
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: 'Provide your current password and a new password (at least 8 characters).',
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    const valid = await admin.comparePassword(currentPassword);
    if (!valid) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    admin.passwordHash = await Admin.hashPassword(newPassword);
    await admin.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Could not update password.' });
  }
}

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Please enter your admin email address.' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      // Avoid account enumeration
      return res.json({
        message:
          'If that admin email exists, a recovery token has been generated. Contact your store administrator or check server logs in development.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    admin.resetToken = hashedToken;
    admin.resetTokenExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await admin.save();

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV PASSWORD RESET] Admin: ${admin.email} | Token: ${rawToken}`);
    }

    res.json({
      message:
        'Password recovery request recorded. In production, configure an SMTP provider to email the reset link or run `npm run seed` to reset admin credentials safely.',
    });
  } catch (err) {
    res.status(500).json({ message: 'Unable to process recovery request.' });
  }
}

export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: 'Valid reset token and a new password (8+ chars) are required.',
      });
    }

    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const admin = await Admin.findOne({
      resetToken: hashed,
      resetTokenExpires: { $gt: Date.now() },
    }).select('+resetToken +resetTokenExpires');

    if (!admin) {
      return res.status(400).json({ message: 'Reset token is invalid or has expired.' });
    }

    admin.passwordHash = await Admin.hashPassword(newPassword);
    admin.resetToken = undefined;
    admin.resetTokenExpires = undefined;
    await admin.save();

    res.json({ message: 'Password reset successful. You may now log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Unable to reset password.' });
  }
}
