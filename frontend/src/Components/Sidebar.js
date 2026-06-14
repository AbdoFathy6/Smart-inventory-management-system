import React from "react";
import { Nav, Offcanvas } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import {
  AiOutlineSetting
} from "react-icons/ai";
import {
  HiOutlineDocumentReport
} from "react-icons/hi";
import {
  MdOutlineDashboard,
  MdOutlineInventory2,
  MdOutlineShoppingBag
} from "react-icons/md";
import { IoAnalytics, IoPerson } from "react-icons/io5";
import { BsQrCodeScan } from "react-icons/bs";
import { RxCodesandboxLogo } from "react-icons/rx";
import { BsPersonWorkspace } from "react-icons/bs";
import "../styles.css";
import { getLoggedInUser } from "../utils/fakeAuth";
export default function Sidebar({ show, onHide }) {
  const loggedUser = JSON.parse(localStorage.getItem("user") || "null");
  const user = getLoggedInUser();
  const displayName =
    user?.firstName
      ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`.trim()
      : user?.fullName || user?.username || user?.email || "User";
  const userSubtitle = loggedUser?.jobTitle || "Administrator";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join("") || "U";
  const isManager =
    loggedUser?.jobTitle?.toLowerCase().includes("manager") ||
    loggedUser?.department?.toLowerCase().includes("manager");
  const links = [
    { to: "/dashboard", label: "Dashboard", icon: <MdOutlineDashboard /> },
    { to: "/scan", label: "Scan", icon: <BsQrCodeScan /> },
    { to: "/inventory", label: "Inventory", icon: <MdOutlineInventory2 /> },
    { to: "/product", label: "Product", icon: <MdOutlineShoppingBag /> },
    { to: "/suppliers", label: "Supplier", icon: <IoPerson /> },
    { to: "/sales", label: "Sales", icon: <IoAnalytics /> },
    ...(isManager ? [{ to: "/employees", label: "Employees", icon: <BsPersonWorkspace /> }] : []),
    ...(isManager ? [{ to: "/users", label: "Users", icon: <RxCodesandboxLogo /> }] : []),
    { to: "/report", label: "Report", icon: <HiOutlineDocumentReport /> },
    { to: "/settings", label: "Settings", icon: <AiOutlineSetting /> },
  ];
  const SidebarContent = () => (
    <div className="d-flex flex-column h-100">
      <div className="sidebar-logo mb-4 px-2">
        <span className="sidebar-logo-icon">
          <RxCodesandboxLogo />
        </span>
        System Inventory
      </div>
      <Nav className="flex-column flex-grow-1 gap-0">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `sidebar-nav-link ${isActive ? "active" : ""}`
            }
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </Nav>
      <div className="sidebar-user">
        <div className="sidebar-avatar">{initials}</div>
        <div>
          <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>{displayName}</div>
          <small className="text-muted">{userSubtitle}</small>
        </div>
      </div>
    </div>
  );
  return (
    <>
      <Offcanvas show={show} onHide={onHide} className="d-lg-none">
        <Offcanvas.Header closeButton />
        <Offcanvas.Body className="d-flex flex-column">
          <SidebarContent />
        </Offcanvas.Body>
      </Offcanvas>
      <div className="d-none d-lg-block vh-100 sidebar-desktop position-sticky top-0">
        <div className="p-3 h-100 d-flex flex-column">
          <SidebarContent />
        </div>
      </div>
    </>
  );
}