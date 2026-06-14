import { useState, useEffect, useRef } from "react";

import "../assests/Style/product.css";

import {

  Container,

  Row,

  Col,

  Card,

  Button,

  Form,

  Table,

  Modal,

  Badge,

  Dropdown,

  Nav,

  InputGroup,

  Offcanvas,

  Toast,

  ToastContainer,

  Spinner,

} from "react-bootstrap";

import {

  Search,

  Plus,

  Edit,

  Trash2,

  ShoppingBag,

  DollarSign,

  Package,

  TrendingUp,

  MoreVertical,

  Eye,

  Star,

  Camera,

} from "lucide-react";

import { getProducts, createProduct, updateProduct, deleteProduct, updateStock, lookupProductBySku } from "../services/api";

import { useNavigate } from "react-router-dom";

import { QRCodeSVG } from "qrcode.react";

import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
export default function Products() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [detailsTab, setDetailsTab] = useState("info");
  const [stockAdjustQty, setStockAdjustQty] = useState(1);
  const [productMovements, setProductMovements] = useState({});
  const [detailsForm, setDetailsForm] = useState({
    name: "",
    sku: "",
    category: "",
    supplier: "",
    price: "",
    cost: "",
    minStock: "",
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    sku: "",
    category: "",
    supplier: "",
    price: "",
    cost: "",
    stock: "",
    minStock: "",
  });
  const [addFormData, setAddFormData] = useState({
    name: "",
    sku: "",
    category: "",
    supplier: "",
    price: "",
    cost: "",
    stock: "",
    minStock: "",
  });
  const [products, setProducts] = useState([]);
  const [notification, setNotification] = useState(null);

  const [showScanner, setShowScanner] = useState(false);
  const [scanningCam, setScanningCam] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const scannerRef = useRef(null);
  const startedRef = useRef(false);
  const [scanResult, setScanResult] = useState(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [scanQty, setScanQty] = useState(1);
  const [scanLoading, setScanLoading] = useState(false);
  const [lastScanned, setLastScanned] = useState(null);
  const normalizeProduct = (p) => ({
    ...p,
    price: Number(p.price),
    cost: Number(p.cost),
    stock: Number(p.stock),
    minStock: Number(p.minStock),
  });
  const showNotification = (message, variant = "success") => {

    setNotification({ message, variant });

    setTimeout(() => setNotification(null), 4000);

  };

  const openScanner = () => {
    setShowScanner(true);
    setScanResult(null);
    setScanQty(1);
    setScanLoading(false);
    setLastScanned(null);
  };

  const startScanCam = () => {
    setScanningCam(true);
  };

  useEffect(() => {
    if (!scanningCam) return;
    const readerId = "scanner-reader";
    const codeReader = new Html5Qrcode(readerId);
    scannerRef.current = codeReader;
    codeReader.start(
      { facingMode: "environment" },
      { fps: 5 },
      (decodedText) => {
        startedRef.current = false;
        setScanningCam(false);
        try { codeReader.stop(); } catch {}
        setScanLoading(true);
        setLastScanned(decodedText);
        handleScannedSku(decodedText).finally(() => {
          setScanLoading(false);
          setShowScanner(false);
        });
      },
      () => {}
    ).then(() => {
      startedRef.current = true;
      setCameraReady(true);
    }).catch(() => {
      setScanningCam(false);
    });
    return () => {
      if (startedRef.current) {
        startedRef.current = false;
        try { codeReader.stop(); } catch {}
      }
    };
  }, [scanningCam]);

  const closeScanner = () => {
    if (startedRef.current && scannerRef.current) {
      try { scannerRef.current.stop(); } catch {}
    }
    startedRef.current = false;
    scannerRef.current = null;
    setScanningCam(false);
    setCameraReady(false);
    setShowScanner(false);
  };

  const parseScannedData = (text) => {
    try {
      const data = JSON.parse(text);
      return { sku: data.sku || "", name: data.name || "", category: data.category || "", price: String(data.price || ""), cost: String(data.cost || "0"), stock: String(data.stock || "1"), minStock: String(data.minStock || "0"), supplier: data.supplier || "" };
    } catch {}
    if (text.startsWith("http://") || text.startsWith("https://")) {
      try {
        const url = new URL(text);
        const sku = url.searchParams.get("sku") || url.pathname.split("/").filter(Boolean).pop() || text;
        return { sku, name: "", category: "", price: "", cost: "", stock: "1", minStock: "0", supplier: "" };
      } catch {}
    }
    if (text.includes("|")) {
      const parts = text.split("|").map((s) => s.trim());
      if (parts.length >= 5) return { name: parts[0], category: parts[1], price: parts[2], stock: parts[3], sku: parts[4], cost: parts[5] || "0", minStock: parts[6] || "0", supplier: parts[7] || "" };
    }
    if (/^\d{8,13}$/.test(text.replace(/\s/g, ""))) {
      return { sku: text.replace(/\s/g, ""), name: "", category: "", price: "", cost: "", stock: "1", minStock: "0", supplier: "", _isBarcode: true };
    }
    return { sku: text, name: "", category: "", price: "", cost: "", stock: "1", minStock: "0", supplier: "" };
  };

  const fetchBarcodeProduct = async (barcode) => {
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      const data = await res.json();
      if (data.status === 1) {
        const p = data.product;
        return {
          sku: barcode,
          name: p.product_name || "",
          category: (p.categories || "").split(",")[0]?.trim() || "",
          price: String(p.price || ""),
          cost: "",
          stock: "1",
          minStock: "0",
          supplier: p.brands || "",
        };
      }
    } catch {}
    return null;
  };

  const handleScannedSku = async (raw) => {
    setScanLoading(true);
    setLastScanned(raw);
    const parsed = parseScannedData(raw);
    const sku = parsed.sku;
    try {
      const res = await lookupProductBySku(sku);
      if (res.data.success) {
        setScanResult({ exists: true, product: res.data.data.product });
        setShowStockModal(true);
      } else {
        let formData = parsed;
        if (parsed._isBarcode) {
          showNotification("Searching web for product data...", "info");
          const webData = await fetchBarcodeProduct(sku);
          if (webData) formData = webData;
        }
        setAddFormData(formData);
        showNotification(`Product "${sku}" not found. Opening add form...`, "warning");
        setShowAddModal(true);
      }
    } catch {
      let formData = parsed;
      if (parsed._isBarcode) {
        showNotification("Searching web for product data...", "info");
        const webData = await fetchBarcodeProduct(sku);
        if (webData) formData = webData;
      }
      setAddFormData(formData);
      showNotification(`Product "${sku}" not found. Opening add form...`, "warning");
      setShowAddModal(true);
    }
  };

  const handleScanAddStock = async () => {
    if (!scanResult?.product || scanQty <= 0) return;
    try {
      const id = scanResult.product._id || scanResult.product.id;
      await updateStock(id, { quantity: scanQty, operation: "add" });
      const res = await getProducts();
      setProducts((res.data.data || []).map(normalizeProduct));
      setShowStockModal(false);
      setScanResult(null);
      showNotification(`Added ${scanQty} to ${scanResult.product.name}`, "success");
    } catch (err) {
      showNotification("Failed to update stock", "danger");
    }
  };

  useEffect(() => {

    getProducts()
      .then((res) => setProducts((res.data.data || []).map(normalizeProduct)))
      .catch((err) => console.error('Products fetch error:', err));
  }, []);
  const categories = ["all", "Electronics", "Accessories", "Office Supplies"];
  const supplierOptions = ["Ahmed Khaled", "Mohamed Ali", "Ahmed Mostafa ", "Ayman Ahmed", "Mohamed Adel", "Ahmed Mostafa"];
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get("tab");
  if (tabParam === "low-stock") {
    setActiveTab("low-stock");
    setStatusFilter("all");
  }
}, []);
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;
    const matchesTab =
      activeTab !== "low-stock" || (product.stock < product.minStock && product.stock > 0);
    return matchesSearch && matchesCategory && matchesStatus && matchesTab;
  });
  const calculateProfit = (price, cost) => {
    const p = Number(price), c = Number(cost);
    if (!c) return "0.0";
    return (((p - c) / c) * 100).toFixed(1);
  };
  const getStockStatus = (stock, minStock) => {
    if (stock === 0) return { label: "Out of Stock", variant: "danger" };
    if (stock < minStock) return { label: "Low Stock", variant: "warning" };
    return { label: "In Stock", variant: "success" };
  };
  const handleOpenDetails = (product) => {
    setSelectedProduct(product);
    setDetailsTab("info");
    setStockAdjustQty(1);
    setDetailsForm({
      name: product.name || "",
      sku: product.sku || "",
      category: product.category || "",
      supplier: product.supplier?.name || "",
      price: product.price ?? "",
      cost: product.cost ?? "",
      minStock: product.minStock ?? "",
    });
    setShowDetailsDrawer(true);
  };
  const handleDetailsFormChange = (e) => {
    const { name, value } = e.target;
    setDetailsForm((prev) => ({ ...prev, [name]: value }));
  };
  const handleSaveDetailsInfo = async () => {
    if (!selectedProduct) return;
    const payload = {
      name: detailsForm.name.trim(),
      sku: detailsForm.sku.trim(),
      category: detailsForm.category,
      supplier: detailsForm.supplier,
      price: Number(detailsForm.price) || 0,
      cost: Number(detailsForm.cost) || 0,
      minStock: Number(detailsForm.minStock) || 0,
    };
    try {
      const response = await updateProduct(selectedProduct._id || selectedProduct.id, payload);
      const updatedProduct = response.data.data;
      setProducts((prev) =>
        prev.map((product) =>
          product._id === updatedProduct._id || product.id === updatedProduct.id ? updatedProduct : product
        )
      );
      setSelectedProduct(updatedProduct);
    } catch (error) {
      console.error('Error updating product details:', error);
    }
  };
  const handleQuickStockMovement = async (type) => {
    if (!selectedProduct) return;
    const qty = Number(stockAdjustQty) || 0;
    if (qty <= 0) return;
    const operation = type === "in" ? "add" : "subtract";
    try {
      const response = await updateStock(selectedProduct._id || selectedProduct.id, { quantity: qty, operation });
      const updatedProduct = response.data.data;
      setProducts((prev) =>
        prev.map((product) =>
          product._id === updatedProduct._id || product.id === updatedProduct.id ? updatedProduct : product
        )
      );
      setSelectedProduct(updatedProduct);
      setProductMovements((prev) => {
        const current = prev[selectedProduct._id || selectedProduct.id] || [];
        const movement = {
          id: Date.now(),
          type: type === "in" ? "Stock In" : "Stock Out",
          qty,
          at: new Date().toLocaleString(),
        };
        return { ...prev, [selectedProduct._id || selectedProduct.id]: [movement, ...current].slice(0, 10) };
      });
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };
  const handleOpenEdit = (product) => {
    setSelectedProduct(product);
    setEditFormData({
      name: product.name || "",
      sku: product.sku || "",
      category: product.category || "",
      supplier: product.supplier?.name || "",
      price: product.price ?? "",
      cost: product.cost ?? "",
      stock: product.stock ?? "",
      minStock: product.minStock ?? "",
    });
    setShowEditModal(true);
  };
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setAddFormData((prev) => ({ ...prev, [name]: value }));
  };
  const resetAddForm = () => {
    setAddFormData({
      name: "",
      sku: "",
      category: "",
      supplier: "",
      price: "",
      cost: "",
      stock: "",
      minStock: "",
    });
  };
  const handleSaveAdd = async () => {
    if (!addFormData.name.trim() || !addFormData.sku.trim()) return;
    const payload = {
      name: addFormData.name.trim(),
      sku: addFormData.sku.trim(),
      category: addFormData.category || "Accessories",
      supplier: addFormData.supplier,
      price: Number(addFormData.price) || 0,
      cost: Number(addFormData.cost) || 0,
      stock: Number(addFormData.stock) || 0,
      minStock: Number(addFormData.minStock) || 0,
    };
    try {
      const response = await createProduct(payload);
      const newProduct = response.data.data.product;
      setProducts((prev) => [newProduct, ...prev]);
      setShowAddModal(false);
      resetAddForm();
      showNotification('Product created successfully', 'success');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to create product';
      showNotification(msg, 'danger');
    }
  };
  const handleSaveEdit = async () => {
    if (!selectedProduct) return;
    const payload = {
      name: editFormData.name.trim(),
      sku: editFormData.sku.trim(),
      category: editFormData.category,
      supplier: editFormData.supplier,
      price: Number(editFormData.price) || 0,
      cost: Number(editFormData.cost) || 0,
      stock: Number(editFormData.stock) || 0,
      minStock: Number(editFormData.minStock) || 0,
    };
    try {
      const response = await updateProduct(selectedProduct._id || selectedProduct.id, payload);
      const updatedProduct = response.data.data.product;
      setProducts((prev) =>
        prev.map((product) =>
          product._id === updatedProduct._id || product.id === updatedProduct.id ? updatedProduct : product
        )
      );
      setShowEditModal(false);
      setSelectedProduct(null);
      showNotification('Product updated successfully', 'success');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update product';
      showNotification(msg, 'danger');
    }
  };
  const handleRequestDelete = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete._id || productToDelete.id);
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== (productToDelete._id || productToDelete.id)));
      setShowDeleteModal(false);
      setProductToDelete(null);
      if (selectedProduct && (selectedProduct._id || selectedProduct.id) === (productToDelete._id || productToDelete.id)) {
        setSelectedProduct(null);
        setShowDetailsDrawer(false);
      }
      showNotification('Product deleted successfully', 'success');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to delete product';
      showNotification(msg, 'danger');
    }
  };
  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === "active").length;
  const lowStockProducts = products.filter(
    (p) => p.stock < p.minStock && p.stock > 0
  ).length;
  const outOfStockProducts = products.filter((p) => p.stock === 0).length;
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  return (
    <>
    <Container fluid className="py-4">
      {}
      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
        <Toast
          show={!!notification}
          onClose={() => setNotification(null)}
          bg={notification?.variant || "success"}
          delay={4000}
          autohide
        >
          <Toast.Header closeButton>
            <strong className="me-auto">
              {notification?.variant === "success" ? "Success" : "Notice"}
            </strong>
          </Toast.Header>
          <Toast.Body className={notification?.variant === "warning" ? "text-dark" : "text-white"}>
            {notification?.message}
          </Toast.Body>
        </Toast>
      </ToastContainer>
      {}
      <div className="mb-4">
        <h1 className="display-5 fw-bold text-dark">Products</h1>
        <p className="text-muted">
          Manage core product data (name, SKU, category, supplier, pricing)
        </p>
      </div>
      {}
      <Row className="g-3 mb-4">
        <Col xs={12} md={6} lg className="d-flex">
          <Card className="flex-fill border-0 shadow-sm  rounded-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <Card.Title className="text-muted small mb-0">
                  Total Products
                </Card.Title>
                <ShoppingBag size={16} className="text-muted" />
              </div>
              <div className="h3 fw-bold mb-0">{totalProducts}</div>
              <small className="text-muted">{activeProducts} active</small>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6} lg className="d-flex">
          <Card className="flex-fill border-0 shadow-sm rounded-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <Card.Title className="text-muted small mb-0">
                  Total Value
                </Card.Title>
                <DollarSign size={16} className="text-muted" />
              </div>
              <div className="h3 fw-bold mb-0">${totalValue.toFixed(2)}</div>
              <small className="text-muted">Current inventory</small>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6} lg className="d-flex">
          <Card className="flex-fill border-0 shadow-sm   rounded-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <Card.Title className="text-muted small mb-0">
                  Low Stock
                </Card.Title>
                <Package size={16} className="text-warning" />
              </div>
              <div className="h3 fw-bold mb-0 text-warning">
                {lowStockProducts}
              </div>
              <small className="text-muted">Need reorder</small>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6} lg className="d-flex">
          <Card className="flex-fill border-0 shadow-sm  rounded-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <Card.Title className="text-muted small mb-0">
                  Out of Stock
                </Card.Title>
                <Package size={16} className="text-danger" />
              </div>
              <div className="h3 fw-bold mb-0 text-danger">
                {outOfStockProducts}
              </div>
              <small className="text-muted">Urgent action</small>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6} lg className="d-flex">
          <Card className="flex-fill border-0 shadow-sm   rounded-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <Card.Title className="text-muted small mb-0">
                  Top Seller
                </Card.Title>
                <TrendingUp size={16} className="text-success" />
              </div>
              <div className="h3 fw-bold mb-0">2.1K</div>
              <small className="text-muted">Units sold</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      {}
      <Card className="  rounded-4 overflow-hidden border-0 shadow-sm ">
        <Card.Header className="bg-white ">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
            <div>
              <h5 className="mb-1">Product Catalog</h5>
              <small className="text-muted">
                Add new products, update pricing, and change supplier details
              </small>
            </div>
            <div className="d-flex gap-2">

              <Button variant="outline-secondary" onClick={openScanner}>
                <Camera size={16} className="me-2" />
                Scan QR
              </Button>
              <Button

                variant="secondary"

                onClick={() => {

                  resetAddForm();

                  setShowAddModal(true);

                }}

              >

                <Plus size={16} className="me-2" />

                Add New Product

              </Button>

            </div>
          </div>
        </Card.Header>
        <Card.Body>
        <Row className="mb-3 align-items-center">
        <Col md="auto" className="border rounded-3 p-0 bg-secondary-50 rounded-5 p-1">
        <Nav variant="pills" className="gap-2">
  <Nav.Item>
    <Nav.Link
      className={`px-2 py-1 fw-medium border-0 rounded-5 ${
        activeTab === "all"          
          ? "bg-secondary text-light "
          : "bg-light text-dark"
      }`}
      onClick={() => {
        setActiveTab("all");
        setStatusFilter("all");
      }}
    >
      All Products
    </Nav.Link>
  </Nav.Item>
  <Nav.Item>
    <Nav.Link
      className={`px-2 py-1 fw-medium border-0 rounded-5 ${
        activeTab === "active"
           ? "bg-secondary text-light "
          : "bg-light text-dark"
      }`}
      onClick={() => {
        setActiveTab("active");
        setStatusFilter("active");
      }}
    >
      In Stock
    </Nav.Link>
  </Nav.Item>
  <Nav.Item>
    <Nav.Link
      className={`px-2 py-1 fw-medium border-0 rounded-5 ${
        activeTab === "low-stock"
          ? "bg-secondary text-light "
          : "bg-light text-dark"
      }`}
      onClick={() => {
        setActiveTab("low-stock");
        setStatusFilter("all");       
      }}    >
      Low Stock
    </Nav.Link>
  </Nav.Item>
