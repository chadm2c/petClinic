export const oauthConfig = {
  clientId: "frontend-client",
  authorizeUrl: "http://localhost:8084/oauth2/authorize",
  tokenUrl: "http://localhost:8084/oauth2/token",
  redirectUri: "http://localhost:3000/oauth/callback",
  scopes: ["read", "write"],
};
