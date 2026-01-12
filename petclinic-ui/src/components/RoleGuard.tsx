import React from "react";
import { useAuth } from "../auth/AuthContext";

function parseJwt(token: string): any {
  const base64 = token.split(".")[1];
  return JSON.parse(atob(base64));
}

interface Props {
  roles: string[];
  children: React.ReactNode;
}

const RoleGuard: React.FC<Props> = ({ roles, children }) => {
  const { token } = useAuth();

  if (!token) return null;

  const payload = parseJwt(token);
  const userRoles: string[] = payload.roles || [];

  const allowed = roles.some((r) => userRoles.includes(r));

  return allowed ? <>{children}</> : null;
};

export default RoleGuard;
