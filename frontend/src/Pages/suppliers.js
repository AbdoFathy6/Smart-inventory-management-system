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
  Modal,
  InputGroup,
} from "react-bootstrap";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Package,
} from "lucide-react";
import { BsBox } from "react-icons/bs";
import { useInventory } from "../context/DataContext";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from "../services/api";
export default function Suppliers() {
  const { getTotalSuppliers, getTotalSuppliersStatus, getTotalSuppliersStatus2 } = useInventory();
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    products: "",
    rating: "",
    status: "Active",
  });
  useEffect(() => {
    getSuppliers()
      .then((res) => setSuppliers(res.data.data))
      .catch((err) => console.error("Suppliers fetch error:", err));
  }, []);
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      location: "",
      products: "",
      rating: "",
      status: "Active",
    });
  };
  const openAddModal = () => {
    setEditingSupplierId(null);
    resetForm();
    setIsAddDialogOpen(true);
  };
  const openEditModal = (supplier) => {
    setEditingSupplierId(supplier._id || supplier.id);
    setFormData({
      name: supplier.name || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      location: supplier.location || "",
      products: supplier.products || "",
      rating: String(supplier.rating ?? ""),
      status: supplier.status || "Active",
    });
    setIsAddDialogOpen(true);
  };
  const handleCloseModal = () => {
    setIsAddDialogOpen(false);
    setEditingSupplierId(null);
    resetForm();
  };
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSaveSupplier = async () => {
    const supplierPayload = {
      ...formData,
      rating: Number(formData.rating) || 0,
    };
    try {
      if (editingSupplierId !== null) {
        await updateSupplier(editingSupplierId, supplierPayload);
      } else {
        await createSupplier(supplierPayload);
      }
      const res = await getSuppliers();
      setSuppliers(res.data.data);
    } catch (err) {
      console.error("Save supplier error:", err);
    }
    handleCloseModal();
  };
  const handleDeleteSupplier = async (supplierId, supplierName) => {
    const isConfirmed = window.confirm(
      `Delete ${supplierName}? This action cannot be undone.`
    );
    if (!isConfirmed) return;
    try {
      await deleteSupplier(supplierId);
      setSuppliers((prev) => prev.filter((s) => (s._id || s.id) !== supplierId));
    } catch (err) {
      console.error("Delete supplier error:", err);
    }
  };
  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      (supplier.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier.location || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
  const getStatusBadge = (status) => {
    const variants = {
      Active: "success",
      Pending: "warning",
      Inactive: "secondary",
    };
    return variants[status] || "secondary";
  };
  return (
    <Container fluid className="p-4">
      {}
      <div className="mb-4">
        <h1 className="h2 mb-1">Suppliers</h1>
        <p className="text-muted">
          Manage your supplier relationships and contacts
        </p>
      </div>
      {}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="mb-3 border-0 shadow-sm rounded-4">
            <Card.Body>
              <Card.Title className="h6 text-muted mb-2">
                Total Suppliers
              </Card.Title>
              <div className="d-flex justify-content-between">              <h2 className="mb-0">{getTotalSuppliers()}</h2>
                <span className="icon-wrapper bg-primary bg-opacity-10 p-2 rounded">
                  <BsBox className="text-primary" size={24} />
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="mb-3 border-0 shadow-sm rounded-4">
            <Card.Body>
              <Card.Title className="h6 text-muted mb-2">
                Active Suppliers
              </Card.Title>
              <div className="d-flex justify-content-between">              <h2 className="mb-0">{getTotalSuppliersStatus()}</h2>
                <span className="icon-wrapper bg-success bg-opacity-10 p-2 rounded">
                  <BsBox className="text-success  " size={24} />
                </span>
              </div>            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="mb-3 border-0 shadow-sm rounded-4">
            <Card.Body>
              <Card.Title className="h6 text-muted mb-2">
                Pending Review
              </Card.Title>
              <div className="d-flex justify-content-between">              <h2 className="mb-0">{getTotalSuppliersStatus2()}</h2>
                <span className="icon-wrapper bg-warning bg-opacity-10 p-2 rounded">
                  <BsBox className="text-warning " size={24} />
                </span>
              </div>            </Card.Body>
          </Card>
        </Col>
      </Row>
      {}
      <Row className="mb-4 border-0 shadow-sm  p-4  m-1 rounded-4 bg-light">
        <Col md={10}>
          <InputGroup className=" text-secondary ">
            <InputGroup.Text muted className="border-end-0 text-muted opcity-50">
              <Search size={18} />
            </InputGroup.Text>
            <Form.Control 
              type="text"
              placeholder="Search suppliers by name, email, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-start-0 text-muted"
            />
          </InputGroup>
        </Col>
        <Col  className="text-end">
          <Button variant="secondary" onClick={openAddModal}>
            <Plus size={18} className="me-2" />
            Add Supplier
          </Button>
        </Col>
      </Row>
      {}
      <Modal show={isAddDialogOpen} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingSupplierId !== null ? "Edit Supplier" : "Add New Supplier"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted mb-3">
            {editingSupplierId !== null
              ? "Update supplier information and save your changes."
              : "Enter the details of the new supplier to add to your network."}
          </p>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Company Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                placeholder="Enter company name"
                value={formData.name}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control
                type="text"
                name="location"
                placeholder="Enter location"
                value={formData.location}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Products-Quantity</Form.Label>
              <Form.Control
                type="text"
                name="products"
                placeholder="Enter products category"
                value={formData.products}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <Form.Control
                type="number"
                name="rating"
                min="0"
                max="5"
                step="0.1"
                placeholder="Enter rating (0 - 5)"
                value={formData.rating}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={handleFormChange}
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveSupplier}>
            {editingSupplierId !== null ? "Save Changes" : "Add Supplier"}
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Card className="rounded-4 border-0 shadow-sm  overflow-hidden">
        <Card.Header className=" mb-3 pt-4" style={{border:"none",backgroundColor:"#fff"}}>
          <Card.Title className="mb-0 fs-5 ">Supplier Directory</Card.Title>
        </Card.Header>
        <Card.Body className="p-0 ">
          <Table responsive hover className="mb-0">
            <thead style={{fontSize:"15px"}} >
              <tr>
                <th>Company Name</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Products</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier._id || supplier.id}>
                  <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                    <strong>{supplier.name}</strong>
                  </td>
                  <td className="text-secondary  "style={{fontSize:"14px" ,fontWeight:"300"}} >
                    <div className="d-flex flex-column small">
                      <span className="d-flex align-items-center mb-1">
                        <Mail size={14} className="me-2 text-muted" />
                        {supplier.email}
                      </span>
                      <span className="d-flex align-items-center">
                        <Phone size={14} className="me-2 text-muted" />
                        {supplier.phone}
                      </span>
                    </div>
                  </td>
                  <td className="text-secondary  fw-light">
                    <span className="d-flex align-items-center" style={{fontSize:"14px" ,fontWeight:"300"}}>
                      <MapPin size={14} className="me-2 text-muted" />
                      {supplier.location}
                    </span>
                  </td>
                  <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                    <span className="d-flex align-items-center">
                      <Package size={14} className="me-2 text-muted" />
                      {supplier.products}
                    </span>
                  </td>
                  <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                    <strong>{supplier.rating}</strong><span className="text-secondary"> / 5.0</span>
                  </td>
                  <td>
                    <Badge bg={getStatusBadge(supplier.status)}>
                      {supplier.status}
                    </Badge>
                  </td>
                  <td>
                    <div className="d-flex justify-conent-end gap-2">
                      <Button variant="none"
                        size="sm"
                        onClick={() => openEditModal(supplier)}>
                        <Edit size={14} className="text-secondary"/>
                      </Button>
                      <Button variant="link"
                        size="sm"
                        onClick={() => handleDeleteSupplier(supplier._id || supplier.id, supplier.name)}>
                        <Trash2 className="text-danger" size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}