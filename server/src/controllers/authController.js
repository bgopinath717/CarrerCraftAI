import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';
import { UserSettings } from '../models/UserSettings.js';
import { getJwtSecret } from '../middleware/auth.js';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const generateToken = (id, rememberMe = true) => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: rememberMe ? '30d' : '1d',
  });
};

const setAuthCookie = (res, token, rememberMe = true) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOpts = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  };
  if (rememberMe) {
    cookieOpts.maxAge = 30 * 24 * 60 * 60 * 1000;
  }
  res.cookie('token', token, cookieOpts);
};

const safeErrorMessage = (error, fallback) => {
  if (error?.isConfigError) return error.message;
  if (process.env.NODE_ENV === 'production') return fallback;
  return error?.message || fallback;
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' || !name.trim() || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please provide your full name (at least 2 characters)' });
    }
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email format' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in.',
      });
    }

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      role: 'user',
    });

    await Profile.create({
      userId: user._id,
      personalInfo: {
        fullName: user.name,
        email: user.email,
        title: '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: '',
        avatar: '',
      },
    });

    await UserSettings.create({
      userId: user._id,
      darkMode: false,
      emailNotifications: true,
      publicPortfolio: true,
      profileVisibility: 'public',
    });

    const token = generateToken(user._id, true);
    setAuthCookie(res, token, true);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[Register Error]:', error);
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Unable to register account right now.') });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, rememberMe = true } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Please enter both email and password' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const remember = Boolean(rememberMe);
    const token = generateToken(user._id, remember);
    setAuthCookie(res, token, remember);

    res.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[Login Error]:', error);
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Unable to sign in right now.') });
  }
};

export const logout = async (req, res) => {
  try {
    const isProduction = process.env.NODE_ENV === 'production';
    res.clearCookie('token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
    });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Logout failed.') });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Unable to load user profile.') });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your registered email address' });
    }

    const emailConfigured = Boolean(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD);
    if (process.env.NODE_ENV === 'production' && !emailConfigured) {
      return res.status(503).json({
        success: false,
        message: 'Password reset email service is not configured yet. Please contact the administrator.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.json({
        success: true,
        message: 'If that email address is registered, password reset instructions will be sent.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Auth Password Reset]: Dev reset link generated for ${cleanEmail}: ${resetUrl}`);
    }

    res.json({
      success: true,
      message: 'If that email address is registered, password reset instructions will be sent.',
      ...(process.env.NODE_ENV !== 'production' ? { resetToken, resetUrl } : {}),
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Unable to process password reset request.') });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};

    if (typeof token !== 'string' || typeof newPassword !== 'string' || !token.trim() || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide both reset token and new password' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const hashedToken = crypto.createHash('sha256').update(token.trim()).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired. Please request a new one.',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    console.error('[Reset Password Error]:', error);
    res.status(500).json({ success: false, message: safeErrorMessage(error, 'Unable to reset password.') });
  }
};
