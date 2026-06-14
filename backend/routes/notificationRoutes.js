const express = require('express');
const router = express.Router();
const { getLowStockNotifications, sendLowStockEmail } = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');
router.use(authMiddleware);
router.get('/', getLowStockNotifications);
router.post('/send-email', sendLowStockEmail);
module.exports = router;