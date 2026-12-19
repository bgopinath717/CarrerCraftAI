import { UserSettings } from '../models/UserSettings.js';
import { User } from '../models/User.js';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const VALID_VISIBILITY = new Set(['public', 'private']);

export const getSettings = async (req, res) => {
  try {
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) {
      settings = await UserSettings.create({
        userId: req.user._id,
        darkMode: false,
        emailNotifications: true,
        publicPortfolio: true,
        profileVisibility: 'public',
      });
    }

    res.json({
      success: true,
      settings,
      user: {
        id: req.user._id.toString(),
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const {
      darkMode,
      emailNotifications,
      publicPortfolio,
      profileVisibility,
      name,
      email,
      password,
      currentPassword,
    } = req.body || {};

    if (profileVisibility !== undefined && !VALID_VISIBILITY.has(profileVisibility)) {
      return res.status(400).json({ success: false, message: 'Invalid profile visibility option.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    const wantsEmailChange = typeof email === 'string' && email.trim() && email.trim().toLowerCase() !== user.email;
    const wantsPasswordChange = password !== undefined && password !== null && password !== '' && password !== '••••••••';

    if (wantsPasswordChange) {
      if (typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
      }
      if (typeof currentPassword !== 'string' || !currentPassword) {
        return res.status(400).json({ success: false, message: 'Please enter your current password to set a new password.' });
      }
      const ok = await user.comparePassword(currentPassword);
      if (!ok) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
    }

    if (wantsEmailChange) {
      const cleanEmail = email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
      }
      if (typeof currentPassword !== 'string' || !currentPassword) {
        return res.status(400).json({ success: false, message: 'Please enter your current password to change your email.' });
      }
      const ok = await user.comparePassword(currentPassword);
      if (!ok) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
      const existing = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Email address is already in use by another account.' });
      }
      user.email = cleanEmail;
    }

    let userModified = wantsEmailChange;
    if (typeof name === 'string' && name.trim() && name.trim() !== user.name) {
      if (name.trim().length < 2) {
        return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters.' });
      }
      user.name = name.trim();
      userModified = true;
    }
    if (wantsPasswordChange) {
      user.password = password;
      userModified = true;
    }
    if (userModified) {
      await user.save();
    }

    const updateData = {};
    if (typeof darkMode === 'boolean') updateData.darkMode = darkMode;
    if (typeof emailNotifications === 'boolean') updateData.emailNotifications = emailNotifications;
    if (typeof publicPortfolio === 'boolean') updateData.publicPortfolio = publicPortfolio;
    if (profileVisibility) updateData.profileVisibility = profileVisibility;

    const settings = await UserSettings.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updateData },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      settings,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: 'Account settings updated.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
