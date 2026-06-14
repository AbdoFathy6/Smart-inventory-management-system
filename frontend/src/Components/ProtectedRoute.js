import { Navigate } from "react-router-dom";
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const storedUser =
    localStorage.getItem("user") ||
    localStorage.getItem("currentUser") ||
    localStorage.getItem("loggedInUser");
  if (!token || !storedUser) {
    return <Navigate to="/signin" />;
  }
  return children;
}