"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiMobile, AuthAdminUser } from "@/lib/apiMobile";

const TOKEN_KEY = "ats_admin_token";
const USER_KEY = "ats_admin_user";

interface AuthContextValue {
  token: string | null;
  user: AuthAdminUser | null;
  isRestoring: boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<AuthAdminUser>;
  signOut: () => void;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthAdminUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthAdminUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    try {
      const storedToken = window.localStorage.getItem(TOKEN_KEY);
      const storedUser = window.localStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser) as AuthAdminUser);
      }
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setIsRestoring(false);
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string, rememberMe = true) => {
    const res = await apiMobile.login(email.trim(), password);
    setToken(res.token);
    setUser(res.admin);

    if (typeof window !== "undefined") {
      if (rememberMe) {
        window.localStorage.setItem(TOKEN_KEY, res.token);
        window.localStorage.setItem(USER_KEY, JSON.stringify(res.admin));
      } else {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(USER_KEY);
      }
    }

    return res.admin;
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isRestoring,
        signIn,
        signOut,
        login: signIn,
        logout: signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}
