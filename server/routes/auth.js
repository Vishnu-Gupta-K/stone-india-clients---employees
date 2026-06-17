import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { protect } from '../middleware/auth.js';
import { mockUsers } from '../mockData.js';

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role, company, gstNumber, address, department, designation } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const user = await User.create({
      name, email, password, phone, role: role || 'client',
      company, gstNumber, address, department, designation 
    });

    const token = generateToken(user._id);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required.' });
    }

    let user = await User.findOne({ email }).select('+password');
    let isMockUser = false;

    // Fallback to mock users if DB returns null
    if (!user) {
      const mockUser = mockUsers.find(u => u.email === email && u.password === password);
      if (mockUser) {
        user = { ...mockUser, comparePassword: async (pwd) => pwd === mockUser.password };
        isMockUser = true;
      }
    }

    if (!user || (!isMockUser && !(await user.comparePassword(password)))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account deactivated. Contact admin.' });
    }

    if (!isMockUser) {
      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });
    }

    // Log the login event (non-blocking)
    AuditLog.create({
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
      description: `${user.name} (${user.email}) logged in`,
      performedBy: { userId: user._id, name: user.name, email: user.email, role: user.role },
      ip: req.ip || '',
      status: 'success'
    }).catch(() => {});

    const token = generateToken(user._id);
    const { password: _pw, comparePassword: _cp, ...safeUser } = user;
    res.json({ success: true, token, user: isMockUser ? safeUser : user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    // req.user is already resolved by the protect middleware (including mock fallback)
    let user = null;
    
    // Only query DB if it's a valid Mongo ObjectId to avoid CastError 500s
    if (mongoose.Types.ObjectId.isValid(req.user._id)) {
        user = await User.findById(req.user._id);
    }

    // If DB returned null or it was a mock ID, use req.user
    if (!user) {
      user = req.user;
    }

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account with that email.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetOTP = otp;
    user.resetOTPExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await user.save({ validateBeforeSave: false });

    // In production: send email with OTP via nodemailer
    console.log(`OTP for ${email}: ${otp}`);

    res.json({ success: true, message: 'OTP sent to your email.', otp }); // Remove otp from response in production
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({
      email,
      resetOTP: otp,
      resetOTPExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
    }

    user.password = newPassword;
    user.resetOTP = undefined;
    user.resetOTPExpire = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({ success: true, message: 'Password reset successful.', token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/auth/update-profile
router.put('/update-profile', protect, async (req, res) => {
  try {
    const { name, phone, company, address, avatar, shift, designation } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, company, address, avatar, shift, designation },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password incorrect.' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
