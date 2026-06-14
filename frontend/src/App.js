import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./Pages/Dashboard";
import Inventory from "./Pages/Inventory";
import Product from "./Pages/Product";
import Suppliers from "./Pages/suppliers";
import Sales from "./Pages/sales";
import Report from "./Pages/report";
import Employees from "./Pages/Employees";
import Users from "./Pages/users";
import Settings from "./Pages/settings";
import Scan from "./Pages/Scan";
import SignIn from "./Auth/Sign-In";
import SignUp from "./Auth/Sign-Up";
import ForgotPassword from "./Auth/ForgotPassword";
import Sidebar from "./Components/Sidebar";
import Navbar from "./Components/Navbar";
import ProtectedRoute from "./Components/ProtectedRoute";
import { DataProvider } from './context/DataContext';
export default function App({username}) {
  const [showSidebar, setShowSidebar] = useState(false);
  return (
    <BrowserRouter>
      <DataProvider>
        <Routes>
          {}
          <Route path="/" element={<Navigate to="/signin" replace />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className="App d-flex">
                  <Sidebar
                    show={showSidebar}
                    onHide={() => setShowSidebar(false)}
                  />
                  <div
                    className="flex-grow-1 d-flex flex-column"
                    style={{ minHeight: "100vh" }}
                  >
                    <Navbar username={username} onToggleSidebar={() => setShowSidebar(true)} />
                    <div
                      className="flex-grow-1"
                      style={{ backgroundColor: "rgb(225 232 242 / 40%)" }}
                    >
                      <Routes>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/inventory" element={<Inventory />} />
                        <Route path="/product" element={<Product />} />
                        <Route path="/suppliers" element={<Suppliers />} />
                        <Route path="/sales" element={<Sales />} />
                        <Route path="/report" element={<Report />} />
                        <Route path="/employees" element={<Employees />} />
                        <Route path="/users" element={<Users />} />
                        <Route path="/scan" element={<Scan />} />
                        <Route path="/settings" element={<Settings />} />
                      </Routes>
                    </div>
                  </div>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </DataProvider>
    </BrowserRouter>
  );
}