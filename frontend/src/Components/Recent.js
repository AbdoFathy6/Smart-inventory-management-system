import { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Card, ListGroup } from "react-bootstrap";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { getActivities } from "../services/api";
const ACTION_ICONS = {
  "Created product": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated product": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted product": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Created employee": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated employee": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted employee": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Created supplier": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated supplier": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted supplier": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Registered user": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated user": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted user": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Created order": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated order": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted order": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
};
function getActionIcon(action) {
  const config = ACTION_ICONS[action] || { color: "#858796", bg: "rgba(133, 135, 150, 0.15)" };
  return config;
}
function formatTime(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function getEntityIcon(entityType) {
  const icons = {
    product: "📦",
    employee: "👤",
    supplier: "🚚",
    user: "🔐",
    inventory: "📊",
    order: "🛒",
  };
  return icons[entityType] || "📌";
}
export default function Recent({ dashboardData, products = [] }) {
  const [activities, setActivities] = useState([]);
  useEffect(() => {
    getActivities()
      .then((res) => setActivities(res.data.data.activities || []))
      .catch(() => {});
  }, []);

  const stackedData = useMemo(() => {
    const grouped = {};
    const statuses = ["active", "low_stock", "out_of_stock", "discontinued"];
    const colors = { active: "#1cc88a", low_stock: "#f6c23e", out_of_stock: "#e74a3b", discontinued: "#858796" };

    products.forEach((p) => {
      const cat = p.category || "Other";
      if (!grouped[cat]) {
        grouped[cat] = { category: cat };
        statuses.forEach((s) => { grouped[cat][s] = 0; });
      }
      grouped[cat][p.status || "active"] += 1;
    });

    const data = Object.values(grouped);
    if (data.length === 0) {
      return { data: [{ category: "No Data", active: 0, low_stock: 0, out_of_stock: 0, discontinued: 0 }], colors };
    }
    return { data, colors };
  }, [products]);

  const monthlyData = useMemo(() => {
    const raw = dashboardData?.monthlyOrders;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const currentYear = now.getFullYear();
    if (raw && raw.length > 0) {
      return raw.map((m) => {
        const [year, monthNum] = m.month.split("-");
        return {
          month: months[parseInt(monthNum) - 1],
          orders: parseInt(m.count) || 0,
          revenue: parseFloat(m.revenue) || 0,
        };
      });
    }
    const curMonth = now.getMonth();
    return months.slice(0, curMonth + 1).map((m) => ({ month: m, orders: 0, revenue: 0 }));
  }, [dashboardData]);

  return (
    <Container fluid className="p-0">
      <Row className="g-4 mb-4">
        <Col lg={6}>
          <Card className="h-100 border-0 shadow-sm rounded-4">
            <Card.Body>
              <h5 className="mb-4">Inventory by Category & Status</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stackedData.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {["active", "low_stock", "out_of_stock", "discontinued"].map((s) => (
                    <Bar key={s} dataKey={s} stackId="a" fill={stackedData.colors[s]} name={s.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="h-100 border-0 shadow-sm rounded-4">
            <Card.Body>
              <h5 className="mb-4">Monthly Orders Trend</h5>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#4e73df" name="Orders" strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#1cc88a" name="Revenue ($)" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card className="h-100 border-0 shadow-sm rounded-4">
            <Card.Body>
              <h5 className="mb-4">Recent Activity</h5>
              <ListGroup variant="flush">
                {activities.length === 0 ? (
                  <div className="text-center text-muted py-4">
                    No recent activity yet. Start by creating products, employees, or suppliers!
                  </div>
                ) : (
                  activities.map((activity) => {
                    const iconConfig = getActionIcon(activity.action);
                    return (
                      <ListGroup.Item
                        key={activity.id}
                        className="d-flex justify-content-between align-items-start border-0 px-0 py-3"
                      >
                        <div className="d-flex align-items-start gap-3">
                          <div
                            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                            style={{
                              width: 36,
                              height: 36,
                              backgroundColor: iconConfig.bg,
                              fontSize: "1rem",
                            }}
                          >
                            {getEntityIcon(activity.entityType)}
                          </div>
                          <div>
                            <div className="fw-semibold mb-1">{activity.action}</div>
                            <div className="text-muted small">
                              {activity.description}
                            </div>
                            <div className="text-muted small" style={{ fontSize: "0.75rem", marginTop: "2px" }}>
                              by {activity.performedBy || "System"}
                            </div>
                          </div>
                        </div>
                        <div
                          className="text-muted small flex-shrink-0 ms-3"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {formatTime(activity.createdAt)}
                        </div>
                      </ListGroup.Item>
                    );
                  })
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}