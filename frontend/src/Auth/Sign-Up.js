import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Lock, User, Mail, Eye, EyeOff } from "lucide-react";
import { Container, Form, Button, Row, Col, Card } from "react-bootstrap";
import "../assests/Style/SignUp.css";
import { RxCodesandboxLogo } from "react-icons/rx";
import { registerUser } from "../utils/fakeAuth";
export default function SignUp({ username }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validated, setValidated] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };
  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email))
      newErrors.email = "Invalid email";
    if (!formData.username.trim()) newErrors.username = "Username is required";
    else if (formData.username.length < 3)
      newErrors.username = "At least 3 chars";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "At least 6 chars";
    if (!formData.confirmPassword)
      newErrors.confirmPassword = "Confirm your password";
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    return newErrors;
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const newErrors = validateForm();
    setErrors(newErrors);
    setApiError("");
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        await registerUser(formData);
        navigate("/signin");
      } catch (err) {
        setApiError(err?.response?.data?.message || "Email or username already exists!");
      } finally {
        setLoading(false);
      }
    }
    setValidated(true);
  };
  return (
    <Container
      fluid
      className="signup-container min-vh-100 d-flex align-items-center justify-content-center p-4 position-relative"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <Card className="border-0 shadow-lg rounded-4">
            <Card.Body className="p-4 p-md-5">
              <div className="fw-bold text-primary text-center mb-4 mt-1 fs-2 mb-3">
                {" "}
                <span className="bg-primary me-2 px-2  pb-2 rounded">
                  <RxCodesandboxLogo className="fs-2 text-white " />
                </span>
                System Inventory
              </div>
              <h2 className="fw-bold fs-4 text-primary mb-4 text-center">
                Sign Up
              </h2>
              {apiError && <div className="alert alert-danger py-2">{apiError}</div>}
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                {}
                <Form.Group className="mb-3" controlId="fullName">
                  <Form.Label>Full Name</Form.Label>
                  <div className="signup-input-wrapper">
                    <User
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="text"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      isInvalid={!!errors.fullName}
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.fullName}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>Email</Form.Label>
                  <div className="signup-input-wrapper">
                    <Mail
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      isInvalid={!!errors.email}
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-3" controlId="username">
                  <Form.Label>Username</Form.Label>
                  <div className="signup-input-wrapper">
                    <User
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="text"
                      name="username"
                      placeholder="Choose a username"
                      value={formData.username}
                      onChange={handleChange}
                      isInvalid={!!errors.username}
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.username}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>Password</Form.Label>
                  <div className="signup-input-wrapper position-relative">
                    <Lock
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create password"
                      value={formData.password}
                      onChange={handleChange}
                      isInvalid={!!errors.password}
                      className="py-2 ps-5 pe-5"
                    />
                    <button
                      type="button"
                      className="signup-toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                    <Form.Control.Feedback type="invalid">
                      {errors.password}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-4" controlId="confirmPassword">
                  <Form.Label>Confirm Password</Form.Label>
                  <div className="signup-input-wrapper position-relative">
                    <Lock
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      isInvalid={!!errors.confirmPassword}
                      className="py-2 ps-5 pe-5"
                    />
                    <button
                      type="button"
                      className="signup-toggle-password"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                    <Form.Control.Feedback type="invalid">
                      {errors.confirmPassword}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 mb-4"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
                <div className="text-center">
                  Already have an account?{" "}
                  <Link to="/signin" className="text-primary text-decoration-none fw-bold">
                    Sign In
                  </Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}