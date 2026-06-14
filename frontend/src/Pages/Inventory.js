import { useMemo, useState, useEffect } from "react";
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
  Modal,
} from "react-bootstrap";
import {
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  QrCode,
} from "lucide-react";
import { getInventory, updateStock, lookupProductBySku } from "../services/api";
import { useLocation } from "react-router-dom";
export default function Inventory() {
  const location = useLocation();
  const skuFromQuery = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("sku") || "";
  }, [location.search]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState(skuFromQuery);
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [adjustmentModal, setAdjustmentModal] = useState({
    open: false,
    type: "in",
    productId: null,
  });
  const [adjustQty, setAdjustQty] = useState(1);
  const [note, setNote] = useState("");
  const [stockMovements, setStockMovements] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [scannerSku, setScannerSku] = useState("");
  const [scannerError, setScannerError] = useState("");
  const itemsPerPage = 8;
  useEffect(() => {
    getInventory()
      .then((res) => setProducts(res.data.data))
      .catch((err) => console.error("Inventory fetch error:", err));
  }, []);
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.category || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  const getStatusBadge = (status) => {
    const variants = {
      active: "success",
      low_stock: "warning",
      out_of_stock: "danger",
      discontinued: "secondary",
    };
    return variants[status] || "secondary";
  };
  const selectedProduct = useMemo(
    () => products.find((p) => p._id === adjustmentModal.productId || p.id === adjustmentModal.productId),
    [products, adjustmentModal.productId]
  );
  const openAdjustment = (type, productId) => {
    setAdjustmentModal({ open: true, type, productId });
    setAdjustQty(1);
    setNote("");
  };
  const closeAdjustment = () => {
    setAdjustmentModal({ open: false, type: "in", productId: null });
    setAdjustQty(1);
    setNote("");
  };
  const applyStockAdjustment = async () => {
    if (!selectedProduct || adjustQty <= 0) return;
    const id = selectedProduct._id || selectedProduct.id;
    try {
      await updateStock(id, {
        type: adjustmentModal.type,
        quantity: Number(adjustQty),
        note: note.trim() || undefined,
      });
      const res = await getInventory();
      setProducts(res.data.data);
      const movementEntry = {
        id: Date.now(),
        productName: selectedProduct.name,
        sku: selectedProduct.sku,
        type: adjustmentModal.type === "in" ? "Stock In" : "Stock Out",
        quantity: Number(adjustQty),
        note: note.trim() || "-",
        at: new Date().toLocaleString(),
      };
      setStockMovements((prev) => [movementEntry, ...prev].slice(0, 10));
    } catch (err) {
      console.error("Stock update error:", err);
    }
    closeAdjustment();
  };
  return (
    <Container fluid className="p-4">
      {}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h1 className="h2 mb-1">Inventory Management</h1>
            <p className="text-muted">
              Manage stock quantities and movements (stock in, stock out, counting, tracking)
            </p>
          </div>
          <Button variant="outline-dark" size="sm" className="rounded-pill" onClick={() => setShowScanner(true)}>
            <QrCode size={16} className="me-1" /> Scan QR
          </Button>
        </div>
        {skuFromQuery && (
          <div className="small">
            <Badge bg="info" className="me-2">SKU Filter: {skuFromQuery}</Badge>
            <Button
              size="sm"
              variant="outline-secondary"
              onClick={() => setSearchTerm("")}
            >
              Clear Filter
            </Button>
          </div>
        )}
      </div>
      {}
      <Card className="mb-4 border-0 shadow-sm rounded-4">
        <Card.Body>
          <Row className="g-3">
            <Col xs={12} md={6} lg={5}>
              <InputGroup>
                <InputGroup.Text className="bg-white">
                  <Search size={18} className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search products by name, SKU, or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col xs={12} sm={6} md={3} lg={3}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </Form.Select>
            </Col>
            <Col xs={12} sm={6} md={3} lg={4} className="d-flex justify-content-md-end">
              <div className="text-muted small d-flex align-items-center">
                Example: Received 50 pieces, sold 10 pieces, completed a stock count
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      {}
      <Modal
        show={adjustmentModal.open}
        onHide={closeAdjustment}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {adjustmentModal.type === "in" ? "Stock In" : "Stock Out"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-1 fw-semibold">{selectedProduct?.name}</p>
          <p className="text-muted small mb-3">
            SKU: {selectedProduct?.sku} | Current Qty: {selectedProduct?.quantity}
          </p>
          <Form.Group className="mb-3">
            <Form.Label>Quantity</Form.Label>
            <Form.Control
              type="number"
              min={1}
              value={adjustQty}
              onChange={(e) => setAdjustQty(Number(e.target.value))}
            />
          </Form.Group>
          <Form.Group>
            <Form.Label>Note (optional)</Form.Label>
            <Form.Control
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Reason for movement"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeAdjustment}>
            Cancel
          </Button>
          <Button variant="primary" onClick={applyStockAdjustment}>
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Modal show={showScanner} onHide={() => { setShowScanner(false); setScannerSku(""); setScannerError(""); }} centered>
        <Modal.Header closeButton>
          <Modal.Title>Scan QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small">Enter or scan SKU to find product and adjust stock.</p>
          <InputGroup className="mb-3">
            <Form.Control
              type="text"
              placeholder="Enter SKU (e.g. SKU-001)"
              value={scannerSku}
              onChange={(e) => { setScannerSku(e.target.value); setScannerError(""); }}
              onKeyDown={async (e) => {
                if (e.key !== "Enter" || !scannerSku.trim()) return;
                try {
                  const res = await lookupProductBySku(scannerSku.trim());
                  const found = res.data.data.product;
                  const match = products.find((p) => p.sku === found.sku);
                  if (match) {
                    setShowScanner(false);
                    setScannerSku("");
                    openAdjustment("in", match._id || match.id);
                  } else {
                    setScannerError("Product found but not in inventory list.");
                  }
                } catch {
                  setScannerError("Product not found.");
                }
              }}
            />
            <Button variant="primary" onClick={async () => {
              if (!scannerSku.trim()) return;
              try {
                const res = await lookupProductBySku(scannerSku.trim());
                const found = res.data.data.product;
                const match = products.find((p) => p.sku === found.sku);
                if (match) {
                  setShowScanner(false);
                  setScannerSku("");
                  openAdjustment("in", match._id || match.id);
                } else {
                  setScannerError("Product found but not in inventory list.");
                }
              } catch {
                setScannerError("Product not found.");
              }
            }}>Search</Button>
          </InputGroup>
          {scannerError && <p className="text-danger small mb-0">{scannerError}</p>}
        </Modal.Body>
      </Modal>
      {}
      <Card className="  rounded-4 border-0 shadow-sm  overflow-hidden">
        <Card.Body className="p-0  ">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th className="text-end">Stock Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((product) => (
                  <tr key={product._id || product.id}>
                    <td className="fw-medium">{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>  {product.quantity ?? product.stock ?? product.qty ?? 0}
</td>
                    <td>
                      <Badge bg={getStatusBadge(product.status)}>
                        {product.status}
                      </Badge>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => openAdjustment("in", product._id || product.id)}
                        >
                          <ArrowDownToLine size={14} className="me-1" />
                          In
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => openAdjustment("out", product._id || product.id)}
                        >
                          <ArrowUpFromLine size={14} className="me-1" />
                          Out
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {}
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center px-4 py-3 border-top">
            <p className="text-muted small mb-3 mb-sm-0">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, filteredProducts.length)} of{" "}
              {filteredProducts.length} results
            </p>
            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="text-muted small">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="mt-4 rounded-4 border-0 shadow-sm overflow-hidden">
        <Card.Header className="bg-white">
          <h6 className="mb-0">Latest Stock Movements</h6>
        </Card.Header>
        <Card.Body className="p-0">
          <Table hover className="mb-0">
            <thead>
              <tr>
                <th>Time</th>
                <th>Product</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {stockMovements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-3">
                    No stock movement yet
                  </td>
                </tr>
              ) : (
                stockMovements.map((row) => (
                  <tr key={row.id}>
                    <td>{row.at}</td>
                    <td>
                      {row.productName}
                      <div className="small text-muted">{row.sku}</div>
                    </td>
                    <td>
                      <Badge bg={row.type === "Stock In" ? "success" : "danger"}>
                        {row.type}
                      </Badge>
                    </td>
                    <td>{row.quantity}</td>
                    <td>{row.note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}