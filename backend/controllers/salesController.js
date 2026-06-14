const { Op } = require('sequelize');
const { Order, OrderTimeline } = require('../models');
const { paginate, paginatedResponse, successResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');
const getOrders = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.customer) where.customer = { [Op.like]: `%${req.query.customer}%` };
    if (req.query.dateFrom) where.date = { ...where.date, [Op.gte]: req.query.dateFrom };
    if (req.query.dateTo) where.date = { ...where.date, [Op.lte]: req.query.dateTo };
    if (req.query.search) {
      where[Op.or] = [
        { orderNo: { [Op.like]: `%${req.query.search}%` } },
        { customer: { [Op.like]: `%${req.query.search}%` } },
      ];
    }
    const { rows, count } = await Order.findAndCountAll({
      where,
      include: [{ model: OrderTimeline, as: 'timeline', order: [['at', 'ASC']] }],
      limit,
      offset,
      order: [['date', 'DESC']],
    });
    return paginatedResponse(res, rows, count, page, limit, 'Orders fetched.');
  } catch (err) {
    next(err);
  }
};
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderTimeline, as: 'timeline', order: [['at', 'ASC']] }],
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });
    return successResponse(res, { order }, 'Order fetched.');
  } catch (err) {
    next(err);
  }
};
const createOrder = async (req, res, next) => {
  try {
    const { timeline, ...orderData } = req.body;
    const order = await Order.create(orderData);
    if (timeline && Array.isArray(timeline)) {
      const timelineRecords = timeline.map((t) => ({ ...t, orderId: order.id }));
      await OrderTimeline.bulkCreate(timelineRecords);
    }
    const fullOrder = await Order.findByPk(order.id, {
      include: [{ model: OrderTimeline, as: 'timeline' }],
    });
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'create', action: 'Created order', description: `Order #${fullOrder.orderNo} created for ${fullOrder.customer} - $${fullOrder.amount}`, entityType: 'order', entityId: fullOrder.id, entityName: fullOrder.orderNo, performedBy: userEmail });
    return successResponse(res, { order: fullOrder }, 'Order created.', 201);
  } catch (err) {
    next(err);
  }
};
const updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });
    const { timeline, ...orderData } = req.body;
    await order.update(orderData);
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'update', action: 'Updated order', description: `Order #${order.orderNo} updated`, entityType: 'order', entityId: order.id, entityName: order.orderNo, performedBy: userEmail });
    return successResponse(res, { order }, 'Order updated.');
  } catch (err) {
    next(err);
  }
};
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });
    const orderNo = order.orderNo;
    await OrderTimeline.destroy({ where: { orderId: order.id } });
    await order.destroy();
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'delete', action: 'Deleted order', description: `Order #${orderNo} deleted`, entityType: 'order', entityId: parseInt(req.params.id), entityName: orderNo, performedBy: userEmail });
    return successResponse(res, null, 'Order deleted.');
  } catch (err) {
    next(err);
  }
};
const addTimeline = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });
    const event = await OrderTimeline.create({ ...req.body, orderId: order.id });
    return successResponse(res, { event }, 'Timeline event added.', 201);
  } catch (err) {
    next(err);
  }
};
module.exports = { getOrders, getOrderById, createOrder, updateOrder, deleteOrder, addTimeline };