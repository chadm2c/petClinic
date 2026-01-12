import React, { JSX } from "react";
import { useAuth } from "./AuthContext";
import { Navigate } from "react-router-dom";

interface Props {
  children: JSX.Element;
}

export const ProtectedRoute: React.FC<Props> = ({ children }) => {
  const { token } = useAuth();

  console.log("ProtectedRoute: Checking authentication", !!token);

  if (!token) {
    console.log("ProtectedRoute: No token found, redirecting to login");
    return <Navigate to="/login" replace />;
  }

  console.log("ProtectedRoute: Token found, rendering protected content");
  return children;
};
