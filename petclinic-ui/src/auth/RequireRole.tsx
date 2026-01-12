import React, { JSX } from "react";
import { useAuth } from "./AuthContext";
import { hasRole } from "./roles";

interface Props {
  role: string;
  children: JSX.Element;
}

export const RequireRole: React.FC<Props> = ({ role, children }) => {
  const { user } = useAuth();

  if (!hasRole(user, role)) {
    return null;
  }

  return children;
};
