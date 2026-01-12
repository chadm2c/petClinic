import React, { createContext, useContext, useEffect, useState } from "react";
import { decodeJwt, DecodedJwt } from "./jwt";

interface AuthContextValue {
  token: string | null;
  user: DecodedJwt | null;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<DecodedJwt | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("access_token");
    console.log("AuthContext: Checking stored token", !!stored);
    if (stored) {
      try {
        const decodedUser = decodeJwt(stored);
        console.log("AuthContext: Token decoded successfully", decodedUser);
        setToken(stored);
        setUser(decodedUser);
      } catch (error) {
        console.error("AuthContext: Failed to decode token", error);
        localStorage.removeItem("access_token");
      }
    }
  }, []);

  function login(newToken: string) {
    console.log("AuthContext: Login called with token", !!newToken);
    try {
      const decodedUser = decodeJwt(newToken);
      console.log("AuthContext: New token decoded successfully", decodedUser);
      localStorage.setItem("access_token", newToken);
      setToken(newToken);
      setUser(decodedUser);
    } catch (error) {
      console.error("AuthContext: Failed to decode new token", error);
      throw error;
    }
  }

  function logout() {
    console.log("AuthContext: Logout called");
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
    window.location.href = "/login";
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
