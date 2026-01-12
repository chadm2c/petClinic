import { DecodedJwt } from "./jwt";

export function hasRole(user: DecodedJwt | null, role: string): boolean {
  if (!user || !user.roles) return false;
  return user.roles.indexOf(role) !== -1;
}

export function hasScope(user: DecodedJwt | null, scope: string): boolean {
  if (!user || !user.scope) return false;

  if (typeof user.scope === "string") {
    return user.scope.split(" ").indexOf(scope) !== -1;
  }

  return user.scope.indexOf(scope) !== -1;
}
