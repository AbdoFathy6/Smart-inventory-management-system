import React, { useState } from "react";
import {
  Dropdown,
  Navbar as BootstrapNavbar,
  Container,
  Button,
  Badge,
  Modal,
  Form,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { IoIosNotificationsOutline } from "react-icons/io";
import { LogOut, Menu, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logout, getLoggedInUser } from "../utils/fakeAuth";
import useNotifications from "../hooks/useNotifications";
import api from "../services/api";
export default function Navbar({ onToggleSidebar }) {
  const navigate = useNavigate();
  const { notifications, refresh } = useNotifications();
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const handleLogout = () => {
    logout();
    navigate("/signin");
  };
  const user = getLoggedInUser();
  const displayName =
    user?.firstName
      ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`.trim()
      : user?.fullName || user?.username || user?.email || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "U";
  const unreadCount = notifications.length;
  const handleSendEmail = async () => {
    if (!emailTo.trim()) return;
    try {
      await api.post("/notifications/send-email", { to: emailTo.trim() });
      setEmailSent(true);
      setTimeout(() => { setShowEmailModal(false); setEmailSent(false); setEmailTo(""); }, 2000);
    } catch {
      alert("Failed to send email. Check SMTP settings.");
    }
  };
  return (
    <BootstrapNavbar className="custom-navbar" expand="lg">
      <Container fluid>
        <Button
          variant="outline-secondary"
          className="d-lg-none me-2 border-0"
          onClick={onToggleSidebar}
          style={{ borderRadius: "8px" }}
        >
          <Menu size={22} />
        </Button>
        <BootstrapNavbar.Brand href="/dashboard" className="navbar-brand-custom">
          Welcome back, <span style={{ color: "var(--primary)" }}>{displayName}</span>
        </BootstrapNavbar.Brand>
        <div className="d-flex align-items-center ms-auto gap-2">
          <Dropdown align="end" className="notification-dropdown">
            <Dropdown.Toggle variant="light" className="position-relative border-0 d-flex align-items-center">
              <IoIosNotificationsOutline size={24} />
              {unreadCount > 0 && (
                <Badge bg="danger" className="notification-badge">
                  {unreadCount}
                </Badge>
              )}
            </Dropdown.Toggle>
            <Dropdown.Menu style={{ minWidth: "300px" }} className="shadow rounded-4 border-0 mt-2">
              <Dropdown.Header className="fw-semibold d-flex justify-content-between align-items-center">
                <span>Alerts</span>
                <Button size="sm" variant="outline-primary" className="rounded-pill" onClick={() => { setShowEmailModal(true); setEmailTo(""); }}>
                  <Mail size={14} className="me-1" /> Email Report
                </Button>
              </Dropdown.Header>
              <Dropdown.Divider />
              {notifications.length === 0 ? (
                <Dropdown.ItemText className="text-muted text-center py-3">
                  No low stock alerts
                </Dropdown.ItemText>
              ) : (
                notifications.map((item) => (
                  <Dropdown.ItemText key={item.id} className="fw-medium">
                    <div className="d-flex align-items-center gap-2">
                      <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: item.stock === 0 ? "var(--bs-danger)" : "var(--bs-warning)", flexShrink: 0 }} />
                      <span>{item.message}</span>
                    </div>
                  </Dropdown.ItemText>
                ))
              )}
            </Dropdown.Menu>
          </Dropdown>
          <Modal show={showEmailModal} onHide={() => { setShowEmailModal(false); setEmailSent(false); }} centered>
            <Modal.Header closeButton>
              <Modal.Title>Send Low Stock Report</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {emailSent ? (
                <p className="text-success mb-0">Email sent successfully!</p>
              ) : (
                <Form.Group>
                  <Form.Label>Recipient email</Form.Label>
                  <Form.Control type="email" placeholder="manager@example.com" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSendEmail()} />
                </Form.Group>
              )}
            </Modal.Body>
            {!emailSent && (
              <Modal.Footer>
                <Button variant="secondary" onClick={() => setShowEmailModal(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSendEmail}>Send</Button>
              </Modal.Footer>
            )}
          </Modal>
          <Dropdown align="end">
            <Dropdown.Toggle
              variant="light"
              className="d-flex align-items-center gap-2 border-0"
              style={{ borderRadius: "10px" }}
            >
              <div
                className="sidebar-avatar"
                style={{ width: "34px", height: "34px", fontSize: "0.8rem" }}
              >
                {initials}
              </div>
            </Dropdown.Toggle>
            <Dropdown.Menu className="shadow rounded-4 border-0 mt-2">
              <Dropdown.Header className="fw-semibold">{displayName}</Dropdown.Header>
              <Dropdown.Divider />
              <Dropdown.Item href="/settings" className="py-2">Profile</Dropdown.Item>
              <Dropdown.Item href="/settings" className="py-2">Settings</Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={handleLogout} className="text-danger py-2">
                <LogOut size={16} className="me-2" /> Sign Out
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </Container>
    </BootstrapNavbar>
  );
}