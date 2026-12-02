import { Navigate, Outlet } from "react-router-dom";
import { Role, useAuth } from "../app/AuthContext";

export function RoleRoute({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user?.role === role ? <Outlet /> : <Navigate to="/login" replace />;
}
