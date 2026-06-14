const { Activity } = require('../models');
async function logActivity({ type, action, description, entityType, entityId, entityName, performedBy }) {
  try {
    await Activity.create({ type, action, description, entityType, entityId, entityName, performedBy });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}
module.exports = { logActivity };