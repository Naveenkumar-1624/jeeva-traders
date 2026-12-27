import { Navigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useShop();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
