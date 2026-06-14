const { Activity } = require('../models');
const { successResponse } = require('../utils/helpers');
const getActivities = async (req, res, next) => {
  try {
    const activities = await Activity.findAll({
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    return successResponse(res, { activities }, 'Activities fetched.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getActivities };