const express = require('express');
const router = express.Router();
const { getActivities } = require('../controllers/activityController');
const authMiddleware = require('../middleware/auth');
router.get('/', authMiddleware, getActivities);
module.exports = router;