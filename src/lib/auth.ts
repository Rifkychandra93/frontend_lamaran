import { clearApiCache } from "./dataCache";

const TOKEN_KEY = "adminToken";
const USER_KEY = "adminUser";
const REMEMBER_KEY = "adminRememberMe";

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export interface AuthAdminUser {
  id?: string;
  name?: string;
  email?: string;
  role?: AdminRole;
}

export function saveAuthToken(
  token: string,
  adminUser: unknown,
  rememberMe: boolean
) {
  clearApiCache();
  localStorage.setItem(REMEMBER_KEY, rememberMe ? "1" : "0");

  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
    if (adminUser) localStorage.setItem(USER_KEY, JSON.stringify(adminUser));
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
    if (adminUser) sessionStorage.setItem(USER_KEY, JSON.stringify(adminUser));
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem(TOKEN_KEY) ||
    sessionStorage.getItem(TOKEN_KEY)
  );
}

export function getAdminUser<T = AuthAdminUser>(): T | null {
  if (typeof window === "undefined") return null;
  const raw =
    localStorage.getItem(USER_KEY) ||
    sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getAdminRole(): AdminRole | null {
  const user = getAdminUser<AuthAdminUser>();
  if (user?.role) return user.role;

  const token = getAuthToken();
  if (token) {
    try {
      const payloadBase64 = token.split(".")[1];
      if (payloadBase64) {
        const decoded = JSON.parse(atob(payloadBase64));
        if (decoded.role) return decoded.role as AdminRole;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function isSuperAdmin(): boolean {
  return getAdminRole() === "SUPER_ADMIN";
}

export function clearAuthToken() {
  clearApiCache();
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(REMEMBER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function isRemembered(): boolean {
  return localStorage.getItem(REMEMBER_KEY) === "1";
}