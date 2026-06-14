import { useState, useEffect } from "react";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { BsBox, BsExclamationTriangle, BsCurrencyDollar, BsPeople, BsTruck, BsClipboardData, BsArrowRight } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { getDashboard, getProducts, getEmployees } from "../services/api";
import { useInventory } from "../context/DataContext";
import { getLoggedInUser } from "../utils/fakeAuth";
import Recent from "../Components/Recent";
import "../styles.css";
const cards = [
  { key: "totalProducts", icon: BsBox, label: "Total Products", color: "#4e73df", bg: "rgba(78, 115, 223, 0.1)", link: "/product" },
  { key: "lowStock", icon: BsExclamationTriangle, label: "Low Stock Items", color: "#e74a3b", bg: "rgba(231, 74, 59, 0.1)", link: "/product?tab=low-stock" },
  { key: "totalValue", icon: BsCurrencyDollar, label: "Inventory Value", color: "#1cc88a", bg: "rgba(28, 200, 138, 0.1)" },
  { key: "suppliers", icon: BsTruck, label: "Suppliers", color: "#36b9cc", bg: "rgba(54, 185, 204, 0.1)", link: "/suppliers" },
  { key: "employees", icon: BsPeople, label: "Employees", color: "#f6c23e", bg: "rgba(246, 194, 62, 0.1)", link: "/employees" },
  { key: "outOfStock", icon: BsClipboardData, label: "Out of Stock", color: "#858796", bg: "rgba(133, 135, 150, 0.1)", link: "/product" },
];
export default function Dashboard() {
  const navigate = useNavigate();
  const { getTotalValue, getTotalSuppliers } = useInventory();
  const user = getLoggedInUser();
  const [dashboardData, setDashboardData] = useState({});
  const [employeeCount, setEmployeeCount] = useState(null);
  const [products, setProducts] = useState([]);
  useEffect(() => {
    getDashboard()
      .then((res) => setDashboardData(res.data.data || {}))
      .catch((err) => console.error("Dashboard fetch error:", err));
    getEmployees()
      .then((res) => {
        const d = res.data;
        setEmployeeCount(d?.pagination?.total ?? d?.data?.length ?? 0);
      })
      .catch((err) => console.error("Employees fetch error:", err));
    getProducts()
      .then((res) => setProducts((res.data.data || []).map((p) => ({ ...p, price: Number(p.price), cost: Number(p.cost), stock: Number(p.stock) }))))
      .catch((err) => console.error("Products fetch error:", err));
  }, []);
  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.stock < p.minStock && p.stock > 0).length;
  const outOfStockProducts = products.filter((p) => p.stock === 0).length;
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const totalSuppliers = dashboardData.totalSuppliers ?? getTotalSuppliers();
  const totalEmployees = dashboardData.totalEmployees ?? employeeCount ?? 0;
  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`
    : user?.fullName || user?.email || "User";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const stats = {
    totalProducts,
    lowStock: lowStockProducts,
    totalValue: { raw: totalValue, formatted: `$${totalValue.toFixed(2)}` },
    suppliers: totalSuppliers,
    employees: totalEmployees,
    outOfStock: outOfStockProducts,
  };
  const getValue = (key) => {
    if (key === "totalValue") return stats.totalValue.formatted;
    return stats[key];
  };
  const handleCardClick = (link) => {
    if (link) navigate(link);
  };
  return (
    <div className="Dashboard w-100 px-4 py-4">
      {}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: "#2c3e50" }}>Welcome back, {displayName} 👋</h3>
          <p className="text-muted mb-0">{today}</p>
        </div>
        <div className="d-flex gap-2 mt-2 mt-md-0">
          <a
            href="/product"
            className="btn btn-primary btn-sm px-3 rounded-pill fw-semibold d-inline-flex align-items-center gap-1"
            onClick={(e) => { e.preventDefault(); navigate("/product"); }}
          >
            <BsBox size={14} /> Add Product
          </a>
          <a
            href="/inventory"
            className="btn btn-outline-secondary btn-sm px-3 rounded-pill fw-semibold"
            onClick={(e) => { e.preventDefault(); navigate("/inventory"); }}
          >
            View Inventory
          </a>
        </div>
      </div>
      {}
      <Row className="g-3 mb-4">
        {cards.map(({ key, icon: Icon, label, color, bg, link }) => (
          <Col xl={4} lg={6} md={6} sm={6} key={key}>
            <Card
              className={`border-0 shadow-sm rounded-4 ${link ? "cursor-pointer" : ""}`}
              style={{ transition: "all 0.25s ease", borderLeft: `4px solid ${color}` }}
              onClick={() => handleCardClick(link)}
              {...(link ? { role: "button", tabIndex: 0, onKeyDown: (e) => e.key === "Enter" && handleCardClick(link) } : {})}
            >
              <Card.Body className="d-flex align-items-center py-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 me-3"
                  style={{ width: 48, height: 48, backgroundColor: bg }}
                >
                  <Icon size={22} style={{ color }} />
                </div>
                <div className="flex-grow-1">
                  <div className="text-muted small fw-medium">{label}</div>
                  <div className="fw-bold" style={{ fontSize: "1.4rem", color: "#2c3e50" }}>
                    {typeof getValue(key) === "string" ? getValue(key) : getValue(key)}
                  </div>
                </div>
                {link && <BsArrowRight className="text-muted opacity-50" size={16} />}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      <Recent dashboardData={dashboardData} products={products} />
    </div>
  );
}