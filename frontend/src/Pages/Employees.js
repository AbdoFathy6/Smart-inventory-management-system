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
  Modal,
} from "react-bootstrap";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Mail,
  DollarSign,
  Users,
  UserCheck,
  UserX,
  Download,
  Upload,
} from "lucide-react";
import { getEmployees, createEmployee, updateEmployee, deleteEmployee, register } from "../services/api";
import { Navigate } from "react-router-dom";
import { getLoggedInUser } from "../utils/fakeAuth";
const departments = [
  "All Departments",
  "Manager",
  "Engineering",
  "Product",
  "Design",
  "Marketing",
  "Sales",
  "Human Resources",
  "Finance",
  "Support",
];
const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  position: "",
  department: "",
  salary: "",
  joinDate: "",
  location: "",
};
const STATUS_OPTIONS = ["All Status", "Active", "On Leave", "Inactive"];
function EmployeeForm({ formData, onChange }) {
  return (
    <Form>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Full Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Phone</Form.Label>
            <Form.Control
              type="text"
              name="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Position</Form.Label>
            <Form.Control
              type="text"
              name="position"
              placeholder="Enter position"
              value={formData.position}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select
              name="department"
              value={formData.department}
              onChange={onChange}
            >
              <option value="">Select department</option>
              {departments.slice(1).map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Salary (Annual)</Form.Label>
            <Form.Control
              type="number"
              name="salary"
              placeholder="Enter salary"
              value={formData.salary}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              name="location"
              placeholder="Enter location"
              value={formData.location}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
    </Form>
  );
}
const getStatusBadge = (status) => {
  const variants = {
    Active: "success",
    "On Leave": "warning",
    Inactive: "secondary",
  };
  return variants[status] || "secondary";
};
export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    department: "All Departments",
    status: "All Status",
  });
  const [modal, setModal] = useState({ type: null, employee: null });
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmployee, setLoginEmployee] = useState(null);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  useEffect(() => {
    getEmployees()
      .then((res) => setEmployees(res.data.data))
      .catch((err) => console.error("Employees fetch error:", err));
  }, []);
  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const openAddModal = () => {
    setFormData(INITIAL_FORM);
    setModal({ type: "add", employee: null });
  };
  const openEditModal = (employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      position: employee.position,
      department: employee.department,
      salary: employee.salary,
      location: employee.location,
    });
    setModal({ type: "edit", employee });
  };
  const closeModal = () => {
    setModal({ type: null, employee: null });
    setFormData(INITIAL_FORM);
  };
  const handleSubmit = async () => {
    try {
      if (modal.type === "add") {
        await createEmployee({ ...formData, status: "Active" });
      } else if (modal.type === "edit" && modal.employee) {
        const id = modal.employee._id || modal.employee.id;
        await updateEmployee(id, formData);
      }
      const res = await getEmployees();
      setEmployees(res.data.data);
    } catch (err) {
      console.error("Employee save error:", err);
    }
    closeModal();
  };
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await deleteEmployee(id);
        setEmployees((prev) => prev.filter((emp) => (emp._id || emp.id) !== id));
      } catch (err) {
        console.error("Delete employee error:", err);
      }
    }
  };
  const filteredEmployees = employees.filter((employee) => {
    const term = filters.search.toLowerCase();
    const matchesSearch =
      (employee.name || "").toLowerCase().includes(term) ||
      (employee.email || "").toLowerCase().includes(term) ||
      (employee.position || "").toLowerCase().includes(term) ||
      (employee.employeeId || "").toLowerCase().includes(term);
    const matchesDepartment =
      filters.department === "All Departments" ||
      employee.department === filters.department;
    const matchesStatus =
      filters.status === "All Status" || employee.status === filters.status;
    return matchesSearch && matchesDepartment && matchesStatus;
  });
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const onLeaveEmployees = employees.filter(
    (e) => e.status === "On Leave"
  ).length;
  const totalSalary = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
  const handleCreateLogin = async () => {
    if (!loginEmployee || !loginPassword.trim()) return;
    setLoginLoading(true);
    setLoginError("");
    const nameParts = (loginEmployee.name || "").trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";
    try {
      await register({
        firstName, lastName,
        email: loginEmployee.email,
        password: loginPassword.trim(),
        phone: loginEmployee.phone || "",
        jobTitle: loginEmployee.position || "",
        department: loginEmployee.department || "",
      });
      setShowLoginModal(false);
      setLoginPassword("");
      setLoginEmployee(null);
    } catch (err) {
      setLoginError(err.response?.data?.message || "Failed to create login account");
    }
    setLoginLoading(false);
  };

  const currentUser = getLoggedInUser();
  const isAllowed =
    currentUser?.jobTitle?.toLowerCase().includes("manager") ||
    currentUser?.department?.toLowerCase().includes("manager");
  if (!isAllowed) {
    return <Navigate to="/dashboard" replace />;
  }
  const isModalOpen = Boolean(modal.type);
  const modalTitle = modal.type === "edit" ? "Edit Employee" : "Add New Employee";
  const modalActionLabel = modal.type === "edit" ? "Update Employee" : "Add Employee";
  return (
    <Container fluid className="p-4">
      {}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="h2 mb-1">Employee Management</h1>
            <p className="text-muted">
              Manage your team members and their information
            </p>
          </div>
          <div className="d-flex gap-2">
            <Button variant="outline-secondary">
              <Upload size={18} className="me-2" />
              Import
            </Button>
            <Button variant="outline-secondary">
              <Download size={18} className="me-2" />
              Export
            </Button>
            <Button variant="success" onClick={openAddModal}>
              <Plus size={18} className="me-2" />
              Add Employee
            </Button>
          </div>
        </div>
      </div>
      {}
      <Row className="mb-4">
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Total Employees
                  </p>
                  <h3 className="mb-0">{employees.length}</h3>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <Users size={24} className="text-primary" />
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
                    Active Employees
                  </p>
                  <h3 className="mb-0">{activeEmployees}</h3>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded">
                  <UserCheck size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-sm-0">
          <Card className="rounded-4 border-0 shadow-sm  ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">On Leave</p>
                  <h3 className="mb-0">{onLeaveEmployees}</h3>
                </div>
                <div className="bg-warning bg-opacity-10 p-3 rounded">
                  <UserX size={24} className="text-warning" />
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
                  <p className="text-muted mb-2 small fw-medium">
                    Total Payroll
                  </p>
                  <h3 className="mb-0">${(totalSalary / 1000).toFixed(0)}K</h3>
                  <p className="text-muted small mb-0">Per month</p>
                </div>
                <div className="bg-info bg-opacity-10 p-3 rounded">
                  <DollarSign size={24} className="text-info" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      {}
      <Row className="mb-4 bg-light border p-3 mx-1 rounded-4 border-0 shadow-sm ">
        <Col md={6} lg={8}>
          <InputGroup>
            <InputGroup.Text className="bg-white border-right-0">
              <Search size={18} className="text-muted" />
            </InputGroup.Text>
            <Form.Control
            className="border-start-0"
              type="text"
              placeholder="Search by name, email, position, or employee ID..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={2}>
          <Form.Select
            value={filters.department}
            onChange={(e) => handleFilterChange("department", e.target.value)}
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>
      {}
      <Modal show={isModalOpen} onHide={closeModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <EmployeeForm formData={formData} onChange={handleInputChange} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {modalActionLabel}
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Modal show={showLoginModal} onHide={() => { setShowLoginModal(false); setLoginError(""); }} size="sm" centered>
        <Modal.Header closeButton>
          <Modal.Title>Create Login Account</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loginEmployee && (
            <p className="text-muted mb-3">Create login credentials for <strong>{loginEmployee.name}</strong> ({loginEmployee.email})</p>
          )}
          {loginError && <div className="alert alert-danger py-2">{loginError}</div>}
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter password (min 6 chars)" />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => { setShowLoginModal(false); setLoginError(""); }}>Cancel</Button>
          <Button variant="primary" onClick={handleCreateLogin} disabled={loginLoading || !loginPassword.trim()}>{loginLoading ? "Creating..." : "Create Account"}</Button>
        </Modal.Footer>
      </Modal>
      <Card className="rounded-4 overflow-hidden border-0 shadow-sm ">
        <Card.Header className=" mb-3 pt-4" style={{border:"none",backgroundColor:"#fff"}}>
          <Card.Title className="mb-0">Employee Directory</Card.Title>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody style={{fontSize:"14px" ,fontWeight:"300"}}>
                {filteredEmployees.map((employee) => (
                  <tr key={employee._id || employee.id}>
                    <td className="fw-small">{employee.employeeId}</td>
                    <td>
                      <div>
                        <div className="fw-medium text-muted">{employee.name}</div>
                        <span className="d-flex text-muted align-items-center mb-1">
                          <Mail size={14} className="me-2 text-muted" />
                          {employee.email}
                        </span>
                      </div>
                    </td>
                    <td className="text-muted">{employee.position}</td>
                    <td>
                      <Badge bg="info" className="bg-opacity-10 text-info">
                        {employee.department}
                      </Badge>
                    </td>
                    <td className="fw-medium text-muted">
                      ${Number(employee.salary || 0).toLocaleString("en-US")}
                    </td>
                    <td>
                      <Badge bg={getStatusBadge(employee.status)}>
                        {employee.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex bg-none gap-2">
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => openEditModal(employee)}
                        >
                          <Edit size={14} className="text-secondary" />
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className="p-0"
                          onClick={() => handleDelete(employee._id || employee.id)}
                        >
                          <Trash2 size={14} className="text-danger" />
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className="p-0"
                          onClick={() => { setLoginEmployee(employee); setLoginPassword(""); setLoginError(""); setShowLoginModal(true); }}
                          title="Create login account"
                        >
                          <svg size={14} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}