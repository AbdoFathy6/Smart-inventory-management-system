import { useState, useRef } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Table,
  Nav,
  Tab,
} from "react-bootstrap";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  ShoppingCart,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
export default function Reports() {
  const [dateRange, setDateRange] = useState("30days");
  const contentRef = useRef(null);
  const salesData = [
    { month: "Jan", sales: 45000, orders: 420, profit: 12000 },
    { month: "Feb", sales: 52000, orders: 485, profit: 15000 },
    { month: "Mar", sales: 48000, orders: 450, profit: 13500 },
    { month: "Apr", sales: 61000, orders: 520, profit: 18000 },
    { month: "May", sales: 55000, orders: 495, profit: 16000 },
    { month: "Jun", sales: 67000, orders: 580, profit: 20000 },
  ];
  const categoryData = [
    { name: "Electronics", value: 45, amount: 125000 },
    { name: "Accessories", value: 30, amount: 85000 },
    { name: "Office Supplies", value: 15, amount: 42000 },
    { name: "Furniture", value: 10, amount: 28000 },
  ];
  const topProducts = [
    {
      id: 1,
      name: "Wireless Mouse",
      sales: 1250,
      revenue: 37475,
      growth: 12.5,
    },
    {
      id: 2,
      name: "USB-C Cable",
      sales: 2100,
      revenue: 27279,
      growth: 8.3
    },
    {
      id: 3,
      name: "Mechanical Keyboard",
      sales: 950,
      revenue: 85491,
      growth: 15.2,
    },
    { id: 4, name: "Laptop Stand", sales: 680, revenue: 33993, growth: -3.4 },
    { id: 5, name: "Webcam HD", sales: 560, revenue: 39194, growth: 22.1 },
  ];
  const supplierPerformance = [
    { name: "TechCorp", orders: 145, onTime: 95, rating: 4.8, spend: 125000 },
    { name: "CableCo", orders: 220, onTime: 92, rating: 4.5, spend: 85000 },
    {
      name: "OfficeSupply Inc",
      orders: 180,
      onTime: 88,
      rating: 4.3,
      spend: 95000,
    },
    { name: "AccessoryHub", orders: 95, onTime: 90, rating: 4.6, spend: 45000 },
  ];
  const inventoryData = [
    { month: "Jan", turnover: 4.2 },
    { month: "Feb", turnover: 4.5 },
    { month: "Mar", turnover: 4.1 },
    { month: "Apr", turnover: 4.8 },
    { month: "May", turnover: 4.6 },
    { month: "Jun", turnover: 5.1 },
  ];
  const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"];
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(value);
  };
  const formatNumber = (value) => {
    return new Intl.NumberFormat("en-US").format(value);
  };
  const getRankBadgeClass = (index) => {
    if (index === 0) return "bg-warning text-dark";
    if (index === 1) return "bg-secondary";
    if (index === 2) return "bg-danger bg-opacity-50";
    return "bg-light text-dark";
  };
  const exportToPDF = () => {
    if (!contentRef.current) {
      alert("Error: Content area not found!");
      return;
    }
    const exportBtn = document.querySelector('button[onclick*="export"]');
    if (exportBtn) exportBtn.style.visibility = "hidden";
    html2canvas(contentRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    })
    .then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.setFontSize(8);
      pdf.setTextColor(150);
      pdf.text(`Generated: ${new Date().toLocaleString("ar-EG")}`, 10, pdfHeight - 5);
      pdf.save(`inventory-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    })
    .catch((error) => {
      console.error("Export error:", error);
      alert("Failed to export PDF. Check console for details.");
    })
    .finally(() => {
      if (exportBtn) exportBtn.style.visibility = "visible";
    });
  };
  return (
    <Container fluid className="p-4" ref={contentRef}>
      {}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Reports & Analytics</h1>
          <p className="text-muted">
            Comprehensive insights into your business performance
          </p>
        </div>
        <div className="d-flex gap-2">
          <Form.Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            style={{ width: "160px" }}
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
            <option value="year">This year</option>
          </Form.Select>
          <Button variant="outline-primary" onClick={exportToPDF}>
  <Download size={18} className="me-2" />
  Export PDF
</Button>
        </div>
      </div>
      {}
      <Row className="mb-4">
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div className="small text-muted">Total Revenue</div>
                <DollarSign size={16} className="text-success" />
              </div>
              <h3 className="mb-2">$328,000</h3>
              <div className="d-flex align-items-center small text-success">
                <ArrowUpRight size={14} className="me-1" />
                <span className="fw-medium">12.5%</span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div className="small text-muted">Total Orders</div>
                <ShoppingCart size={16} className="text-primary" />
              </div>
              <h3 className="mb-2">2,950</h3>
              <div className="d-flex align-items-center small text-success">
                <ArrowUpRight size={14} className="me-1" />
                <span className="fw-medium">8.2%</span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-sm-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div className="small text-muted">Avg Order Value</div>
                <TrendingUp size={16} style={{ color: "#8b5cf6" }} />
              </div>
              <h3 className="mb-2">$111.19</h3>
              <div className="d-flex align-items-center small text-success">
                <ArrowUpRight size={14} className="me-1" />
                <span className="fw-medium">4.1%</span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div className="small text-muted">Profit Margin</div>
                <Package size={16} className="text-warning" />
              </div>
              <h3 className="mb-2">28.5%</h3>
              <div className="d-flex align-items-center small text-danger">
                <ArrowDownRight size={14} className="me-1" />
                <span className="fw-medium">2.3%</span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      {}
      <Tab.Container defaultActiveKey="sales">
        <Card className="rounded-4 border-0 shadow-sm ">
          <Card.Header>
            <Nav variant="tabs">
              <Nav.Item>
                <Nav.Link eventKey="sales">Sales</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="products">Products</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="inventory">Inventory</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="suppliers">Suppliers</Nav.Link>
              </Nav.Item>
            </Nav>
          </Card.Header>
          <Card.Body>
            <Tab.Content>
              {}
              <Tab.Pane eventKey="sales">
                <Row className="mb-4">
                  <Col lg={6} className="mb-4 mb-lg-0">
                    <Card>
                      <Card.Header>
                        <Card.Title className="h6 mb-1">Sales Trend</Card.Title>
                        <small className="text-muted">
                          Monthly sales performance overview
                        </small>
                      </Card.Header>
                      <Card.Body>
                        <ResponsiveContainer width="100%" height={300}>
                          <AreaChart data={salesData}>
                            <defs>
                              <linearGradient
                                id="colorSales"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="5%"
                                  stopColor="#3b82f6"
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="95%"
                                  stopColor="#3b82f6"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#e2e8f0"
                            />
                            <XAxis
                              dataKey="month"
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <YAxis stroke="#64748b" fontSize={12} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#fff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                              }}
                              formatter={(value) =>
                                formatCurrency(Number(value))
                              }
                            />
                            <Area
                              type="monotone"
                              dataKey="sales"
                              stroke="#3b82f6"
                              strokeWidth={2}
                              fill="url(#colorSales)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col lg={6}>
                    <Card>
                      <Card.Header>
                        <Card.Title className="h6 mb-1">
                          Category Distribution
                        </Card.Title>
                        <small className="text-muted">
                          Sales by product category
                        </small>
                      </Card.Header>
                      <Card.Body>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={categoryData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) =>
                                `${name}: ${(percent * 100).toFixed(0)}%`
                              }
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {categoryData.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={COLORS[index % COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => `${value}%`} />
                          </PieChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
                <Card className="rounded-4 border-0 shadow-sm ">
                  <Card.Header>
                    <Card.Title className="h6 mb-1">
                      Revenue vs Profit
                    </Card.Title>
                    <small className="text-muted">
                      Monthly comparison of revenue and profit
                    </small>
                  </Card.Header>
                  <Card.Body>
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={salesData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                          }}
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                        <Legend />
                        <Bar
                          dataKey="sales"
                          fill="#3b82f6"
                          name="Revenue"
                          radius={[8, 8, 0, 0]}
                        />
                        <Bar
                          dataKey="profit"
                          fill="#10b981"
                          name="Profit"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              {}
              <Tab.Pane eventKey="products">
                <Card className="mb-4 rounded-4 border-0 shadow-sm ">
                  <Card.Header>
                    <Card.Title className="h6 mb-1">
                      Top Performing Products
                    </Card.Title>
                    <small className="text-muted">
                      Best sellers by revenue and growth
                    </small>
                  </Card.Header>
                  <Card.Body className="p-0">
                    <div className="table-responsive">
                      <Table hover className="mb-0">
                        <thead>
                          <tr>
                            <th>Rank</th>
                            <th>Product</th>
                            <th className="text-end">Units Sold</th>
                            <th className="text-end">Revenue</th>
                            <th className="text-end">Growth</th>
                          </tr>
                        </thead>
                        <tbody>
                          {topProducts.map((product, index) => (
                            <tr key={product.id}>
                              <td>
                                <Badge
                                  bg=""
                                  className={getRankBadgeClass(index)}
                                >
                                  #{index + 1}
                                </Badge>
                              </td>
                              <td className="fw-medium">{product.name}</td>
                              <td className="text-end">
                                {formatNumber(product.sales)}
                              </td>
                              <td className="text-end fw-medium">
                                {formatCurrency(product.revenue)}
                              </td>
                              <td className="text-end">
                                <div
                                  className={`d-flex align-items-center justify-content-end gap-1 ${
                                    product.growth >= 0
                                      ? "text-success"
                                      : "text-danger"
                                  }`}
                                >
                                  {product.growth >= 0 ? (
                                    <TrendingUp size={16} />
                                  ) : (
                                    <TrendingDown size={16} />
                                  )}
                                  <span className="fw-medium">
                                    {Math.abs(product.growth)}%
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
                <Row>
                  <Col lg={6} className="mb-4 mb-lg-0">
                    <Card>
                      <Card.Header>
                        <Card.Title className="h6 mb-1">
                          Product Performance
                        </Card.Title>
                        <small className="text-muted">
                          Sales comparison by product
                        </small>
                      </Card.Header>
                      <Card.Body>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={topProducts} layout="vertical">
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#e2e8f0"
                            />
                            <XAxis
                              type="number"
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <YAxis
                              dataKey="name"
                              type="category"
                              width={120}
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#fff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                              }}
                              formatter={(value) => formatNumber(Number(value))}
                            />
                            <Bar
                              dataKey="sales"
                              fill="#8b5cf6"
                              radius={[0, 8, 8, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col lg={6}>
                    <Card>
                      <Card.Header>
                        <Card.Title className="h6 mb-1">
                          Revenue by Product
                        </Card.Title>
                        <small className="text-muted">
                          Total revenue contribution
                        </small>
                      </Card.Header>
                      <Card.Body>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={topProducts} layout="vertical">
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#e2e8f0"
                            />
                            <XAxis
                              type="number"
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <YAxis
                              dataKey="name"
                              type="category"
                              width={120}
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#fff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                              }}
                              formatter={(value) =>
                                formatCurrency(Number(value))
                              }
                            />
                            <Bar
                              dataKey="revenue"
                              fill="#3b82f6"
                              radius={[0, 8, 8, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Tab.Pane>
              {}
              <Tab.Pane eventKey="inventory">
                <Card className="mb-4">
                  <Card.Header>
                    <Card.Title className="h6 mb-1">
                      Inventory Turnover Rate
                    </Card.Title>
                    <small className="text-muted">
                      Monthly inventory efficiency metrics
                    </small>
                  </Card.Header>
                  <Card.Body>
                    <ResponsiveContainer width="100%" height={350}>
                      <LineChart data={inventoryData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="turnover"
                          stroke="#10b981"
                          strokeWidth={3}
                          dot={{ r: 6 }}
                          name="Turnover Rate"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card.Body>
                </Card>
                <Row>
                  <Col md={4} className="mb-3 mb-md-0">
                    <Card>
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="small text-muted">Avg Turnover</div>
                          <Package size={16} className="text-success" />
                        </div>
                        <h3 className="mb-1">4.6x</h3>
                        <small className="text-muted">Per month</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={4} className="mb-3 mb-md-0">
                    <Card>
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="small text-muted">Days to Sell</div>
                          <Calendar size={16} className="text-primary" />
                        </div>
                        <h3 className="mb-1">6.5</h3>
                        <small className="text-muted">Average days</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={4}>
                    <Card>
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="small text-muted">
                            Stock Efficiency
                          </div>
                          <TrendingUp size={16} style={{ color: "#8b5cf6" }} />
                        </div>
                        <h3 className="mb-1">94%</h3>
                        <small className="text-muted">Utilization rate</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Tab.Pane>
              {}
              <Tab.Pane eventKey="suppliers">
                <Card className="mb-4">
                  <Card.Header>
                    <Card.Title className="h6 mb-1">
                      Supplier Performance
                    </Card.Title>
                    <small className="text-muted">
                      Key metrics for supplier evaluation
                    </small>
                  </Card.Header>
                  <Card.Body className="p-0">
                    <div className="table-responsive">
                      <Table hover className="mb-0">
                        <thead>
                          <tr>
                            <th>Supplier</th>
                            <th className="text-end">Orders</th>
                            <th className="text-end">On-Time %</th>
                            <th className="text-end">Rating</th>
                            <th className="text-end">Total Spend</th>
                          </tr>
                        </thead>
                        <tbody>
                          {supplierPerformance.map((supplier) => (
                            <tr key={supplier.name}>
                              <td className="fw-medium">{supplier.name}</td>
                              <td className="text-end">
                                {formatNumber(supplier.orders)}
                              </td>
                              <td className="text-end">
                                <Badge
                                  bg={
                                    supplier.onTime >= 95
                                      ? "success"
                                      : supplier.onTime >= 90
                                      ? "warning"
                                      : "danger"
                                  }
                                >
                                  {supplier.onTime}%
                                </Badge>
                              </td>
                              <td className="text-end">
                                <div className="d-flex align-items-center justify-content-end gap-1">
                                  <span className="text-warning">★</span>
                                  <span className="fw-medium">
                                    {supplier.rating}
                                  </span>
                                </div>
                              </td>
                              <td className="text-end fw-medium">
                                {formatCurrency(supplier.spend)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
                <Row>
                  <Col lg={6} className="mb-4 mb-lg-0">
                    <Card>
                      <Card.Header>
                        <Card.Title className="h6 mb-1">
                          Order Volume by Supplier
                        </Card.Title>
                        <small className="text-muted">
                          Total orders placed
                        </small>
                      </Card.Header>
                      <Card.Body>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={supplierPerformance}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#e2e8f0"
                            />
                            <XAxis
                              dataKey="name"
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <YAxis stroke="#64748b" fontSize={12} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#fff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                              }}
                            />
                            <Bar
                              dataKey="orders"
                              fill="#3b82f6"
                              radius={[8, 8, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col lg={6}>
                    <Card>
                      <Card.Header>
                        <Card.Title className="h6 mb-1">
                          Spending by Supplier
                        </Card.Title>
                        <small className="text-muted">Total amount spent</small>
                      </Card.Header>
                      <Card.Body>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={supplierPerformance}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#e2e8f0"
                            />
                            <XAxis
                              dataKey="name"
                              stroke="#64748b"
                              fontSize={12}
                            />
                            <YAxis stroke="#64748b" fontSize={12} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#fff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                              }}
                              formatter={(value) =>
                                formatCurrency(Number(value))
                              }
                            />
                            <Bar
                              dataKey="spend"
                              fill="#10b981"
                              radius={[8, 8, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Tab.Pane>
            </Tab.Content>
          </Card.Body>
        </Card>
      </Tab.Container>
    </Container>
  );
}