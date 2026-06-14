require('dotenv').config();

const express = require('express');

const cors = require('cors');

const sequelize = require('./config/database');
require('./models');
const authRoutes      = require('./routes/authRoutes');
const productRoutes   = require('./routes/productRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const supplierRoutes  = require('./routes/supplierRoutes');
const employeeRoutes  = require('./routes/employeeRoutes');
const salesRoutes     = require('./routes/salesRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const activityRoutes  = require('./routes/activityRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const errorHandler    = require('./middleware/errorHandler');
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));
app.use('/api/auth',      authRoutes);
app.use('/api/products',  productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/sales',     salesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/notifications', notificationRoutes);
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Warehouse API is running.', timestamp: new Date() });
});
app.use((req, res) => {

  res.status(404).json({ success: false, message: 'Route not found.', errors: [] });

});

app.use(errorHandler);
async function start() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log(`Warehouse API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Unable to start server:', err);
    process.exit(1);
  }
}
start();