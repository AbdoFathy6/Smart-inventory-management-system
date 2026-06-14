import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Table,
  InputGroup,
  Offcanvas,
} from "react-bootstrap";
import {
  Search,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  ArrowUp,
} from "lucide-react";
import { getSales } from "../services/api";
export default function Sales() {
  const [searchTerm, setSearchTerm] = useState("");
  const [mockSales, setMockSales] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  useEffect(() => {
    getSales()
      .then((res) => setMockSales((res.data.data || []).map((s) => ({ ...s, amount: Number(s.amount) }))))
      .catch((err) => console.error("Sales fetch error:", err));
  }, []);
  const filteredSales = mockSales.filter(
    (sale) =>
      (sale.orderNo || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.customer || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
  const getStatusBadge = (status) => {
    const variants = {
      Completed: "success",
      Processing: "primary",
      Pending: "warning",
    };
    return variants[status] || "secondary";
  };
  const totalSales = mockSales.reduce((sum, sale) => sum + (sale.amount || 0), 0);
  const completedOrders = mockSales.filter(
    (s) => s.status === "Completed"
  ).length;
  const avgOrderValue = mockSales.length ? totalSales / mockSales.length : 0;
  const formatCurrency = (value) =>
    `$${Number(value || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const buildOrderDetails = (sale) => {
    const shippingFee = sale.shippingFee ?? 25;
    const taxRate = sale.taxRate ?? 0.1;
    const subtotal = Number((sale.amount / (1 + taxRate)).toFixed(2));
    const taxes = Number((subtotal * taxRate).toFixed(2));
    const totalItems = Math.max(1, Number(sale.items) || 1);
    const unitPrice = Number((subtotal / totalItems).toFixed(2));
    const remainingQty = totalItems - 1;
    const orderItems = sale.orderItems || [
      {
        id: `${sale._id || sale.id}-1`,
        name: "Premium Product Bundle",
        quantity: Math.max(1, Math.ceil(totalItems / 2)),
        unitPrice,
        image:
          "https://images.unsplash.com/photo-1584473457409-ce338d4f5a95?auto=format&fit=crop&w=120&q=80",
      },
      {
        id: `${sale._id || sale.id}-2`,
        name: "Warehouse Essentials Pack",
        quantity: Math.max(0, remainingQty - Math.max(1, Math.ceil(totalItems / 2))),
        unitPrice,
        image:
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=120&q=80",
      },
      {
        id: `${sale._id || sale.id}-3`,
        name: "Accessories Kit",
        quantity: Math.max(0, 1),
        unitPrice,
      },
    ]
      .filter((item) => item.quantity > 0)
      .map((item) => ({
        ...item,
        total: Number((item.quantity * item.unitPrice).toFixed(2)),
      }));
    return {
      ...sale,
      orderDateTime: sale.orderDateTime || `${sale.date}T10:30:00`,
      paymentMethod: sale.paymentMethod || "Card",
      customerDetails: sale.customerDetails || {
        name: sale.customer,
        phone: "+1 (555) 000-0000",
        address: "742 Evergreen Ave, Springfield, IL",
        email: `${(sale.customer || "").toLowerCase().replace(/\s+/g, ".")}@example.com`,
      },
      orderItems,
      financials: {
        subtotal,
        taxes,
        shipping: shippingFee,
        total: Number((subtotal + taxes + shippingFee).toFixed(2)),
      },
      notes:
        sale.notes ||
        "Deliver between 10:00 AM and 4:00 PM. Call customer before arrival.",
      timeline: sale.timeline || [
        { label: "Order placed", at: `${sale.date} 09:15` },
        { label: "Payment confirmed", at: `${sale.date} 09:20` },
        { label: "Packed by warehouse", at: `${sale.date} 11:10` },
        { label: "Ready for dispatch", at: `${sale.date} 13:00` },
      ],
      processedBy: sale.processedBy || "Ava Johnson",
    };
  };
  const handleViewDetails = (sale) => {
    setSelectedOrder(buildOrderDetails(sale));
    setIsDrawerOpen(true);
  };
  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedOrder(null);
  };
  const handlePrintOrder = () => {
    if (!selectedOrder) return;
    const invoiceRows = selectedOrder.orderItems
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border:1px solid #ddd;">${item.name}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${formatCurrency(item.unitPrice)}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${formatCurrency(item.total)}</td>
          </tr>`
      )
      .join("");
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${selectedOrder.orderNo}</title>
        </head>
        <body style="font-family:Arial,sans-serif;padding:24px;color:#222;">
          <h2 style="margin-bottom:6px;">Order Invoice</h2>
          <p style="margin-top:0;color:#555;">${selectedOrder.orderNo}</p>
          <hr />
          <p><strong>Customer:</strong> ${selectedOrder.customerDetails.name}</p>
          <p><strong>Phone:</strong> ${selectedOrder.customerDetails.phone}</p>
          <p><strong>Email:</strong> ${selectedOrder.customerDetails.email}</p>
          <p><strong>Address:</strong> ${selectedOrder.customerDetails.address}</p>
          <p><strong>Status:</strong> ${selectedOrder.status}</p>
          <p><strong>Payment:</strong> ${selectedOrder.paymentMethod}</p>
          <h3 style="margin-top:24px;">Products</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="padding:8px;border:1px solid #ddd;text-align:left;">Product</th>
                <th style="padding:8px;border:1px solid #ddd;">Qty</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:right;">Unit Price</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${invoiceRows}</tbody>
          </table>
          <h3 style="margin-top:24px;">Summary</h3>
          <p><strong>Subtotal:</strong> ${formatCurrency(selectedOrder.financials.subtotal)}</p>
          <p><strong>Taxes:</strong> ${formatCurrency(selectedOrder.financials.taxes)}</p>
          <p><strong>Shipping:</strong> ${formatCurrency(selectedOrder.financials.shipping)}</p>
          <p><strong>Final Total:</strong> ${formatCurrency(selectedOrder.financials.total)}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };
  return (
    <>
      <Container fluid className="p-4">
        {}
        <div className="mb-4">
          <h1 className="h2 mb-1">Sales</h1>
          <p className="text-muted">Track and manage your sales orders</p>
        </div>
        {}
        <Row className="mb-4">
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">Total Sales</p>
                  <h3 className="mb-2">
                    $
                    {totalSales.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </h3>
                  <div className="d-flex align-items-center">
                    <ArrowUp size={16} className="text-success" />
                    <span className="text-success small fw-medium ms-1">
                      +23.1%
                    </span>
                  </div>
                </div>
                <div className="bg-success bg-opacity-10 p-2 rounded">
                  <DollarSign size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Total Orders
                  </p>
                  <h3 className="mb-2">{mockSales.length}</h3>
                  <div className="d-flex align-items-center">
                    <ArrowUp size={16} className="text-success" />
                    <span className="text-success small fw-medium ms-1">
                      +15.3%
                    </span>
                  </div>
                </div>
                <div className="bg-primary bg-opacity-10 p-2 rounded">
                  <ShoppingCart size={24} className="text-primary" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-sm-0">
          <Card className="rounded-4 border-0 shadow-sm "> 
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Avg Order Value
                  </p>
                  <h3 className="mb-2">${avgOrderValue.toFixed(2)}</h3>
                  <div className="d-flex align-items-center">
                    <ArrowUp size={16} className="text-success" />
                    <span className="text-success small fw-medium ms-1">
                      +8.2%
                    </span>
                  </div>
                </div>
                <div
                  style={{ backgroundColor: "rgba(128, 0, 128, 0.1)" }}
                  className="p-2 rounded"
                >
                  <TrendingUp size={24} style={{ color: "#800080" }} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">Completed</p>
                  <h3 className="mb-2">{completedOrders}</h3>
                  <p className="text-muted small mb-0">
                    {(mockSales.length
                      ? (completedOrders / mockSales.length) * 100
                      : 0
                    ).toFixed(1)}%
                    completion rate
                  </p>
                </div>
                <div className="bg-success bg-opacity-10 p-2 rounded">
                  <ShoppingCart size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        </Row>
        {}
        <Card className="mb-4 border-0 shadow-sm ">
        <Card.Body>
          <InputGroup className="bg-muted border-right-0">
            <InputGroup.Text className="bg-white">
              <Search size={18} className="text-muted" />
            </InputGroup.Text>
            <Form.Control
                    className="text-dark border-start-0"
              type="text"
              placeholder="Search orders by order number or customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
        </Card>
        {}
        <Card className="border-0 shadow-sm ">
          <Card.Header  className=" mb-3 pt-4" style={{border:"none",backgroundColor:"#fff"}}>
            <Card.Title className="mb-0  fs-5">Recent Orders</Card.Title>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead>
                  <tr>
                    <th>Order No.</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th className="text-end ps-0">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((sale) => (
                    <tr key={sale._id || sale.id}>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>{sale.orderNo}</td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>{sale.customer}</td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                        {new Date(sale.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>{sale.items}</td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                        $
                        {(sale.amount || 0).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                        <Badge bg={getStatusBadge(sale.status)}>
                          {sale.status}
                        </Badge>
                      </td>
                      <td className="text-end " >
                        <Button
                          variant="link"
                          size="sm"
                          className="text-decoration-none text-dark"
                          onClick={() => handleViewDetails(sale)}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      </Container>
      <Offcanvas show={isDrawerOpen} onHide={handleCloseDrawer} placement="end">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Order Details</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {selectedOrder && (
            <>
              <div className="mb-3">
                <h6 className="mb-2">1) Basic Order Information</h6>
                <div className="small text-muted">Order No.</div>
                <div className="mb-2">{selectedOrder.orderNo}</div>
                <div className="small text-muted">Order Date & Time</div>
                <div className="mb-2">
                  {new Date(selectedOrder.orderDateTime).toLocaleString("en-US")}
                </div>
                <div className="small text-muted">Status</div>
                <div className="mb-2">
                  <Badge bg={getStatusBadge(selectedOrder.status)}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div className="small text-muted">Payment Method</div>
                <div>{selectedOrder.paymentMethod}</div>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">2) Customer Details</h6>
                <div><strong>{selectedOrder.customerDetails.name}</strong></div>
                <div className="small">{selectedOrder.customerDetails.phone}</div>
                <div className="small">{selectedOrder.customerDetails.address}</div>
                <div className="small">{selectedOrder.customerDetails.email}</div>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">3) Products in the Order</h6>
                <Table bordered size="sm" className="mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.orderItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                width={32}
                                height={32}
                                style={{ objectFit: "cover", borderRadius: "6px" }}
                              />
                            )}
                            <span>{item.name}</span>
                          </div>
                        </td>
                        <td>{item.quantity}</td>
                        <td>{formatCurrency(item.unitPrice)}</td>
                        <td>{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">4) Financial Summary</h6>
                <div className="d-flex justify-content-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.financials.subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Taxes</span>
                  <span>{formatCurrency(selectedOrder.financials.taxes)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Shipping</span>
                  <span>{formatCurrency(selectedOrder.financials.shipping)}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold mt-2">
                  <span>Final Total</span>
                  <span>{formatCurrency(selectedOrder.financials.total)}</span>
                </div>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">5) Additional Information</h6>
                <div className="small text-muted">Order Notes</div>
                <div className="mb-2">{selectedOrder.notes}</div>
                <div className="small text-muted">Update Timeline</div>
                <ul className="ps-3 mb-2">
                  {selectedOrder.timeline.map((step, index) => (
                    <li key={`${step.label}-${index}`} className="small">
                      {step.label} - {step.at}
                    </li>
                  ))}
                </ul>
                <div className="small text-muted">Processed By</div>
                <div>{selectedOrder.processedBy}</div>
              </div>
              <Button variant="dark" className="w-100" onClick={handlePrintOrder}>
                Print Invoice
              </Button>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}