</Nav>
</Col>
  <Col className="d-flex justify-content-end  gap-2 ms-auto" xs={4} md={4} lg={4}>
    <InputGroup >
      <InputGroup.Text className="bg-muted border-right-0">
        <Search size={14} />
      </InputGroup.Text>
      <Form.Control 
        className="text-dark border-start-0"
        type="text"
        placeholder="Search products..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
    </InputGroup>
    <Form.Select
      value={categoryFilter}
      onChange={(e) => setCategoryFilter(e.target.value)}
    >
      {categories.map((cat) => (
        <option key={cat} value={cat}>
          {cat === "all" ? "All Categories" : cat}
        </option>
      ))}
    </Form.Select>
  </Col>
</Row>
          {}
          <div className="table-responsive border rounded-4">
            <Table hover>
              <thead className="table-light">
                <tr style={{fontSize:"14px"}}>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Margin</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-4 text-muted">
                      No products found
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const stockStatus = getStockStatus(
                      product.stock,
                      product.minStock
                    );
                    return (
                      <tr key={product.id}>
                        <td>
                          <div style={{fontSize:"14px"}} >{product.name}</div>
                          <small style={{fontSize:"13px"}} className="text-muted">
                            {product.supplier?.name}
                          </small>
                        </td>
                        <td className="text-dark">
                          <code style={{fontSize:"14px"}} className="small text-dark">{product.sku}</code>
                        </td>
                        <td style={{fontSize:"14px"}}>{product.category}</td>
                        <td   className="fw-medium" style={{fontSize:"14px"}} >
                          ${Number(product.price).toFixed(2)}
                        </td>
                        <td>
                          <Badge
                            bg="success"
                            className="bg-opacity-10 text-success  "style={{fontSize:"14px"}}
                          >
                            {calculateProfit(product.price, product.cost)}%
                          </Badge>
                        </td>
                        <td>
                          <div style={{fontSize:"14px"}}>{product.stock}</div>
                          <small className="text-muted">
                            Min: {product.minStock}
                          </small>
                        </td>
                        <td>
                          <Badge  bg={stockStatus.variant}>
                            {stockStatus.label}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-1">
                            <Star size={16} fill="#ffc107" color="#ffc107" />
                            <span className="small fw-medium">
                              {product.rating}
                            </span>
                          </div>
                        </td>
                        <td className="text-end">
                          <Dropdown align="end">
                            <Dropdown.Toggle
                              variant="none"
                              size="sm"
                            >
                              <MoreVertical size={16} />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Header>Actions</Dropdown.Header>
                              <Dropdown.Item onClick={() => handleOpenDetails(product)}>
                                <Eye size={16} className="me-2" />
                                View Details
                              </Dropdown.Item>
                              <Dropdown.Item onClick={() => { setSelectedProduct(product); setDetailsTab("qr"); setShowDetailsDrawer(true); }}>
                                <span role="img" aria-label="QR" className="me-2">⬛</span>
                                Show QR
                              </Dropdown.Item>
                              <Dropdown.Item
                                onClick={() => handleOpenEdit(product)}
                              >
                                <Edit size={16} className="me-2" />
                                Edit
                              </Dropdown.Item>
                              <Dropdown.Item
                                onClick={() => navigate(`/inventory?sku=${encodeURIComponent(product.sku)}`)}
                              >
                                ðŸ“¦ Manage Stock
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Item
                                className="text-danger"
                                onClick={() => handleRequestDelete(product)}
                              >
                                <Trash2 size={16} className="me-2" />
                                Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
      {}
      <Modal
        show={showAddModal}
        onHide={() => {
          setShowAddModal(false);
          resetAddForm();
        }}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={(e) => { e.preventDefault(); handleSaveAdd(); }}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={addFormData.name}
                    onChange={handleAddChange}
                    placeholder="Enter product name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>SKU</Form.Label>
                  <Form.Control
                    type="text"
                    name="sku"
                    value={addFormData.sku}
                    onChange={handleAddChange}
                    placeholder="Enter SKU"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    name="category"
                    value={addFormData.category}
                    onChange={handleAddChange}
                  >
                    <option value="">Select category</option>
                    {categories
                      .filter((category) => category !== "all")
                      .map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Supplier</Form.Label>
                  <Form.Select
                    name="supplier"
                    value={addFormData.supplier}
                    onChange={handleAddChange}
                  >
                    <option value="">Select supplier</option>
                    {supplierOptions.map((supplier) => (
                      <option key={supplier} value={supplier}>
                        {supplier}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Selling Price ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="price"
                    value={addFormData.price}
                    onChange={handleAddChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Cost Price ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="cost"
                    value={addFormData.cost}
                    onChange={handleAddChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    name="stock"
                    value={addFormData.stock}
                    onChange={handleAddChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Minimum Stock Level</Form.Label>
                  <Form.Control
                    type="number"
                    name="minStock"
                    value={addFormData.minStock}
                    onChange={handleAddChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowAddModal(false);
              resetAddForm();
            }}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveAdd}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Modal
        show={showEditModal}
        onHide={() => {
          setShowEditModal(false);
          setSelectedProduct(null);
        }}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={(e) => { e.preventDefault(); handleSaveEdit(); }}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    placeholder="Enter product name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>SKU</Form.Label>
                  <Form.Control
                    type="text"
                    name="sku"
                    value={editFormData.sku}
                    onChange={handleEditChange}
                    placeholder="Enter SKU"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>SKU</Form.Label>
                  <Form.Control
                    type="text"
                    name="sku"
                    value={editFormData.sku}
                    onChange={handleEditChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    name="category"
                    value={editFormData.category}
                    onChange={handleEditChange}
                  >
                    <option value="">Select category</option>
                    {categories
                      .filter((category) => category !== "all")
                      .map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Supplier</Form.Label>
                  <Form.Select
                    name="supplier"
                    value={editFormData.supplier}
                    onChange={handleEditChange}
                  >
                    <option value="">Select supplier</option>
                    {supplierOptions.map((supplier) => (
                      <option key={supplier} value={supplier}>
                        {supplier}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Selling Price ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="price"
                    value={editFormData.price}
                    onChange={handleEditChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Cost Price ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="cost"
                    value={editFormData.cost}
                    onChange={handleEditChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    name="stock"
                    value={editFormData.stock}
                    onChange={handleEditChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Minimum Stock Level</Form.Label>
                  <Form.Control
                    type="number"
                    name="minStock"
                    value={editFormData.minStock}
                    onChange={handleEditChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowEditModal(false);
              setSelectedProduct(null);
            }}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveEdit}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Modal
        show={showDeleteModal}
        onHide={() => {
          setShowDeleteModal(false);
          setProductToDelete(null);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this product?
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowDeleteModal(false);
              setProductToDelete(null);
            }}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Offcanvas
        show={showDetailsDrawer}
        onHide={() => {
          setShowDetailsDrawer(false);
          setSelectedProduct(null);
        }}
        placement="end"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Product Details</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {selectedProduct && (
            <>
              <Nav
                variant="tabs"
                className="mb-3"
                activeKey={detailsTab}
                onSelect={(value) => setDetailsTab(value || "info")}
              >
                <Nav.Item>
                  <Nav.Link eventKey="info">Edit Info</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="qr">QR Code</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="stock">Stock History</Nav.Link>
                </Nav.Item>
              </Nav>
              {detailsTab === "info" ? (
                <>
                  <Form.Group className="mb-2">
                    <Form.Label>Product Name</Form.Label>
                    <Form.Control name="name" value={detailsForm.name} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>SKU</Form.Label>
                    <Form.Control name="sku" value={detailsForm.sku} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Category</Form.Label>
                    <Form.Control name="category" value={detailsForm.category} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Supplier</Form.Label>
                    <Form.Control name="supplier" value={detailsForm.supplier} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Selling Price</Form.Label>
                    <Form.Control type="number" step="0.01" name="price" value={detailsForm.price} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Cost Price</Form.Label>
                    <Form.Control type="number" step="0.01" name="cost" value={detailsForm.cost} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Minimum Stock</Form.Label>
                    <Form.Control type="number" name="minStock" value={detailsForm.minStock} onChange={handleDetailsFormChange} />
                  </Form.Group>
                  <Button variant="primary" onClick={handleSaveDetailsInfo}>Save Info</Button>
                </>
              ) : detailsTab === "qr" ? (
                <div className="text-center py-3">
                  <div id="qr-print-area">
                    <QRCodeSVG value={selectedProduct.sku} size={200} />
                    <div className="mt-3">
                      <code className="fw-medium">{selectedProduct.sku}</code>
                    </div>
                    <p className="text-muted small mt-1 mb-0">{selectedProduct.name}</p>
                  </div>
                  <button className="btn btn-outline-dark btn-sm rounded-pill mt-3" onClick={() => {
                    const win = window.open("", "_blank");
                    win.document.write(`<!DOCTYPE html><html><head><title>QR - ${selectedProduct.sku}</title><style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif}svg{max-width:300px}code{font-size:1.2rem;margin-top:12px}p{color:#666;margin-top:4px}</style></head><body>${document.getElementById("qr-print-area").innerHTML}<script>window.onload=function(){window.print();window.close()}</script></body></html>`);
                    win.document.close();
                  }}>
                    🖨️ Print QR
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <div><strong>Current Stock:</strong> {selectedProduct.stock}</div>
                    <div><strong>Status:</strong> <Badge bg={getStockStatus(selectedProduct.stock, selectedProduct.minStock).variant}>{getStockStatus(selectedProduct.stock, selectedProduct.minStock).label}</Badge></div>
                  </div>
                  <div className="d-flex gap-2 mb-3">
                    <Form.Control
                      type="number"
                      min={1}
                      value={stockAdjustQty}
                      onChange={(e) => setStockAdjustQty(Number(e.target.value))}
                    />
                    <Button variant="success" onClick={() => handleQuickStockMovement("in")}>+ In</Button>
                    <Button variant="danger" onClick={() => handleQuickStockMovement("out")}>- Out</Button>
                  </div>
                  <Table size="sm" bordered>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Qty</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(productMovements[selectedProduct.id] || []).length === 0 ? (
                        <tr>
                          <td colSpan={3} className="text-center text-muted">No stock movement yet</td>
                        </tr>
                      ) : (
                        (productMovements[selectedProduct.id] || []).map((item) => (
                          <tr key={item.id}>
                            <td>{item.type}</td>
                            <td>{item.qty}</td>
                            <td>{item.at}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </>
              )}
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      <Modal show={showScanner} onHide={closeScanner} size="md" centered>
        <Modal.Header closeButton>
          <Modal.Title>Scan QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          {scanLoading ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-3 text-muted">Searching for product...</p>
              <p className="small text-muted">Scanned: <strong>{lastScanned}</strong></p>
            </div>
          ) : !scanningCam ? (
            <>
              <div style={{ fontSize: "3rem" }}>📷</div>
              <p className="text-muted mt-2">Click to open camera and scan a product QR code</p>
              <Button variant="primary" onClick={startScanCam}>Open Camera</Button>
            </>
          ) : (
            <>
              <div id="scanner-reader" style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}></div>
              {!cameraReady && (
                <div className="text-center py-3">
                  <Spinner animation="border" />
                  <p className="mt-2 text-muted">Starting camera...</p>
                </div>
              )}
              {cameraReady && (
                <Button variant="danger" className="mt-3" onClick={closeScanner}>Stop Camera</Button>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>

      <Modal show={showStockModal} onHide={() => { setShowStockModal(false); setScanResult(null); }} size="sm" centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Stock</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {scanResult?.product && (
            <>
              <p><strong>{scanResult.product.name}</strong></p>
              <p className="text-muted small">SKU: {scanResult.product.sku} | Current stock: {scanResult.product.stock}</p>
              <Form.Group>
                <Form.Label>Quantity to add:</Form.Label>
                <Form.Control type="number" min={1} value={scanQty} onChange={(e) => setScanQty(Number(e.target.value))} />
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => { setShowStockModal(false); setScanResult(null); }}>Cancel</Button>
          <Button variant="success" onClick={handleScanAddStock}>Add Stock</Button>
        </Modal.Footer>
      </Modal>

    </Container>

    </>
  );
}