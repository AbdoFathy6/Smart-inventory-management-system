import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/signin";
    }
    return Promise.reject(error);
  }
);

export const login = (data) => API.post("/auth/login", data);
export const register = (data) => API.post("/auth/register", data);

export const getDashboard = () => API.get("/dashboard");
export const getActivities = () => API.get("/activities");

export const getUsers = () => API.get("/auth/users");
export const updateUser = (id, data) => API.put(`/auth/users/${id}`, data);
export const deleteUser = (id) => API.delete(`/auth/users/${id}`);

export const getProducts = (params) => API.get("/products", { params });
export const getProductById = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post("/products", data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const lookupProductBySku = (sku) => API.get(`/products/lookup/${sku}`);

export const getInventory = (params) => API.get("/inventory", { params });
export const getLowStock = () => API.get("/inventory/low-stock");
export const updateStock = (id, data) => API.patch(`/inventory/${id}/stock`, data);

export const getSuppliers = (params) => API.get("/suppliers", { params });
export const getSupplierById = (id) => API.get(`/suppliers/${id}`);
export const createSupplier = (data) => API.post("/suppliers", data);
export const updateSupplier = (id, data) => API.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => API.delete(`/suppliers/${id}`);

export const getEmployees = (params) => API.get("/employees", { params });
export const getEmployeeById = (id) => API.get(`/employees/${id}`);
export const createEmployee = (data) => API.post("/employees", data);
export const updateEmployee = (id, data) => API.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => API.delete(`/employees/${id}`);

export const getOrders = (params) => API.get("/sales", { params });
export const getSales = getOrders;
export const getOrderById = (id) => API.get(`/sales/${id}`);
export const createOrder = (data) => API.post("/sales", data);
export const updateOrder = (id, data) => API.put(`/sales/${id}`, data);
export const deleteOrder = (id) => API.delete(`/sales/${id}`);
export const addTimeline = (id, data) => API.post(`/sales/${id}/timeline`, data);

export const getNotifications = () => API.get("/notifications");
export const sendEmailReport = () => API.post("/notifications/send-email");

export default API;
