"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext(null);
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchCurrentUser = useCallback(async (savedToken) => {
    try {
      const res = await fetch(`${API_URL}/api/users/me`, {
        headers: {
          Authorization: `Bearer ${savedToken}`,
        },
        cache: "no-store",
      });
      if (!res.ok) {
        localStorage.removeItem("fixmate_token");
        setToken(null);
        setUser(null);
        return null;
      }
      const data = await res.json();
      setUser(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem("fixmate_token");
      if (savedToken) {
        setToken(savedToken);
        await fetchCurrentUser(savedToken);
      }
      setLoading(false);
    };
    initAuth();
  }, [fetchCurrentUser]);

  const syncAndLogin = async ({ name, email, role, phone, area, bio, image }) => {
    const res = await fetch(`${API_URL}/api/auth/sync-user`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, role, phone, area, bio, image }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Authentication sync failed");
    }
    localStorage.setItem("fixmate_token", data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const refreshUser = async () => {
    const activeToken = token || localStorage.getItem("fixmate_token");
    if (activeToken) {
      return await fetchCurrentUser(activeToken);
    }
    return null;
  };

  const logout = () => {
    localStorage.removeItem("fixmate_token");
    setToken(null);
    setUser(null);
    router.push("/sign-in");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        apiUrl: API_URL,
        syncAndLogin,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}