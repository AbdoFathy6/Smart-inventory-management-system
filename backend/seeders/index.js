require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Supplier, Product, Employee, Order, OrderTimeline } = require('../models');
const suppliersData = [
  { id: 1, name: 'Ahmed Khaled',  email: 'ahmedkhaled@gmail.com',  phone: '+20 1091723461', location: 'Cairo, Egypt', productsCount: 145, status: 'Active',   rating: 5.0 },
  { id: 2, name: 'Mohamed Ali',   email: 'mohamedali@gmail.com',   phone: '+20 1091723462', location: 'Cairo, Egypt', productsCount: 89,  status: 'Active',   rating: 4.6 },
  { id: 3, name: 'Ahmed Mostafa', email: 'ahmedmostafa@gmail.com', phone: '+20 1091723463', location: 'Cairo, Egypt', productsCount: 56,  status: 'Active',   rating: 4.9 },
  { id: 4, name: 'Ayman Ahmed',   email: 'aymanahmed@gmail.com',   phone: '+20 1091723464', location: 'Cairo, Egypt', productsCount: 34,  status: 'Pending',  rating: 4.5 },
  { id: 5, name: 'Mohamed Adel',  email: 'mohamedadel@gmail.com',  phone: '+20 1091723465', location: 'Cairo, Egypt', productsCount: 67,  status: 'Active',   rating: 4.7 },
  { id: 6, name: 'Ahmed Mostafa2',email: 'ahmedmostafa2@gmail.com',phone: '+20 1091723466', location: 'Cairo, Egypt', productsCount: 23,  status: 'Inactive', rating: 4.3 },
];
const supplierNameToId = {
  'Ahmed Khaled':  1,
  'Mohamed Ali':   2,
  'Ahmed Mostafa': 3,
  'Ayman Ahmed':   4,
  'Mohamed Adel':  5,
};
const productsData = [
  { id: 1,  name: 'Wireless Mouse',    sku: 'SKU-001', category: 'Electronics', price: 29.99,  cost: 15.0,  stock: 145, minStock: 50, supplier: 'Ahmed Khaled',  status: 'active',       rating: 4.5, sales: 1250 },
  { id: 2,  name: 'USB-C Cable',       sku: 'SKU-002', category: 'Accessories', price: 12.99,  cost: 5.0,   stock: 8,   minStock: 20, supplier: 'Mohamed Ali',   status: 'low_stock',    rating: 4.2, sales: 2100 },
  { id: 3,  name: 'Laptop Stand',      sku: 'SKU-003', category: 'Furniture',   price: 45.0,   cost: 22.5,  stock: 89,  minStock: 30, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.7, sales: 680  },
  { id: 4,  name: 'Mechanical Keyboard',sku: 'SKU-004', category: 'Electronics', price: 119.99, cost: 60.0,  stock: 0,   minStock: 25, supplier: 'Ayman Ahmed',   status: 'out_of_stock', rating: 4.8, sales: 950  },
  { id: 5,  name: 'Desk Lamp',         sku: 'SKU-005', category: 'Furniture',   price: 34.99,  cost: 17.5,  stock: 56,  minStock: 20, supplier: 'Mohamed Adel',  status: 'active',       rating: 4.0, sales: 320  },
  { id: 6,  name: 'Webcam HD',         sku: 'SKU-006', category: 'Electronics', price: 79.99,  cost: 40.0,  stock: 12,  minStock: 15, supplier: 'Ahmed Mostafa', status: 'low_stock',    rating: 4.3, sales: 560  },
  { id: 7,  name: 'Monitor 27',        sku: 'SKU-007', category: 'Electronics', price: 299.99, cost: 150.0, stock: 23,  minStock: 10, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.6, sales: 420  },
  { id: 8,  name: 'Ergonomic Chair',   sku: 'SKU-008', category: 'Furniture',   price: 189.99, cost: 95.0,  stock: 45,  minStock: 20, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.5, sales: 380  },
  { id: 9,  name: 'Bluetooth Headset', sku: 'SKU-009', category: 'Electronics', price: 59.99,  cost: 30.0,  stock: 5,   minStock: 10, supplier: 'Ahmed Mostafa', status: 'low_stock',    rating: 4.4, sales: 290  },
  { id: 10, name: 'Power Strip',       sku: 'SKU-010', category: 'Accessories', price: 19.99,  cost: 10.0,  stock: 78,  minStock: 30, supplier: 'Mohamed Ali',   status: 'active',       rating: 4.1, sales: 870  },
  { id: 11, name: 'Laptop Sleeve',     sku: 'SKU-011', category: 'Accessories', price: 17.99,  cost: 9.0,   stock: 50,  minStock: 25, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.0, sales: 640  },
  { id: 12, name: 'Wireless Charger',  sku: 'SKU-012', category: 'Electronics', price: 24.99,  cost: 12.5,  stock: 32,  minStock: 15, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.3, sales: 530  },
  { id: 13, name: 'Desk Organizer',    sku: 'SKU-013', category: 'Furniture',   price: 15.49,  cost: 7.75,  stock: 67,  minStock: 20, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.2, sales: 410  },
  { id: 14, name: 'HDMI Cable',        sku: 'SKU-014', category: 'Accessories', price: 8.99,   cost: 4.5,   stock: 42,  minStock: 25, supplier: 'Mohamed Ali',   status: 'active',       rating: 4.0, sales: 1200 },
  { id: 15, name: 'External SSD 1TB',  sku: 'SKU-015', category: 'Electronics', price: 129.99, cost: 65.0,  stock: 18,  minStock: 10, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.7, sales: 780  },
];
const employeesData = [
  { id: 1,  name: 'Abdo Fathy',    email: 'abdofathy531@gmail.com',  phone: '+20 1091723467', position: 'Senior Developer',    department: 'Manager',     salary: 100000, joinDate: '2022-01-15', status: 'Active',   location: 'Cairo, Egypt',       employeeId: 'EMP-001' },
  { id: 2,  name: 'Hana Fathy',    email: 'hanafathy@gmail.com',     phone: '+20 1091723468', position: 'Product Manager',     department: 'Product',         salary: 105000, joinDate: '2021-06-20', status: 'Active',   location: 'San Francisco, CA',  employeeId: 'EMP-002' },
  { id: 3,  name: 'Ahmed Mohamed', email: 'ahmedmohamed@gmail.com',  phone: '+20 1091723469', position: 'UX Designer',         department: 'Design',          salary: 85000,  joinDate: '2022-03-10', status: 'Active',   location: 'Austin, TX',         employeeId: 'EMP-003' },
  { id: 4,  name: 'Ayman Ahmed',   email: 'aymanahmed@gmail.com',    phone: '+20 1091723470', position: 'Marketing Manager',   department: 'Marketing',       salary: 92000,  joinDate: '2021-09-05', status: 'Active',   location: 'Boston, MA',         employeeId: 'EMP-004' },
  { id: 5,  name: 'Mohamed Adel',  email: 'mohamedadel@gmail.com',   phone: '+20 1091723471', position: 'Sales Representative',department: 'Sales',           salary: 75000,  joinDate: '2023-02-14', status: 'Active',   location: 'Chicago, IL',        employeeId: 'EMP-005' },
  { id: 6,  name: 'Sara Fathy',    email: 'sarafathy@gmail.com',     phone: '+20 1091723472', position: 'HR Manager',          department: 'Human Resources', salary: 88000,  joinDate: '2020-11-30', status: 'Active',   location: 'Seattle, WA',        employeeId: 'EMP-006' },
  { id: 7,  name: 'Ahmed Mostafa', email: 'ahmedmostafa7@gmail.com', phone: '+20 1091723473', position: 'DevOps Engineer',     department: 'Engineering',     salary: 98000,  joinDate: '2022-07-18', status: 'On Leave', location: 'Denver, CO',         employeeId: 'EMP-007' },
  { id: 8,  name: 'Yousef Mohamed',email: 'yousefmohamed@gmail.com', phone: '+20 1091723474', position: 'Financial Analyst',   department: 'Finance',         salary: 82000,  joinDate: '2021-04-22', status: 'Active',   location: 'Miami, FL',          employeeId: 'EMP-008' },
  { id: 9,  name: 'Ahmed Ali',     email: 'ahmedali@gmail.com',      phone: '+20 1091723475', position: 'Customer Support',    department: 'Support',         salary: 55000,  joinDate: '2023-05-10', status: 'Active',   location: 'Los Angeles, CA',    employeeId: 'EMP-009' },
  { id: 10, name: 'Mohamed Ali',   email: 'mohamedaliqaengineer@gmail.com',phone: '+20 1091723476', position: 'QA Engineer',  department: 'Engineering',     salary: 78000,  joinDate: '2022-10-05', status: 'Inactive', location: 'Portland, OR',       employeeId: 'EMP-010' },
];
const ordersData = [
  {
    id: 1, orderNo: 'ORD-2024-001', customer: 'Ahmed Khaled',  date: '2024-01-15', amount: 2450.00, itemCount: 8,  paymentMethod: 'Cash', status: 'Completed', notes: 'Deliver between 10:00 AM and 4:00 PM. Call customer before arrival.', processedBy: 'Abdo Fathy',
    timeline: [
      { label: 'Order placed',        at: '2024-01-15 09:15:00' },
      { label: 'Payment confirmed',   at: '2024-01-15 09:20:00' },
      { label: 'Packed by warehouse', at: '2024-01-15 11:10:00' },
      { label: 'Ready for dispatch',  at: '2024-01-15 13:00:00' },
    ],
  },
  { id: 2, orderNo: 'ORD-2024-002', customer: 'Mohamed Ali',   date: '2024-01-16', amount: 1890.50, itemCount: 5,  paymentMethod: null,   status: 'Processing', notes: null, processedBy: null, timeline: [] },
  { id: 3, orderNo: 'ORD-2024-003', customer: 'Ahmed Mostafa', date: '2024-01-16', amount: 3200.00, itemCount: 12, paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },
  { id: 4, orderNo: 'ORD-2024-004', customer: 'Ayman Ahmed',   date: '2024-01-17', amount: 980.25,  itemCount: 3,  paymentMethod: null,   status: 'Pending',    notes: null, processedBy: null, timeline: [] },
  { id: 5, orderNo: 'ORD-2024-005', customer: 'Mohamed Adel',  date: '2024-01-17', amount: 4567.80, itemCount: 15, paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },
  { id: 6, orderNo: 'ORD-2024-006', customer: 'Ahmed Mostafa', date: '2024-01-18', amount: 1234.50, itemCount: 6,  paymentMethod: null,   status: 'Processing', notes: null, processedBy: null, timeline: [] },
  { id: 7, orderNo: 'ORD-2024-007', customer: 'Yousef Mohamed',date: '2024-01-18', amount: 2890.00, itemCount: 9,  paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },
  { id: 8, orderNo: 'ORD-2024-008', customer: 'Ahmed Ali',     date: '2024-01-19', amount: 3456.75, itemCount: 11, paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },
];
async function seed() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Connection established.');
    console.log('Syncing database schema...');
    await sequelize.sync({ force: true });
    console.log('Schema synced.');
    console.log('Seeding suppliers...');
    await Supplier.bulkCreate(suppliersData);
    console.log('Seeding products...');
    const productsToInsert = productsData.map(({ supplier, ...p }) => ({
      ...p,
      supplierId: supplierNameToId[supplier] || null,
    }));
    await Product.bulkCreate(productsToInsert);
    console.log('Seeding employees...');
    await Employee.bulkCreate(employeesData);
    console.log('Seeding users...');
    const hashedPassword = await bcrypt.hash('password123', 12);
    await User.create({
      id: 1,
      firstName: 'Abdo',
      lastName: 'Fathy',
      email: 'abdofathy531@gmail.com',
      password: hashedPassword,
      phone: '+20 1091723461',
      jobTitle: 'Manager',
      department: 'Management',
      bio: 'Experienced system administrator with 5+ years in enterprise IT management.',
      companyName: 'Tech Solutions Inc.',
      industry: 'Technology',
      city: 'cairo',
      country: 'Egypt',
    });
    console.log('Seeding orders...');
    for (const { timeline, ...orderData } of ordersData) {
      const order = await Order.create(orderData);
      if (timeline && timeline.length > 0) {
        const events = timeline.map((t) => ({ ...t, orderId: order.id }));
        await OrderTimeline.bulkCreate(events);
      }
    }
    console.log('\n✓ Database seeded successfully!');
    console.log('  Default login:');
    console.log('    Email:    abdofathy531@gmail.com');
    console.log('    Password: password123');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}
seed();