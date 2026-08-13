export const oauthConfig = {
  clientId: "frontend-client",
  authorizeUrl: "/oauth2/authorize",
  tokenUrl: "/oauth2/token",
  redirectUri: "http://localhost:3000/oauth/callback",
  scopes: ["read", "write"],
};
