import { createContext, useContext, useMemo, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "../api/client";

export type Role = "mess_admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  messId?: string;
}

interface AuthValue {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (u: User | null) => void;
}

const AuthContext = createContext<AuthValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function checkCurrent() {
      try {
        const res = await apiRequest<{ success: boolean; data: { user: User } }>("/auth/admin/me");
        if (mounted && res.data?.user?.role === "mess_admin") {
          setUser(res.data.user);
        }
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    checkCurrent();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email: string, pass: string): Promise<User> => {
    const res = await apiRequest<{ success: boolean; data: { user: User; token: string } }>("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password: pass })
    });
    const loggedUser = res.data.user;
    if (loggedUser.role !== "mess_admin") {
      throw new Error("Unauthorized account type.");
    }
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/admin/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem("nourishnet.user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, logout, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
