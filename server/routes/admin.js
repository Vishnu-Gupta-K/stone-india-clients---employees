import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Battery from '../models/Battery.js';
import Task from '../models/Task.js';
import BatchLog from '../models/BatchLog.js';
import WarrantyClaim from '../models/WarrantyClaim.js';
import LeaveRequest from '../models/LeaveRequest.js';
import AuditLog from '../models/AuditLog.js';
import SystemSetting from '../models/SystemSetting.js';
import BackupRecord from '../models/BackupRecord.js';
import Incident from '../models/Incident.js';
import Invoice from '../models/Invoice.js';
import Project from '../models/Project.js';
import Transaction from '../models/Transaction.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, authorize('admin'));

// ─── AUDIT HELPER ───────────────────────────────────────────────────────────
async function logAudit(req, action, entity, description, entityId = null, metadata = {}) {
  try {
    await AuditLog.create({
      action,
      entity,
      entityId,
      description,
      performedBy: {
        userId: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      },
      metadata,
      ip: req.ip || req.connection?.remoteAddress || '',
      status: 'success'
    });
  } catch (e) {
    // Non-blocking — don't fail the main request if audit log fails
    console.error('Audit log error:', e.message);
  }
}

// ─── DASHBOARD ANALYTICS ────────────────────────────────────────────────────
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalClients,
      totalEmployees,
      totalManagers,
      totalOrders,
      totalBatteries,
      pendingOrders,
      revenueAgg,
      pendingWarranty,
      activeBatches,
      recentUsers,
      recentAudit,
      usersByDept
    ] = await Promise.all([
      User.countDocuments({ role: 'client', isActive: true }),
      User.countDocuments({ role: 'employee', isActive: true }),
      User.countDocuments({ role: 'manager', isActive: true }),
      Order.countDocuments(),
      Battery.countDocuments({ isActive: true }),
      Order.countDocuments({ status: { $in: ['Pending', 'Confirmed', 'Manufacturing', 'QC'] } }),
      Order.aggregate([{ $match: { paymentStatus: 'Paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      WarrantyClaim.countDocuments({ status: { $in: ['Submitted', 'UnderReview'] } }),
      BatchLog.countDocuments({ status: { $in: ['InProduction', 'QCPending'] } }),
      User.find({ role: 'client', isActive: true }).select('name email company createdAt').sort({ createdAt: -1 }).limit(5),
      AuditLog.find().sort({ createdAt: -1 }).limit(7),
      User.aggregate([
        { $match: { role: { $in: ['employee', 'manager'] }, department: { $ne: null } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    // Monthly orders for the last 6 months as a proxy for activity
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyOrders = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedMonthly = monthlyOrders.map(m => ({
      month: months[m._id.month - 1],
      orders: m.orders,
      revenue: m.revenue
    }));

    // Role distribution for donut chart
    const roleDistribution = [
      { label: 'Clients', value: totalClients, color: '#3b82f6' },
      { label: 'Employees', value: totalEmployees, color: '#22c55e' },
      { label: 'Managers', value: totalManagers, color: '#f59e0b' },
      { label: 'Admins', value: 1, color: '#ef4444' }
    ];

    // Format recent audit for dashboard activity feed
    const actionColors = {
      CREATE: '#22c55e', UPDATE: '#3b82f6', DELETE: '#ef4444',
      LOGIN: '#a855f7', LOGOUT: '#6b7280', RESET_PASSWORD: '#f59e0b',
      TOGGLE_STATUS: '#14b8a6', BACKUP: '#22c55e', SETTINGS_UPDATE: '#f97316', OTHER: '#6b7280'
    };
    const recentActivity = recentAudit.map(log => ({
      id: log._id,
      text: log.description,
      user: log.performedBy?.name || 'System',
      time: formatTimeAgo(log.createdAt),
      dot: actionColors[log.action] || '#6b7280'
    }));

    // Top clients with order count
    const topClientsWithOrders = await Promise.all(
      recentUsers.map(async (u) => {
        const orderCount = await Order.countDocuments({ client: u._id });
        const totalSpend = await Order.aggregate([
          { $match: { client: u._id, paymentStatus: 'Paid' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        return {
          id: u._id,
          name: u.name,
          initials: u.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          company: u.company || 'Individual',
          orders: orderCount,
          totalSpend: totalSpend[0]?.total || 0,
          status: 'Active',
          statusColor: '#22c55e'
        };
      })
    );

    res.json({
      success: true,
      data: {
        stats: {
          totalClients,
          totalEmployees,
          totalManagers,
          totalOrders,
          totalBatteries,
          pendingOrders,
          activeBatches,
          pendingWarranty,
          totalRevenue: revenueAgg[0]?.total || 0
        },
        monthlyActivity: formattedMonthly,
        roleDistribution,
        departmentDistribution: usersByDept,
        recentActivity,
        topClients: topClientsWithOrders
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── USER MANAGEMENT ────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const { role, isActive, search, department, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password -resetOTP -resetOTPExpire')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -resetOTP -resetOTPExpire');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/users', async (req, res) => {
  try {
    const user = await User.create(req.body);
    await logAudit(req, 'CREATE', 'User', `Created ${user.role} account for ${user.name} (${user.email})`, user._id, { role: user.role, department: user.department });
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    await logAudit(req, 'UPDATE', 'User', `Updated profile for ${user.name} (${user.email})`, user._id, { changes: Object.keys(updateData) });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }
    await User.findByIdAndDelete(req.params.id);
    await logAudit(req, 'DELETE', 'User', `Deleted ${user.role} account: ${user.name} (${user.email})`, user._id, { role: user.role });
    res.json({ success: true, message: `User ${user.name} deleted successfully.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/users/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    await logAudit(req, 'TOGGLE_STATUS', 'User', `${user.isActive ? 'Activated' : 'Deactivated'} account for ${user.name} (${user.email})`, user._id);
    res.json({ success: true, data: user, message: `User ${user.isActive ? 'activated' : 'deactivated'}.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/users/:id/reset-password', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    // Generate a random temporary password
    const tempPassword = crypto.randomBytes(4).toString('hex').toUpperCase() + '@1';
    user.password = tempPassword;
    await user.save();
    await logAudit(req, 'RESET_PASSWORD', 'User', `Reset password for ${user.name} (${user.email})`, user._id);
    res.json({ success: true, message: 'Password reset successfully.', tempPassword });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── EMPLOYEES (managers + employees) ────────────────────────────────────────
router.get('/employees', async (req, res) => {
  try {
    const { department, role, search, page = 1, limit = 50 } = req.query;
    const filter = { role: { $in: ['employee', 'manager'] } };
    if (department) filter.department = department;
    if (role && ['employee', 'manager'].includes(role)) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } }
      ];
    }
    const total = await User.countDocuments(filter);
    const employees = await User.find(filter)
      .select('-password -resetOTP -resetOTPExpire -notifications -gstNumber -address -company')
      .sort({ role: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: employees, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ORDER MANAGEMENT ───────────────────────────────────────────────────────
router.get('/orders', async (req, res) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (search) filter.$or = [
      { orderId: { $regex: search, $options: 'i' } },
      { invoiceNumber: { $regex: search, $options: 'i' } }
    ];
    const orders = await Order.find(filter)
      .populate('client', 'name email company phone')
      .populate('items.battery', 'name sku')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));
    const total = await Order.countDocuments(filter);
    res.json({ success: true, data: orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status, message } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    order.status = status;
    order.trackingHistory.push({ status, message: message || `Status updated to ${status}`, updatedBy: req.user._id });
    await order.save();
    await logAudit(req, 'UPDATE', 'Order', `Updated order ${order.orderId} status to ${status}`, order._id);
    res.json({ success: true, data: order, message: 'Order status updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── TASK MANAGEMENT ────────────────────────────────────────────────────────
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('assignedTo', 'name employeeId department')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/tasks', async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, assignedBy: req.user._id });
    await logAudit(req, 'CREATE', 'Task', `Created task: ${task.title}`, task._id);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    await logAudit(req, 'DELETE', 'Task', `Deleted task: ${task?.title || req.params.id}`, req.params.id);
    res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── BATCH LOGS ─────────────────────────────────────────────────────────────
router.get('/batches', async (req, res) => {
  try {
    const batches = await BatchLog.find()
      .populate('battery', 'name sku')
      .populate('assignedEmployees', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: batches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/batches', async (req, res) => {
  try {
    const batch = await BatchLog.create(req.body);
    res.status(201).json({ success: true, data: batch });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── WARRANTY CLAIMS ────────────────────────────────────────────────────────
router.get('/warranty-claims', async (req, res) => {
  try {
    const claims = await WarrantyClaim.find()
      .populate('client', 'name email company')
      .populate('order', 'orderId')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: claims });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/warranty-claims/:id', async (req, res) => {
  try {
    const claim = await WarrantyClaim.findByIdAndUpdate(
      req.params.id,
      { ...req.body, reviewedBy: req.user._id, reviewedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: claim });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── LEAVE REQUESTS ─────────────────────────────────────────────────────────
router.get('/leave-requests', async (req, res) => {
  try {
    const leaves = await LeaveRequest.find()
      .populate('employee', 'name employeeId department')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/leave-requests/:id', async (req, res) => {
  try {
    const leave = await LeaveRequest.findByIdAndUpdate(
      req.params.id,
      { ...req.body, reviewedBy: req.user._id, reviewedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: leave });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── INVENTORY OVERVIEW ─────────────────────────────────────────────────────
router.get('/inventory', async (req, res) => {
  try {
    const batteries = await Battery.find().sort({ stock: 1 });
    const lowStock = batteries.filter(b => b.stock < 10);
    res.json({ success: true, data: batteries, lowStock });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/inventory/:id/stock', async (req, res) => {
  try {
    const { stock } = req.body;
    const battery = await Battery.findByIdAndUpdate(req.params.id, { stock }, { new: true });
    res.json({ success: true, data: battery });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── AUDIT LOGS ─────────────────────────────────────────────────────────────
router.get('/audit', async (req, res) => {
  try {
    const { action, entity, userId, search, startDate, endDate, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (action) filter.action = action;
    if (entity) filter.entity = entity;
    if (userId) filter['performedBy.userId'] = userId;
    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: 'i' } },
        { 'performedBy.name': { $regex: search, $options: 'i' } },
        { 'performedBy.email': { $regex: search, $options: 'i' } }
      ];
    }
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
    }
    const total = await AuditLog.countDocuments(filter);
    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: logs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── SYSTEM SETTINGS ─────────────────────────────────────────────────────────
const DEFAULT_SETTINGS = [
  // General
  { key: 'app_name', value: 'Stone India Pvt. Ltd.', category: 'general', label: 'Application Name', type: 'text' },
  { key: 'support_email', value: 'support@stoneindia.com', category: 'general', label: 'Support Email', type: 'email' },
  { key: 'maintenance_mode', value: false, category: 'general', label: 'Maintenance Mode', type: 'boolean', description: 'Put the app in maintenance mode (users will see a maintenance page)' },
  { key: 'max_file_upload_mb', value: 10, category: 'general', label: 'Max File Upload Size (MB)', type: 'number' },
  // Notifications
  { key: 'notify_new_user', value: true, category: 'notifications', label: 'Notify on New User Registration', type: 'boolean' },
  { key: 'notify_new_order', value: true, category: 'notifications', label: 'Notify on New Order', type: 'boolean' },
  { key: 'notify_low_stock', value: true, category: 'notifications', label: 'Notify on Low Stock', type: 'boolean' },
  { key: 'notify_leave_request', value: true, category: 'notifications', label: 'Notify on Leave Request', type: 'boolean' },
  { key: 'notify_warranty_claim', value: true, category: 'notifications', label: 'Notify on Warranty Claim', type: 'boolean' },
  // Security
  { key: 'session_timeout_hours', value: 24, category: 'security', label: 'Session Timeout (hours)', type: 'number' },
  { key: 'max_login_attempts', value: 5, category: 'security', label: 'Max Login Attempts', type: 'number' },
  { key: 'require_strong_password', value: true, category: 'security', label: 'Require Strong Password', type: 'boolean' },
  { key: 'two_factor_auth', value: false, category: 'security', label: 'Two-Factor Authentication', type: 'boolean' },
  // Email
  { key: 'email_host', value: 'smtp.gmail.com', category: 'email', label: 'SMTP Host', type: 'text' },
  { key: 'email_port', value: 587, category: 'email', label: 'SMTP Port', type: 'number' },
  { key: 'email_user', value: 'stoneindiapvtltd@gmail.com', category: 'email', label: 'SMTP Email', type: 'email' },
  { key: 'email_from_name', value: 'Stone India', category: 'email', label: 'Sender Name', type: 'text' },
];

router.get('/settings', async (req, res) => {
  try {
    // Seed defaults if no settings exist
    const count = await SystemSetting.countDocuments();
    if (count === 0) {
      await SystemSetting.insertMany(DEFAULT_SETTINGS);
    }
    const settings = await SystemSetting.find().sort({ category: 1, key: 1 });
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/settings/:key', async (req, res) => {
  try {
    const { value } = req.body;
    const setting = await SystemSetting.findOneAndUpdate(
      { key: req.params.key },
      { value, updatedBy: req.user._id },
      { new: true, upsert: true }
    );
    await logAudit(req, 'SETTINGS_UPDATE', 'Settings', `Updated setting "${req.params.key}" to "${value}"`, null, { key: req.params.key, value });
    res.json({ success: true, data: setting });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const { settings } = req.body; // array of { key, value }
    const results = await Promise.all(
      settings.map(({ key, value }) =>
        SystemSetting.findOneAndUpdate(
          { key },
          { value, updatedBy: req.user._id },
          { new: true, upsert: true }
        )
      )
    );
    await logAudit(req, 'SETTINGS_UPDATE', 'Settings', `Bulk updated ${settings.length} settings`, null, { keys: settings.map(s => s.key) });
    res.json({ success: true, data: results });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── BACKUP & SECURITY ────────────────────────────────────────────────────────
router.get('/backup', async (req, res) => {
  try {
    const records = await BackupRecord.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    // Compute aggregate stats
    const totalSize = records.reduce((sum, r) => sum + (r.sizeBytes || 0), 0);
    const successfulBackups = records.filter(r => r.status === 'success').length;
    const lastSuccess = records.find(r => r.status === 'success');

    res.json({
      success: true,
      data: records,
      stats: {
        total: records.length,
        successful: successfulBackups,
        totalSizeBytes: totalSize,
        lastBackupAt: lastSuccess?.completedAt || null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/backup/trigger', async (req, res) => {
  try {
    const backupId = `BKP-${Date.now()}`;
    const filename = `stone_india_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;

    // Create running record
    const record = await BackupRecord.create({
      backupId,
      filename,
      status: 'running',
      type: req.body.type || 'manual',
      notes: req.body.notes || '',
      createdBy: req.user._id
    });

    // Perform backup asynchronously
    (async () => {
      try {
        const collections = mongoose.connection.modelNames();
        const backupData = {};
        let totalDocs = 0;
        const collectionMeta = [];

        for (const name of collections) {
          const Model = mongoose.model(name);
          const docs = await Model.find().lean();
          backupData[name] = docs;
          totalDocs += docs.length;
          collectionMeta.push({ name, count: docs.length });
        }

        const jsonStr = JSON.stringify({ 
          backupId, 
          createdAt: new Date(), 
          collections: backupData 
        }, null, 2);
        const sizeBytes = Buffer.byteLength(jsonStr, 'utf8');

        await BackupRecord.findByIdAndUpdate(record._id, {
          status: 'success',
          sizeBytes,
          collections: collectionMeta,
          completedAt: new Date()
        });

        await AuditLog.create({
          action: 'BACKUP',
          entity: 'Backup',
          entityId: record._id,
          description: `Manual backup completed: ${filename} (${(sizeBytes / 1024).toFixed(1)} KB, ${totalDocs} records)`,
          performedBy: { userId: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
          status: 'success'
        });
      } catch (e) {
        await BackupRecord.findByIdAndUpdate(record._id, {
          status: 'failed',
          errorMessage: e.message,
          completedAt: new Date()
        });
      }
    })();

    res.status(202).json({ success: true, message: 'Backup started.', data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/backup/:id', async (req, res) => {
  try {
    const record = await BackupRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Backup record not found.' });
    await logAudit(req, 'DELETE', 'Backup', `Deleted backup record: ${record.filename}`, record._id);
    res.json({ success: true, message: 'Backup record deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN PROFILE ────────────────────────────────────────────────────────────
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -resetOTP -resetOTPExpire');
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/profile', async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    ).select('-password -resetOTP -resetOTPExpire');
    await logAudit(req, 'UPDATE', 'User', `Admin updated their own profile`, user._id, { fields: ['name', 'phone', 'avatar'] });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/profile/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    user.password = newPassword;
    await user.save();
    await logAudit(req, 'UPDATE', 'User', 'Admin changed their own password', user._id);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── DEPARTMENT OVERVIEW ─────────────────────────────────────────────────────
const ALL_DEPARTMENTS = [
  'Research & Development', 'Procurement', 'Production', 'Quality Control',
  'Maintenance', 'Safety & Environment', 'Engineering', 'Logistics & Supply Chain',
  'Packaging', 'Sales & Marketing', 'Human Resources', 'Finance'
];

router.get('/departments', async (req, res) => {
  try {
    const deptStats = await Promise.all(
      ALL_DEPARTMENTS.map(async (dept) => {
        const [employeeCount, managerCount, openTasks, openIncidents] = await Promise.all([
          User.countDocuments({ department: dept, role: 'employee', isActive: true }),
          User.countDocuments({ department: dept, role: 'manager', isActive: true }),
          Task.countDocuments({ status: { $in: ['Assigned', 'InProgress'] } }),
          Incident.countDocuments({ department: dept, status: { $in: ['Open', 'Investigating'] } })
        ]);
        const head = await User.findOne({ department: dept, role: 'manager' }).select('name designation');
        return {
          name: dept,
          employeeCount,
          managerCount,
          headName: head?.name || 'TBD',
          headDesignation: head?.designation || 'Manager',
          openTasks,
          openIncidents,
          status: openIncidents > 2 ? 'Alert' : employeeCount > 0 ? 'Active' : 'Inactive'
        };
      })
    );
    res.json({ success: true, data: deptStats, departments: ALL_DEPARTMENTS });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN KPI & PRODUCTION ANALYTICS ────────────────────────────────────────
router.get('/kpis', async (req, res) => {
  try {
    const [totalBatches, qcPassedBatches, qcFailedBatches, activeTasks, completedTasks, totalOrders, recentBatches] = await Promise.all([
      BatchLog.countDocuments(),
      BatchLog.countDocuments({ qcStatus: 'Passed' }),
      BatchLog.countDocuments({ qcStatus: 'Failed' }),
      Task.countDocuments({ status: { $in: ['Assigned', 'InProgress'] } }),
      Task.countDocuments({ status: 'Completed' }),
      Order.countDocuments({ status: { $in: ['Manufacturing', 'QC', 'Packaging'] } }),
      BatchLog.find().sort({ createdAt: -1 }).limit(10).populate('battery', 'name')
    ]);

    const totalQC = qcPassedBatches + qcFailedBatches;
    const defectRate = totalQC > 0 ? ((qcFailedBatches / totalQC) * 100).toFixed(1) : 0;
    const efficiency = completedTasks + activeTasks > 0
      ? ((completedTasks / (completedTasks + activeTasks)) * 100).toFixed(1) : 0;

    // Monthly production last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthly = await BatchLog.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, batches: { $sum: 1 }, units: { $sum: '$quantity' } } },
      { $sort: { '_id.y': 1, '_id.m': 1 } }
    ]);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthlyProduction = monthly.map(m => ({ month: months[m._id.m - 1], batches: m.batches, units: m.units || 0 }));

    // Department task completion
    const deptPerformance = await Task.aggregate([
      { $group: { _id: '$department', total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } } } },
      { $project: { dept: '$_id', total: 1, completed: 1, rate: { $multiply: [{ $divide: ['$completed', { $max: ['$total', 1] }] }, 100] } } },
      { $sort: { rate: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: { totalBatches, qcPassedBatches, qcFailedBatches, defectRate: parseFloat(defectRate), efficiency: parseFloat(efficiency), activeTasks, completedTasks, activeOrders: totalOrders },
        monthlyProduction,
        deptPerformance,
        recentBatches
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN INCIDENTS ─────────────────────────────────────────────────────────
router.get('/incidents', async (req, res) => {
  try {
    const { status, department, type } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (type) filter.type = type;
    const incidents = await Incident.find(filter)
      .populate('reportedBy', 'name employeeId department')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: incidents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/incidents/:id/status', async (req, res) => {
  try {
    const { status, resolution } = req.body;
    const update = { status };
    if (resolution) update.resolution = resolution;
    if (status === 'Resolved') { update.resolvedAt = new Date(); update.resolvedBy = req.user._id; }
    const incident = await Incident.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('reportedBy', 'name employeeId department');
    if (!incident) return res.status(404).json({ success: false, message: 'Incident not found' });
    await logAudit(req, 'UPDATE', 'Incident', `Updated incident "${incident.title}" status to ${status}`, incident._id);
    res.json({ success: true, data: incident });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── ADMIN BILLING ──────────────────────────────────────────────────────────
router.get('/billing', async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate('client', 'name email company')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/billing', async (req, res) => {
  try {
    const { client, projectTitle, lineItems, taxRate, discount, dueDate, notes, amount } = req.body;
    
    const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
    const lastNum = lastInvoice ? parseInt(lastInvoice.invoiceNumber.split('-')[2]) : 0;
    const invoiceNumber = `INV-2026-${String(lastNum + 1).padStart(4, '0')}`;
    
    const invoice = await Invoice.create({
      invoiceNumber,
      client,
      projectTitle,
      lineItems: lineItems || [],
      amount: amount || 0,
      taxRate: taxRate || 18,
      discount: discount || 0,
      dueDate,
      notes,
      createdBy: req.user._id
    });
    
    // Create a corresponding transaction
    await Transaction.create({
      type: 'Invoice',
      direction: 'Incoming',
      amount: invoice.amount,
      status: 'Pending',
      description: `Invoice ${invoiceNumber} for ${projectTitle}`,
      category: 'Invoice Payment',
      user: client,
      invoice: invoice._id,
      processedBy: req.user._id
    });

    const populated = await Invoice.findById(invoice._id).populate('client', 'name email company');
    
    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) io.emit('invoice_created', populated);

    await logAudit(req, 'CREATE', 'Invoice', `Created invoice ${invoiceNumber} for client`, invoice._id);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    console.error('Invoice creation error:', err);
    res.status(400).json({ success: false, message: err.message });
  }
});

router.patch('/billing/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('client', 'name email company');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    
    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) io.emit('invoice_updated', invoice);

    await logAudit(req, 'UPDATE', 'Invoice', `Updated invoice ${invoice.invoiceNumber}`, invoice._id);
    res.json({ success: true, data: invoice });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/billing/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    
    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) io.emit('invoice_deleted', req.params.id);

    await logAudit(req, 'DELETE', 'Invoice', `Deleted invoice ${invoice.invoiceNumber}`, invoice._id);
    res.json({ success: true, message: 'Invoice deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN PROJECTS ─────────────────────────────────────────────────────────
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('client', 'name email company')
      .populate('team', 'name avatar role')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: projects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── HELPERS ────────────────────────────────────────────────────────────────
function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString('en-IN');
}

export default router;

