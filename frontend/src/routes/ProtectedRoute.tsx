import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../app/AuthContext";

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F1] text-[#26352D]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-[#245B45] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#5c6e63]">Verifying administrator session…</p>
        </div>
      </div>
    );
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
