const { Op, fn, col, literal } = require('sequelize');

const { Product, Order, OrderTimeline, Supplier, Employee } = require('../models');

const { successResponse } = require('../utils/helpers');

const getDashboard = async (req, res, next) => {

  try {

    const totalProducts = await Product.count();

    const totalOrders = await Order.count();

    const revenueResult = await Order.sum('amount', {

      where: { status: 'Completed' },

    });

    const totalRevenue = revenueResult || 0;

    const lowStockCount = await Product.count({

      where: { status: 'low_stock' },

    });

    const outOfStockCount = await Product.count({

      where: { status: 'out_of_stock' },

    });

    const allProducts = await Product.findAll({ attributes: ['price', 'stock'] });
    const totalValue = allProducts.reduce((sum, p) => sum + Number(p.price) * p.stock, 0);
    const totalSuppliers = await Supplier.count();
    const totalEmployees = await Employee.count();
    const topSellingProducts = await Product.findAll({
      attributes: ['id', 'name', 'sku', 'category', 'sales', 'stock', 'status', 'price'],
      order: [['sales', 'DESC']],
      limit: 5,
    });
    const recentOrders = await Order.findAll({
      include: [{ model: OrderTimeline, as: 'timeline' }],
      order: [['date', 'DESC']],
      limit: 5,
    });
    const statusCounts = await Order.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
    });
    const ordersByStatus = {};

    statusCounts.forEach((s) => {

      ordersByStatus[s.status] = parseInt(s.dataValues.count);

    });

    const monthlyOrders = await Order.findAll({

      attributes: [
        [fn('DATE_FORMAT', col('date'), '%Y-%m'), 'month'],
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM', col('amount')), 'revenue'],
      ],
      group: [fn('DATE_FORMAT', col('date'), '%Y-%m')],
      order: [[fn('DATE_FORMAT', col('date'), '%Y-%m'), 'ASC']],
      limit: 12,
    });

    return successResponse(res, {
      totalProducts,
      totalRevenue,
      totalOrders,
      lowStockCount,
      outOfStockCount,
      totalValue,
      totalSuppliers,
      totalEmployees,
      topSellingProducts,
      recentOrders,
      ordersByStatus,
      monthlyOrders,

    }, 'Dashboard data fetched.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getDashboard };