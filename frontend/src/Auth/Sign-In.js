import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Form, Button, Row, Col, Card } from "react-bootstrap";
import "../assests/Style/SignIn.css";
import { RxCodesandboxLogo } from "react-icons/rx";
import { loginUser } from "../utils/fakeAuth";
export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setError("");
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      if (user) {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
      setValidated(true);
    }
  };
  return (
    <Container
      fluid
      className="signin-container min-vh-100 d-flex align-items-center justify-content-center"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={8} lg={5}>
          <Card className="border-0 shadow-lg rounded-4">
            <Card.Body className="p-4 p-md-5">
              <div className="fw-bold text-primary  text-center mb-5 mt-2 fs-2 mb-3">
                {" "}
                <span className="bg-primary me-2 px-2 shadow pb-2 rounded">
                  <RxCodesandboxLogo className="fs-2  text-white " />
                </span>
                System Inventory
              </div>
              <h2 className="text-center text-primary mb-4">Sign In</h2>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>Email / Username</Form.Label>
                  <div className="signin-input-wrapper"> 
                    <Form.Control
                      type="text"
                      placeholder="Enter email or username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="py-2 "
                    />
                  </div>
                </Form.Group>
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>Password</Form.Label>
                  <div className="signin-input-wrapper">
                    <Form.Control
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="py-2 "
                    />
                  </div>
                </Form.Group>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 mb-3"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
                <div className="text-center d-flex flex-column ">
                  <Link to="/signup" className="text-decoration-none">Don't have an account? Sign Up</Link>
                  <Link to="/forgot-password" className="text-decoration-none text-center"> forgot-password</Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}