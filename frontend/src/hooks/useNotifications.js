import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const { data } = await API.get("/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        setNotifications(data.data.products || []);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    intervalRef.current = setInterval(fetchNotifications, 30000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchNotifications]);

  const lowStockCount = notifications.filter(
    (p) => p.status === "low_stock"
  ).length;
  const outOfStockCount = notifications.filter(
    (p) => p.status === "out_of_stock"
  ).length;

  return {
    notifications,
    loading,
    unreadCount: lowStockCount + outOfStockCount,
    lowStockCount,
    outOfStockCount,
    refresh: fetchNotifications,
  };
}
