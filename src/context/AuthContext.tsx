import React, { createContext, useContext, useState } from "react";
import type { AdminUser } from "../types/admin";

interface AuthContextValue {
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_USER_KEY = "deskfloow_admin_user";
const STORAGE_TOKEN_KEY = "deskfloow_admin_token";
const STORAGE_REFRESH_KEY = "deskfloow_admin_refresh_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(() => {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as AdminUser;
      return parsed.role === "SUPER_ADMIN" ? parsed : null;
    } catch {
      return null;
    }
  });

  async function login(email: string, password: string) {
    const useMock = import.meta.env.VITE_USE_MOCK_DATA !== "false";
    if (!email.trim() || !password.trim()) {
      throw new Error("Email and password are required");
    }

    if (useMock) {
      if (email.toLowerCase().includes("manager@")) {
        throw new Error("Access denied: SUPER_ADMIN role required for admin.deskfloow.in");
      }
      const demoUser: AdminUser = {
        id: 1,
        name: "Adesh (Super Admin)",
        email: email.trim(),
        role: "SUPER_ADMIN",
      };
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(demoUser));
      localStorage.setItem(STORAGE_TOKEN_KEY, "demo-super-admin-jwt");
      setUser(demoUser);
      return;
    }

    const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
    const res = await fetch(`${apiBase}/api/v1/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new Error("Invalid credentials");
    }
    const data = await res.json();
    if (data.user?.role !== "SUPER_ADMIN") {
      throw new Error("Access denied: SUPER_ADMIN role required");
    }
    localStorage.setItem(STORAGE_TOKEN_KEY, data.access_token);
    if (data.refresh_token) {
      localStorage.setItem(STORAGE_REFRESH_KEY, data.refresh_token);
    }
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_REFRESH_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
