-- =============================================
-- Project EDU - Database Schema (MySQL 8.4)
-- Warehouse & Inventory Management System
-- =============================================

CREATE DATABASE IF NOT EXISTS project_edu
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE project_edu;

-- -----------------------------------------
-- Table: users
-- -----------------------------------------
CREATE TABLE users (
  id          INT           AUTO_INCREMENT PRIMARY KEY,
  firstName   VARCHAR(100)  NOT NULL,
  lastName    VARCHAR(100)  NOT NULL,
  email       VARCHAR(255)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  phone       VARCHAR(30)   NULL,
  jobTitle    VARCHAR(150)  NULL,
  department  VARCHAR(100)  NULL,
  bio         TEXT          NULL,
  companyName VARCHAR(200)  NULL,
  industry    VARCHAR(100)  NULL,
  city        VARCHAR(100)  NULL,
  country     VARCHAR(100)  NULL,
  createdAt   DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------
-- Table: suppliers
-- -----------------------------------------
CREATE TABLE suppliers (
  id            INT             AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(200)    NOT NULL,
  email         VARCHAR(255)    NOT NULL,
  phone         VARCHAR(30)     NULL,
  location      VARCHAR(255)    NULL,
  productsCount INT             DEFAULT 0,
  status        ENUM('Active','Pending','Inactive') DEFAULT 'Active',
  rating        DECIMAL(3,1)    DEFAULT 0.0,
  createdAt     DATETIME        DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------
-- Table: products
-- -----------------------------------------
CREATE TABLE products (
  id          INT             AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200)    NOT NULL,
  sku         VARCHAR(50)     NOT NULL UNIQUE,
  category    VARCHAR(100)    NOT NULL,
  price       DECIMAL(10,2)   NOT NULL,
  cost        DECIMAL(10,2)   DEFAULT 0.0,
  stock       INT             DEFAULT 0,
  minStock    INT             DEFAULT 0,
  supplierId  INT             NULL,
  status      ENUM('active','low_stock','out_of_stock','discontinued') DEFAULT 'active',
  rating      DECIMAL(3,1)    DEFAULT 0.0,
  sales       INT             DEFAULT 0,
  createdAt   DATETIME        DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (supplierId) REFERENCES suppliers(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------
-- Table: employees
-- -----------------------------------------
CREATE TABLE employees (
  id          INT             AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200)    NOT NULL,
  email       VARCHAR(255)    NOT NULL,
  phone       VARCHAR(30)     NULL,
  position    VARCHAR(150)    NOT NULL,
  department  VARCHAR(100)    NOT NULL,
  salary      DECIMAL(12,2)   NOT NULL,
  joinDate    DATE            NOT NULL,
  status      ENUM('Active','Inactive','On Leave') DEFAULT 'Active',
  location    VARCHAR(255)    NULL,
  employeeId  VARCHAR(20)     NOT NULL UNIQUE,
  createdAt   DATETIME        DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------
-- Table: orders
-- -----------------------------------------
CREATE TABLE orders (
  id            INT             AUTO_INCREMENT PRIMARY KEY,
  orderNo       VARCHAR(50)     NOT NULL UNIQUE,
  customer      VARCHAR(200)    NOT NULL,
  date          DATE            NOT NULL,
  amount        DECIMAL(12,2)   NOT NULL,
  itemCount     INT             DEFAULT 0,
  paymentMethod VARCHAR(50)     NULL,
  status        ENUM('Completed','Processing','Pending') DEFAULT 'Pending',
  notes         TEXT            NULL,
  processedBy   VARCHAR(200)    NULL,
  createdAt     DATETIME        DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------
-- Table: order_timelines
-- -----------------------------------------
CREATE TABLE order_timelines (
  id        INT           AUTO_INCREMENT PRIMARY KEY,
  orderId   INT           NOT NULL,
  label     VARCHAR(200)  NOT NULL,
  at        DATETIME      NOT NULL,
  createdAt DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------
-- Table: activities
-- -----------------------------------------
CREATE TABLE activities (
  id          INT           AUTO_INCREMENT PRIMARY KEY,
  type        VARCHAR(50)   NOT NULL,
  action      VARCHAR(100)  NOT NULL,
  description VARCHAR(500)  NOT NULL,
  entityType  VARCHAR(50)   NOT NULL,
  entityId    INT           NULL,
  entityName  VARCHAR(200)  NULL,
  performedBy VARCHAR(200)  NULL,
  createdAt   DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
