import { createContext, useContext, useState, ReactNode } from "react";
import { apiFetch } from "../services/api";
import type { User } from "../types";

interface AuthResponse {
  token: string;
  user: User;
}

interface AuthContextData {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  loginUser: (email: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("dup_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("dup_token")
  );

  const persistSession = (data: AuthResponse) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("dup_token", data.token);
    localStorage.setItem("dup_user", JSON.stringify(data.user));
  };

  const loginUser = async (email: string, password: string) => {
    const data = await apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    persistSession(data);
  };

  const loginAdmin = async (email: string, password: string) => {
    const data = await apiFetch<AuthResponse>("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    persistSession(data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("dup_token");
    localStorage.removeItem("dup_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin: user?.role === "ADMIN",
        loginUser,
        loginAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}import { createContext, useContext, useState, ReactNode } from "react";
import { apiFetch } from "../services/api";
import type { User } from "../types";

interface AuthResponse {
  token: string;
  user: User;
}

interface AuthContextData {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  loginUser: (email: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("dup_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("dup_token")
  );

  const persistSession = (data: AuthResponse) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("dup_token", data.token);
    localStorage.setItem("dup_user", JSON.stringify(data.user));
  };

  const loginUser = async (email: string, password: string) => {
    const data = await apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    persistSession(data);
  };

  const loginAdmin = async (email: string, password: string) => {
    const data = await apiFetch<AuthResponse>("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    persistSession(data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("dup_token");
    localStorage.removeItem("dup_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin: user?.role === "ADMIN",
        loginUser,
        loginAdmin,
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