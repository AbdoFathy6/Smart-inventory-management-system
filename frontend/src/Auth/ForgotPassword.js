import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail } from "lucide-react";
import {
  Container,
  Form,
  Button,
  Row,
  Col,
  Card,
  Alert,
} from "react-bootstrap";
import "../assests/Style/ForgotPassword.css";
import { RxCodesandboxLogo } from "react-icons/rx";
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [validated, setValidated] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const handleSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();
    if (form.checkValidity()) {
      setSuccessMessage("Password reset link has been sent to your email.");
      setTimeout(() => {
        navigate("/signin");
      }, 3000);
    }
    setValidated(true);
  };
  return (
    <Container
      fluid
      className="forgot-container min-vh-100 d-flex align-items-center justify-content-center p-4 position-relative"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={8} lg={5}>
          {}
          <Card className="border-0 shadow-lg rounded-4">
            <Card.Body className="p-4 p-md-5">
              <div className="fw-bold text-primary text-center mb-4 mt-1 fs-2 mb-3">
                <span className="forgot-logo-badge d-inline-flex align-items-center justify-content-center me-2" style={{ width: "40px", height: "40px", display: "inline-flex !important" }}>
                  <RxCodesandboxLogo className="fs-4 text-white" />
                </span>
                System Inventory
              </div>
              <h2 className="fw-bold fs-4 text-dark mb-4 text-center">
                Forgot Password
              </h2>
              {successMessage && (
                <Alert variant="success">{successMessage}</Alert>
              )}
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <Form.Group className="mb-4 position-relative">
                  <Form.Label className="fw-medium">Email Address</Form.Label>
                  <div className="forgot-input-wrapper">
                    <Mail
                      className="forgot-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      Please enter a valid email
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 py-2 mb-4 fw-medium"
                  size="lg"
                >
                  Send Reset Link
                </Button>
                <div className="text-center">
                  <Link
                    to="/signin"
                    className="text-decoration-none text-primary fw-medium"
                  >
                    Back to Sign In
                  </Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
          <div className="text-center mt-4 text-muted small">
            © {new Date().getFullYear()} SystemInventory
          </div>
        </Col>
      </Row>
    </Container>
  );
}