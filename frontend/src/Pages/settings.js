import { useState } from "react";
import { Container, Row, Col, Card, Button, Form, Nav, Tab, Alert, InputGroup } from "react-bootstrap";
import { User, Building, Bell, Shield, Lock, Save, Check, Eye, EyeOff } from "lucide-react";
import { logout, getLoggedInUser } from "../utils/fakeAuth";
export default function Settings() {
  const user = getLoggedInUser();
  const [showPassword, setShowPassword] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    phone:  user.phone || "",
  });
  const [companyData, setCompanyData] = useState({
    companyName: user.companyName || "",
    industry: user.industry || "",
    city: user.city || "",
    country: user.country || "",
  });
  const [password, setPassword] = useState({ current: "", new: "", confirm: "" });
  const [notifications, setNotifications] = useState({
    email: true,
    lowStock: true,
    orders: true,
  });
  const handleSave = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };
  return (
    <Container fluid className="py-4">
      {saveSuccess && (
        <Alert variant="success" dismissible onClose={() => setSaveSuccess(false)}>
          <Check size={20} /> Settings saved successfully!
        </Alert>
      )}
      <h2 className="mb-4"><Shield size={28} /> Settings</h2>
      <Tab.Container defaultActiveKey="profile">
        <Row>
          <Col lg={3}>
            <Card >
              <Nav variant="pills" className="flex-column p-2">
                <Nav.Link
                  eventKey="profile"
                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"
                >
                  <User size={18} /> Profile
                </Nav.Link>
                <Nav.Link
                  eventKey="company"
                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"
                >
                  <Building size={18} /> Company
                </Nav.Link>
                <Nav.Link
                  eventKey="security"
                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"
                >
                  <Lock size={18} /> Security
                </Nav.Link>
                <Nav.Link
                  eventKey="notifications"
                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"
                >
                  <Bell size={18} /> Notifications
                </Nav.Link>
              </Nav>
            </Card>
          </Col>
          <Col lg={9}>
            <Tab.Content>
              <Tab.Pane eventKey="profile">
                <Card>
                  <Card.Header><h5><User size={20} /> Profile Information</h5></Card.Header>
                  <Card.Body>
                    <Form onSubmit={handleSave}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>First Name</Form.Label>
                            <Form.Control value={profileData.firstName}
                              onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Last Name</Form.Label>
                            <Form.Control value={profileData.lastName}
                              onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" value={profileData.email}
                              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Phone</Form.Label>
                            <Form.Control value={profileData.phone}
                              onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Button type="submit"><Save size={18} /> Save Changes</Button>
                    </Form>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              <Tab.Pane eventKey="company">
                <Card>
                  <Card.Header><h5><Building size={20} /> Company Information</h5></Card.Header>
                  <Card.Body>
                    <Form onSubmit={handleSave}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Company Name</Form.Label>
                            <Form.Control value={companyData.companyName}
                              onChange={(e) => setCompanyData({ ...companyData, companyName: e.target.value })} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Industry</Form.Label>
                            <Form.Control value={companyData.industry}
                              onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>City</Form.Label>
                            <Form.Control value={companyData.city}
                              onChange={(e) => setCompanyData({ ...companyData, city: e.target.value })} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Country</Form.Label>
                            <Form.Control value={companyData.country}
                              onChange={(e) => setCompanyData({ ...companyData, country: e.target.value })} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Button type="submit"><Save size={18} /> Save Changes</Button>
                    </Form>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              <Tab.Pane eventKey="security">
                <Card>
                  <Card.Header><h5><Lock size={20} /> Change Password</h5></Card.Header>
                  <Card.Body>
                    <Form onSubmit={handleSave}>
                      <Form.Group className="mb-3">
                        <Form.Label>Current Password</Form.Label>
                        <InputGroup>
                          <Form.Control type={showPassword ? "text" : "password"}
                            value={password.current}
                            onChange={(e) => setPassword({ ...password, current: e.target.value })} />
                          <Button variant="outline-secondary" onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </Button>
                        </InputGroup>
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>New Password</Form.Label>
                        <Form.Control type="password" value={password.new}
                          onChange={(e) => setPassword({ ...password, new: e.target.value })} />
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Confirm Password</Form.Label>
                        <Form.Control type="password" value={password.confirm}
                          onChange={(e) => setPassword({ ...password, confirm: e.target.value })} />
                      </Form.Group>
                      <Button type="submit"><Save size={18} /> Update Password</Button>
                    </Form>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              <Tab.Pane eventKey="notifications">
                <Card>
                  <Card.Header><h5><Bell size={20} /> Notification Preferences</h5></Card.Header>
                  <Card.Body>
                    <Form onSubmit={handleSave}>
                      <Form.Check type="switch" label="Email Notifications" className="mb-3"
                        checked={notifications.email}
                        onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })} />
                      <Form.Check type="switch" label="Low Stock Alerts" className="mb-3"
                        checked={notifications.lowStock}
                        onChange={(e) => setNotifications({ ...notifications, lowStock: e.target.checked })} />
                      <Form.Check type="switch" label="Order Updates" className="mb-3"
                        checked={notifications.orders}
                        onChange={(e) => setNotifications({ ...notifications, orders: e.target.checked })} />
                      <Button type="submit"><Save size={18} /> Save Preferences</Button>
                    </Form>
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
    </Container>
  );
}