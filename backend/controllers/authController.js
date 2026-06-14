const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { successResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');
const register = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, password,
      phone, jobTitle, department, bio,
      companyName, industry, city, country,
    } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already in use.', errors: [] });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      firstName, lastName, email, password: hashedPassword,
      phone, jobTitle, department, bio,
      companyName, industry, city, country,
    });
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });
    const { password: _pw, ...userData } = user.toJSON();
    logActivity({ type: 'create', action: 'Registered user', description: `New user registered "${userData.email}"`, entityType: 'user', entityId: user.id, entityName: `${userData.firstName} ${userData.lastName}`, performedBy: userData.email });
    return successResponse(res, { user: userData, token }, 'User registered successfully.', 201);
  } catch (err) {
    next(err);
  }
};
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.', errors: [] });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.', errors: [] });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });
    const { password: _pw, ...userData } = user.toJSON();
    return successResponse(res, { user: userData, token }, 'Login successful.');
  } catch (err) {
    next(err);
  }
};
const getProfile = async (req, res, next) => {
  try {
    return successResponse(res, { user: req.user }, 'Profile fetched.');
  } catch (err) {
    next(err);
  }
};
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'firstName', 'lastName', 'phone', 'jobTitle',
      'department', 'bio', 'companyName', 'industry', 'city', 'country',
    ];
    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    await User.update(updates, { where: { id: req.user.id } });
    const updated = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    return successResponse(res, { user: updated }, 'Profile updated.');
  } catch (err) {
    next(err);
  }
};
const getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });
    return successResponse(res, { users }, 'Users fetched.');
  } catch (err) {
    next(err);
  }
};
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.', errors: [] });
    const allowedFields = [
      'firstName', 'lastName', 'email', 'phone', 'jobTitle',
      'department', 'bio', 'companyName', 'industry', 'city', 'country',
    ];
    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    await user.update(updates);
    const updated = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'update', action: 'Updated user', description: `Updated user "${updated.email}"`, entityType: 'user', entityId: updated.id, entityName: `${updated.firstName} ${updated.lastName}`, performedBy: userEmail });
    return successResponse(res, { user: updated }, 'User updated.');
  } catch (err) {
    next(err);
  }
};
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.', errors: [] });
    const userName = `${user.firstName} ${user.lastName}`;
    await user.destroy();
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'delete', action: 'Deleted user', description: `Deleted user "${userName}" (${user.email})`, entityType: 'user', entityId: parseInt(req.params.id), entityName: userName, performedBy: userEmail });
    return successResponse(res, null, 'User deleted.');
  } catch (err) {
    next(err);
  }
};
module.exports = { register, login, getProfile, updateProfile, getUsers, updateUser, deleteUser };